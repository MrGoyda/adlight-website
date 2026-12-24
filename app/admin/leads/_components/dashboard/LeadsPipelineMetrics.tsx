"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import {
  Inbox,
  FolderKanban,
  XCircle,
  Flame,
  Calendar,
  Globe,
} from "lucide-react";
import { Lead } from "../../_types/leadTypes";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface LeadsPipelineMetricsProps {
  leads: Lead[];
  currentStatusFilter: string;
  onSelectStatusFilter: (status: string) => void;
  timingFilter: string;
  onSelectTimingFilter: (filter: "ALL" | "APPOINTMENTS_TODAY" | "COLD_WARNING") => void;
  sourceFilter?: string;
  onSelectSourceFilter?: (source: string) => void;
  coldWarnings?: number;
  appointmentsToday?: number;
}

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function normalizeLeadSourceLabel(lead: Lead): string {
  const utm = (lead.utmSource || "").toLowerCase();
  const src = (lead.source || "").toLowerCase();

  if (utm.includes("google") || src.includes("google")) return "Google Ads";
  if (utm.includes("yandex") || src.includes("яндекс")) return "Яндекс";
  if (utm.includes("2gis") || src.includes("2gis") || src.includes("2гис")) return "2GIS";
  if (utm.includes("insta") || utm.includes("fb") || src.includes("insta")) return "Instagram";
  if (src.includes("клик") || src.includes("whatsapp") || src.includes("ad-")) return "WhatsApp-клик";
  if (src.includes("квиз") || src.includes("сайт") || src.includes("hero") || src.includes("калькулятор")) return "Сайт / Квиз";
  if (src.includes("telegram")) return "Telegram";
  if (src.includes("вручную") || !src) return "Звонок / Вручную";
  return lead.source || "Другое";
}

