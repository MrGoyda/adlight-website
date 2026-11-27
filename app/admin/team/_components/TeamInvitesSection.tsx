"use client";

import React, { useState } from "react";
import { 
  Clock, 
  Trash2, 
  Copy, 
  Check, 
  Share2, 
  ShieldCheck, 
  ExternalLink 
} from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { TEAM_ROLE_CONFIG, TEAM_DICTIONARY } from "../_data/teamDictionary";
import { TeamInviteItem } from "../actions";

interface TeamInvitesSectionProps {
  invites: TeamInviteItem[];
  onRevokeInvite: (inviteId: string) => void;
}

export const TeamInvitesSection: React.FC<TeamInvitesSectionProps> = ({
  invites,
  onRevokeInvite,
}) => {
  const dict = TEAM_DICTIONARY.invitesSection;
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  if (invites.length === 0) return null;

  const handleCopyLink = async (token: string) => {
    triggerHaptic("success");
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const link = `${origin}/invite?token=${token}`;
    await navigator.clipboard.writeText(link);
    setCopiedToken(token);
    toast.success(dict.copied);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const handleRevoke = (inviteId: string) => {
    if (window.confirm(dict.revokePrompt)) {
      triggerHaptic("warning");
      onRevokeInvite(inviteId);
    }
  };

  const getDaysLeft = (expiresAt: Date) => {
    const diff = new Date(expiresAt).getTime() - Date.now();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} дн.` : "Сегодня";
  };

  return (
    <div className="space-y-3 pt-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-600" />
            <span>{dict.title}</span>
            <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-black">
              {invites.length}
            </span>
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-0.5">
            {dict.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {invites.map((inv) => {
          const roleMeta = TEAM_ROLE_CONFIG[inv.role] || TEAM_ROLE_CONFIG.MANAGER;
          const isCopied = copiedToken === inv.token;

          return (
            <div
              key={inv.id}
              className="bg-amber-50/40 rounded-3xl p-4 border border-amber-200/80 shadow-2xs flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-sm text-slate-900 truncate">
                      {inv.name}
                    </h4>
                    <p className="text-xs font-medium text-slate-500 truncate">
                      {inv.email}
                    </p>
                    {inv.phone && (
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {inv.phone}
                      </p>
                    )}
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-xl border text-[10px] font-extrabold shrink-0 ${roleMeta.badgeClass}`}
                  >
                    {roleMeta.shortLabel}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-amber-700/90">
                  <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>
                    {dict.expiresIn} {getDaysLeft(inv.expiresAt)}
                  </span>
                  {inv.creatorName && (
                    <span className="text-slate-400 truncate">
                      • от {inv.creatorName}
                    </span>
                  )}
                </div>
              </div>

              {/* Кнопки действий */}
              <div className="flex items-center gap-1.5 pt-2 border-t border-amber-200/60">
                <button
                  type="button"
                  onClick={() => handleCopyLink(inv.token)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 text-slate-700 text-xs font-bold transition shadow-2xs active:scale-95"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      <span className="text-emerald-700">{dict.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>{dict.copyLink}</span>
                    </>
                  )}
                </button>

                {inv.phone && (
                  <a
                    href={`https://wa.me/${inv.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      `Здравствуйте, ${inv.name}! Приглашаем вас в CRM-систему ADLight. Ваша персональная ссылка для регистрации: ${typeof window !== "undefined" ? window.location.origin : ""}/invite?token=${inv.token}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerHaptic("medium")}
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-2xs active:scale-95"
                    title="Отправить в WhatsApp"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => handleRevoke(inv.id)}
                  className="p-1.5 rounded-xl hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition"
                  title={dict.revokeInvite}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
