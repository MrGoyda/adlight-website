"use client";

import React from "react";
import { Users, ShieldCheck, Clock, UserPlus } from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { TEAM_DICTIONARY } from "../_data/teamDictionary";

interface TeamStatsHeaderProps {
  totalCount: number;
  activeCount: number;
  leadershipCount: number;
  invitesCount: number;
  onOpenInvite: () => void;
}

export const TeamStatsHeader: React.FC<TeamStatsHeaderProps> = ({
  totalCount,
  activeCount,
  leadershipCount,
  invitesCount,
  onOpenInvite,
}) => {
  const dict = TEAM_DICTIONARY;

  return (
    <div className="space-y-4">
      {/* ── ВЕРХНЯЯ ПАНЕЛЬ С КНОПКОЙ ── */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {dict.header.title}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-black">
              {totalCount}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            {dict.header.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic("medium");
            onOpenInvite();
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-extrabold text-xs shadow-md shadow-orange-600/25 active:scale-95 transition cursor-pointer touch-manipulation shrink-0"
        >
          <UserPlus className="w-4 h-4 stroke-[2.5]" />
          <span>{dict.header.inviteButton}</span>
        </button>
      </div>

      {/* ── KPI КАРТОЧКИ ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block">{dict.stats.total}</span>
            <span className="text-lg sm:text-xl font-black text-slate-900 font-mono leading-tight">
              {totalCount}
            </span>
          </div>
          <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block">{dict.stats.active}</span>
            <span className="text-lg sm:text-xl font-black text-emerald-600 font-mono leading-tight">
              {activeCount}
            </span>
          </div>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block">{dict.stats.leadership}</span>
            <span className="text-lg sm:text-xl font-black text-purple-600 font-mono leading-tight">
              {leadershipCount}
            </span>
          </div>
          <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block">{dict.stats.invites}</span>
            <span className={`text-lg sm:text-xl font-black font-mono leading-tight ${invitesCount > 0 ? "text-orange-600" : "text-slate-900"}`}>
              {invitesCount}
            </span>
          </div>
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${invitesCount > 0 ? "bg-orange-50 text-orange-600" : "bg-slate-100 text-slate-400"}`}>
            <Clock className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
