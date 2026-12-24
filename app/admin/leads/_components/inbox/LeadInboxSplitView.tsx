"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileCategory, LeadStatus } from "@prisma/client";
import {
  Camera,
  ExternalLink,
  FolderKanban,
  Globe,
  MapPin,
  MessageCircle,
  MessageSquare,
  Paperclip,
  Phone,
  Send,
  Trash2,
  XCircle,
} from "lucide-react";
import { Lead } from "../../_types/leadTypes";
import { STATUS_MAP } from "../../_data/leadsDictionary";
import { normalizeLeadSourceLabel } from "../dashboard/LeadsPipelineMetrics";
import { createProjectFromLead, updateLeadDetails, updateLeadStatus } from "../../actions";
import { addLeadActivity, deleteLeadFile, saveLeadFileRecord } from "../../[id]/actions";
import { getCleanPhone, getWhatsAppUrl } from "@/lib/phoneUtils";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface LeadInboxSplitViewProps {
  leads: Lead[];
  onSelectMobileLead: (lead: Lead) => void;
  onStatusChangeQuick: (leadId: string, status: LeadStatus) => void;
}

export default function LeadInboxSplitView({
  leads,
  onSelectMobileLead,
  onStatusChangeQuick,
}: LeadInboxSplitViewProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(() => leads[0]?.id || null);

  const activeLead = useMemo(() => {
    return leads.find((l) => l.id === selectedId) || leads[0] || null;
  }, [leads, selectedId]);

  if (leads.length === 0 || !activeLead) {
    return (
      <div className="bg-white p-12 text-center rounded-3xl border border-slate-200/80 text-xs text-slate-400 font-semibold">
        Входящих заявок по текущим фильтрам нет
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* ── ЛЕВАЯ КОЛОНКА: СПИСОК ВХОДЯЩИХ ── */}
      <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="divide-y divide-slate-100 max-h-[75vh] overflow-y-auto">
          {leads.map((lead) => {
            const isSelected = activeLead.id === lead.id;
            const st = STATUS_MAP[lead.status] || STATUS_MAP.NEW;
            const srcLabel = normalizeLeadSourceLabel(lead);
            const hasProject = Boolean(lead.projectId || lead.project?.id);

            return (
              <div
                key={lead.id}
                onClick={() => {
                  triggerHaptic("light");
                  if (typeof window !== "undefined" && window.innerWidth < 1024) {
                    onSelectMobileLead(lead);
                  } else {
                    setSelectedId(lead.id);
                  }
                }}
                className={cn(
                  "p-3.5 transition cursor-pointer space-y-1.5",
                  isSelected
                    ? "bg-orange-50/60 lg:border-l-4 lg:border-l-orange-500"
                    : "hover:bg-slate-50/80"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm text-slate-900 truncate">
                      {lead.name || "Без имени"}
                    </div>
                    <div className="text-xs font-semibold text-slate-500 mt-0.5">
                      {lead.phone}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0",
                      st.bg,
                      st.color
                    )}
                  >
                    {st.label}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 font-bold truncate">
                      {srcLabel}
                    </span>
                    {hasProject && (
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 font-extrabold inline-flex items-center gap-1 shrink-0">
                        <FolderKanban className="w-2.5 h-2.5" /> Проект
                      </span>
                    )}
                  </div>
                  <span className="text-slate-400 font-medium shrink-0">
                    {new Date(lead.createdAt).toLocaleDateString("ru-RU", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── ПРАВАЯ КОЛОНКА (ДЕСКТОП): ЖИВОЙ ИНСПЕКТОР БЕЗ МОДАЛОК ── */}
      <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-20">
        <LeadInlineInspector
          key={activeLead.id}
          lead={activeLead}
          onStatusChangeQuick={onStatusChangeQuick}
          onRefresh={() => router.refresh()}
        />
      </div>
    </div>
  );
}

function LeadInlineInspector({
  lead,
  onStatusChangeQuick,
  onRefresh,
}: {
  lead: Lead;
  onStatusChangeQuick: (leadId: string, status: LeadStatus) => void;
  onRefresh: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState(lead.name || "");
  const [phone, setPhone] = useState(lead.phone || "");
  const [address, setAddress] = useState(lead.address || "");
  const [twoGisUrl, setTwoGisUrl] = useState(lead.twoGisUrl || "");
  const [offeredPrice, setOfferedPrice] = useState(
    lead.offeredPrice ? String(lead.offeredPrice) : ""
  );
  const [comment, setComment] = useState(lead.comment || "");
  const [noteText, setNoteText] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [isOpeningProject, setIsOpeningProject] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSendingNote, setIsSendingNote] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const projectId = lead.projectId || lead.project?.id;
  const srcLabel = normalizeLeadSourceLabel(lead);
  const cleanPhone = getCleanPhone(phone);

  const saveFields = async (overrides?: Partial<{
    name: string;
    phone: string;
    address: string;
    twoGisUrl: string;
    offeredPrice: string;
    comment: string;
  }>) => {
    setSaveState("saving");
    const nextPrice = overrides?.offeredPrice ?? offeredPrice;
    const res = await updateLeadDetails(lead.id, {
      name: (overrides?.name ?? name).trim() || lead.name,
      phone: (overrides?.phone ?? phone).trim() || lead.phone,
      address: (overrides?.address ?? address).trim(),
      comment: (overrides?.comment ?? comment).trim(),
      offeredPrice: nextPrice ? Number(nextPrice) : null,
    });
    if ("error" in res && res.error) {
      toast.error(res.error);
      setSaveState("idle");
      return;
    }
    setSaveState("saved");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSaveState("idle"), 1500);
    onRefresh();
  };

  const handleQualifyToProject = async () => {
    triggerHaptic("light");
    if (projectId) {
      router.push(`/admin/projects/${projectId}`);
      return;
    }
    setIsOpeningProject(true);
    if (lead.status !== LeadStatus.PROCESSED) {
      await updateLeadStatus(lead.id, LeadStatus.PROCESSED);
    }
    const res = await createProjectFromLead(lead.id);
    setIsOpeningProject(false);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    if (res.projectId) {
      triggerHaptic("success");
      toast.success("Заявка переведена в Проект!");
      router.push(`/admin/projects/${res.projectId}`);
    }
  };

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    triggerHaptic("light");
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "leads");
        fd.append("watermark", "false");
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await up.json();
        if (!up.ok) {
          toast.error(data.error || `Ошибка ${file.name}`);
          continue;
        }
        await saveLeadFileRecord(lead.id, {
          name: file.name,
          url: data.url,
          fileKey: data.fileKey,
          size: data.size || file.size,
          mimeType: data.mimeType || file.type || "application/octet-stream",
          category: FileCategory.MEASUREMENT,
        });
      }
      triggerHaptic("success");
      toast.success("Файлы прикреплены");
      onRefresh();
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = noteText.trim();
    if (!clean || isSendingNote) return;
    setIsSendingNote(true);
    triggerHaptic("light");
    const res = await addLeadActivity(lead.id, clean, "NOTE");
    setIsSendingNote(false);
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    setNoteText("");
    triggerHaptic("success");
    onRefresh();
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.02)] p-6 space-y-5 max-h-[75vh] overflow-y-auto">
      {/* Шапка инспектора */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <select
            value={lead.status}
            onChange={(e) => {
              triggerHaptic("light");
              onStatusChangeQuick(lead.id, e.target.value as LeadStatus);
            }}
            className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-extrabold text-slate-800 outline-none cursor-pointer"
          >
            {Object.entries(STATUS_MAP).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>

          <span className="text-[11px] font-semibold text-slate-400">
            {saveState === "saving" ? "Сохранение..." : saveState === "saved" ? "Сохранено" : ""}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isOpeningProject}
            onClick={handleQualifyToProject}
            className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <FolderKanban className="w-3.5 h-3.5" />
            {isOpeningProject ? "Открытие..." : projectId ? "Открыть Проект" : "В работу (Проект)"}
          </button>

          {lead.status !== LeadStatus.CANCELLED && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                onStatusChangeQuick(lead.id, LeadStatus.CANCELLED);
              }}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-xs font-bold inline-flex items-center gap-1 transition cursor-pointer"
              title="Отметить как неинтересную заявку"
            >
              <XCircle className="w-3.5 h-3.5" />
              Отказ
            </button>
          )}
        </div>
      </div>

      {/* Имя, телефон, быстрые контакты */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => name.trim() !== lead.name && saveFields({ name })}
            className="text-xl font-black text-slate-900 bg-transparent outline-none flex-1 min-w-[200px]"
            placeholder="Имя клиента..."
          />

          <div className="flex items-center gap-1.5">
            {cleanPhone && (
              <>
                <a
                  href={`tel:${cleanPhone}`}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1 transition"
                >
                  <Phone className="w-3.5 h-3.5" /> Звонок
                </a>
                <a
                  href={getWhatsAppUrl(phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/70 text-xs font-bold inline-flex items-center gap-1 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
              </>
            )}
            <a
              href={`/admin/leads/${lead.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 border border-slate-200/70 transition"
              title="Открыть в новой вкладке"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Откуда пришёл */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/80 font-bold text-slate-700">
            <Globe className="w-3.5 h-3.5 text-orange-500" /> {srcLabel}
          </span>
          {lead.utmCampaign && (
            <span className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-500 font-semibold">
              Кампания: {lead.utmCampaign}
            </span>
          )}
          {lead.source && (
            <span className="text-[11px] text-slate-400 truncate max-w-xs">{lead.source}</span>
          )}
        </div>

        {lead.message && (
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70 text-xs text-slate-700 whitespace-pre-wrap">
            {lead.message}
          </div>
        )}
      </div>

      {/* Inline поля: телефон, адрес, цена, заметки */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div>
          <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Телефон</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => phone.trim() !== lead.phone && saveFields({ phone })}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900 outline-none focus:border-orange-500"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Адрес</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onBlur={() => address !== (lead.address || "") && saveFields({ address })}
            placeholder="Адрес объекта..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900 outline-none focus:border-orange-500"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Предварит. цена (₸)</label>
          <input
            type="number"
            value={offeredPrice}
            onChange={(e) => setOfferedPrice(e.target.value)}
            onBlur={() =>
              offeredPrice !== (lead.offeredPrice ? String(lead.offeredPrice) : "") &&
              saveFields({ offeredPrice })
            }
            placeholder="0"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-900 outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {twoGisUrl && (
        <a
          href={twoGisUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:underline"
        >
          <MapPin className="w-3.5 h-3.5" /> Открыть маршрут в 2GIS
        </a>
      )}

      {/* Что хотят / Информация при прозвоне */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
          Информация по звонку / Что хотят
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onBlur={() => comment !== (lead.comment || "") && saveFields({ comment })}
          placeholder="Запишите итоги разговора: размеры, пожелания, сроки, референсы..."
          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-orange-500 focus:bg-white transition resize-y"
        />
      </div>

      {/* Референсы и фото прямо внутри */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Paperclip className="w-3 h-3" /> Референсы и файлы ({lead.files?.length || 0})
          </span>
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            {isUploading ? "Загрузка..." : "+ Прикрепить фото"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleUploadPhotos}
            className="hidden"
          />
        </div>

        {lead.files && lead.files.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {lead.files.map((f) => {
              const isImg = f.mimeType?.startsWith("image/");
              return (
                <div
                  key={f.id}
                  className="group relative bg-slate-50 rounded-xl border border-slate-200/80 overflow-hidden"
                >
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="block">
                    {isImg ? (
                      <img src={f.url} alt={f.name} className="w-full h-16 object-cover" />
                    ) : (
                      <div className="w-full h-16 flex items-center justify-center text-[10px] font-black text-slate-500">
                        FILE
                      </div>
                    )}
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteLeadFile(f.id, lead.id);
                      onRefresh();
                    }}
                    className="opacity-0 group-hover:opacity-100 absolute top-1 right-1 p-1 rounded-lg bg-white/90 text-rose-600 shadow-xs transition cursor-pointer"
                    title="Удалить"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Быстрые комментарии и история */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
          <MessageSquare className="w-3 h-3" /> Комментарии ({lead.activities?.length || 0})
        </span>

        <form onSubmit={handleAddNote} className="flex items-center gap-2">
          <input
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Добавить комментарий..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-orange-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={isSendingNote || !noteText.trim()}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        {lead.activities && lead.activities.length > 0 && (
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {lead.activities.map((act) => (
              <div key={act.id} className="bg-slate-50 p-2.5 rounded-xl text-xs space-y-0.5">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                  <span className="text-slate-700 font-bold">{act.author || "Система"}</span>
                  <span>{new Date(act.createdAt).toLocaleString("ru-RU")}</span>
                </div>
                <p className="text-slate-800 whitespace-pre-wrap">{act.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