export default function LeadsPipelineMetrics({
  leads,
  currentStatusFilter,
  onSelectStatusFilter,
  timingFilter,
  onSelectTimingFilter,
  sourceFilter = "ALL",
  onSelectSourceFilter,
  coldWarnings = 0,
  appointmentsToday = 0,
}: LeadsPipelineMetricsProps) {
  const isMounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);

  const stats = useMemo(() => {
    let presaleCount = 0;
    let newCount = 0;
    let projectsCount = 0;
    let rejectedCount = 0;

    const sourceMap = new Map<string, { total: number; projects: number }>();

    for (const lead of leads) {
      if (lead.deletedAt) continue;

      const isPresale = ["NEW", "IN_PROGRESS", "ESTIMATE"].includes(lead.status);
      const isProject = lead.status === "PROCESSED" || lead.status === "COMPLETED" || Boolean(lead.projectId);
      const isRejected = lead.status === "CANCELLED" || lead.status === "UNPROCESSED";

      if (isPresale) presaleCount += 1;
      if (lead.status === "NEW") newCount += 1;
      if (isProject) projectsCount += 1;
      if (isRejected) rejectedCount += 1;

      const label = normalizeLeadSourceLabel(lead);
      const cur = sourceMap.get(label) || { total: 0, projects: 0 };
      cur.total += 1;
      if (isProject) cur.projects += 1;
      sourceMap.set(label, cur);
    }

    const totalDecided = projectsCount + rejectedCount;
    const conversionPct = totalDecided > 0 ? Math.round((projectsCount / totalDecided) * 100) : 0;

    const sources = Array.from(sourceMap.entries())
      .map(([label, val]) => ({ label, ...val }))
      .sort((a, b) => b.total - a.total);

    return {
      presaleCount,
      newCount,
      projectsCount,
      rejectedCount,
      conversionPct,
      sources,
    };
  }, [leads]);

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        {/* 1. ВХОДЯЩИЕ (ПРЕСЕЙЛ) */}
        <div
          onClick={() => {
            triggerHaptic("light");
            onSelectStatusFilter("ALL");
          }}
          className={cn(
            "p-3.5 sm:p-4 bg-white border rounded-3xl shadow-2xs flex items-center justify-between transition cursor-pointer",
            currentStatusFilter === "ALL" && timingFilter === "ALL"
              ? "border-orange-400 ring-2 ring-orange-500/10"
              : "border-slate-200/80 hover:border-slate-300"
          )}
        >
          <div className="space-y-1 min-w-0">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Входящие (Пресейл)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">{stats.presaleCount}</span>
              {stats.newCount > 0 && (
                <span className="text-[11px] font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                  +{stats.newCount} новых
                </span>
              )}
            </div>
            {isMounted && (coldWarnings > 0 || appointmentsToday > 0) && (
              <div className="flex items-center gap-1.5 pt-0.5">
                {coldWarnings > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic("light");
                      onSelectTimingFilter(timingFilter === "COLD_WARNING" ? "ALL" : "COLD_WARNING");
                    }}
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black cursor-pointer",
                      timingFilter === "COLD_WARNING"
                        ? "bg-rose-600 text-white"
                        : "bg-rose-50 text-rose-700"
                    )}
                  >
                    <Flame className="w-3 h-3" /> {coldWarnings} ждут
                  </button>
                )}
                {appointmentsToday > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic("light");
                      onSelectTimingFilter(
                        timingFilter === "APPOINTMENTS_TODAY" ? "ALL" : "APPOINTMENTS_TODAY"
                      );
                    }}
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black cursor-pointer",
                      timingFilter === "APPOINTMENTS_TODAY"
                        ? "bg-amber-600 text-white"
                        : "bg-amber-50 text-amber-700"
                    )}
                  >
                    <Calendar className="w-3 h-3" /> {appointmentsToday} замер
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200/70 text-orange-600 flex items-center justify-center shrink-0">
            <Inbox className="w-5 h-5" />
          </div>
        </div>

        {/* 2. СТАЛИ ПРОЕКТАМИ */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            onSelectStatusFilter(currentStatusFilter === "PROCESSED" ? "ALL" : "PROCESSED");
          }}
          className={cn(
            "p-3.5 sm:p-4 bg-white border rounded-3xl shadow-2xs flex items-center justify-between text-left transition cursor-pointer",
            currentStatusFilter === "PROCESSED"
              ? "border-emerald-500 ring-2 ring-emerald-500/10"
              : "border-slate-200/80 hover:border-slate-300"
          )}
        >
          <div className="space-y-1 min-w-0">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Взято в Проекты
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-700">{stats.projectsCount}</span>
              <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                {stats.conversionPct}% конверсия
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              Интересные клиенты в работе
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/70 text-emerald-600 flex items-center justify-center shrink-0">
            <FolderKanban className="w-5 h-5" />
          </div>
        </button>

        {/* 3. НЕИНТЕРЕСНО / ОТКАЗ */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            onSelectStatusFilter(currentStatusFilter === "CANCELLED" ? "ALL" : "CANCELLED");
          }}
          className={cn(
            "p-3.5 sm:p-4 bg-white border rounded-3xl shadow-2xs flex items-center justify-between text-left transition cursor-pointer",
            currentStatusFilter === "CANCELLED"
              ? "border-slate-500 ring-2 ring-slate-500/10"
              : "border-slate-200/80 hover:border-slate-300"
          )}
        >
          <div className="space-y-1 min-w-0">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Неинтересно / Отказ
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-700">{stats.rejectedCount}</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              Закрыто без сделки / спам
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* ПОЛОСА ИСТОЧНИКОВ: ОТКУДА ПРИШЛИ И СКОЛЬКО СТАЛИ ПРОЕКТАМИ */}
      {stats.sources.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1 shrink-0 mr-1">
            <Globe className="w-3 h-3" /> Источники:
          </span>

          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              onSelectSourceFilter?.("ALL");
            }}
            className={cn(
              "px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 border",
              sourceFilter === "ALL"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50"
            )}
          >
            Все
          </button>

          {stats.sources.map((src) => {
            const active = sourceFilter === src.label;
            return (
              <button
                key={src.label}
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  onSelectSourceFilter?.(active ? "ALL" : src.label);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 border inline-flex items-center gap-1.5",
                  active
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-slate-700 border-slate-200/80 hover:border-orange-300"
                )}
              >
                <span>{src.label}</span>
                <span
                  className={cn(
                    "text-[10px] font-black px-1.5 py-0.2 rounded-md",
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  )}
                >
                  {src.total}
                  {src.projects > 0 ? ` → ${src.projects} пр.` : ""}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
