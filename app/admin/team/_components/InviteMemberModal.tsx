"use client";

import React, { useState } from "react";
import { 
  X, 
  UserPlus, 
  Copy, 
  Check, 
  Share2, 
  Phone, 
  Mail, 
  User 
} from "lucide-react";
import { UserRole } from "@prisma/client";
import { triggerHaptic } from "@/lib/haptics";
import { toast } from "@/lib/toast";
import { createTeamInvite } from "../actions";
import BottomSheet from "@/components/ui/BottomSheet";
import { TEAM_ROLE_CONFIG, TEAM_DICTIONARY } from "../_data/teamDictionary";

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const INVITEABLE_ROLES: UserRole[] = [
  UserRole.MANAGER,
  UserRole.MASTER,
  UserRole.INSTALLER,
  UserRole.ADMIN,
  UserRole.WORKER,
];

export default function InviteMemberModal({
  isOpen,
  onClose,
  onSuccess,
}: InviteMemberModalProps) {
  const dict = TEAM_DICTIONARY.inviteModal;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.MANAGER);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdInviteUrl, setCreatedInviteUrl] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Заполните обязательные поля");
      return;
    }

    setIsSubmitting(true);
    triggerHaptic("medium");

    try {
      const res = await createTeamInvite({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        role,
      });

      if (!res.success) {
        toast.error("error" in res && res.error ? res.error : "Не удалось создать приглашение");
      } else if (res.data) {
        toast.success("Приглашение успешно создано");
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        const link = `${origin}/invite?token=${res.data.token}`;
        setCreatedInviteUrl(link);
        onSuccess();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = async () => {
    if (!createdInviteUrl) return;
    triggerHaptic("success");
    await navigator.clipboard.writeText(createdInviteUrl);
    setIsCopied(true);
    toast.success("Ссылка скопирована");
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleClose = () => {
    setName("");
    setEmail("");
    setPhone("");
    setRole(UserRole.MANAGER);
    setCreatedInviteUrl(null);
    setIsCopied(false);
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={handleClose} desktopVariant="modal">
      <div className="p-4 sm:p-6 max-w-xl mx-auto space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              {dict.title}
            </h3>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">
              {dict.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {createdInviteUrl ? (
          /* ── ЭКРАН ГОТОВОГО ИНВАЙТА ── */
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
                <Check className="w-5 h-5 text-emerald-600 stroke-[3]" />
                <span>{dict.successTitle}</span>
              </div>
              <p className="text-xs text-emerald-700">
                {dict.successText}
              </p>
            </div>

            <div className="flex items-center gap-2 p-2.5 bg-slate-100 rounded-2xl border border-slate-200">
              <input
                type="text"
                readOnly
                value={createdInviteUrl}
                className="w-full bg-transparent text-xs font-mono text-slate-700 outline-none px-2"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-800 shadow-2xs shrink-0 cursor-pointer active:scale-95 transition"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                    <span className="text-emerald-700">Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Копировать</span>
                  </>
                )}
              </button>
            </div>

            {phone && (
              <a
                href={`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                  `Здравствуйте, ${name}! Приглашаем вас в CRM-систему ADLight. Ваша ссылка для регистрации: ${createdInviteUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic("medium")}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Отправить ссылку сотруднику в WhatsApp</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs transition cursor-pointer"
            >
              Закрыть окно
            </button>
          </div>
        ) : (
          /* ── ФОРМА ПРИГЛАШЕНИЯ ── */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                {dict.nameLabel} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={dict.namePlaceholder}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 pl-9 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  {dict.emailLabel} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={dict.emailPlaceholder}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 pl-9 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  {dict.phoneLabel}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={dict.phonePlaceholder}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 pl-9 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Выбор роли */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-2">
                {dict.roleLabel}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {INVITEABLE_ROLES.map((r) => {
                  const meta = TEAM_ROLE_CONFIG[r];
                  const Icon = meta.icon;
                  const isSelected = role === r;

                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        triggerHaptic("light");
                        setRole(r);
                      }}
                      className={`text-left p-3 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "bg-orange-50/60 border-orange-500 ring-1 ring-orange-500"
                          : "bg-white hover:bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected ? "bg-orange-600 text-white" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-extrabold text-xs text-slate-900">
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium leading-relaxed">
                        {meta.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                {dict.cancelButton}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-extrabold text-xs shadow-md shadow-orange-600/25 active:scale-95 transition cursor-pointer disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4 stroke-[2.5]" />
                <span>{isSubmitting ? "Создание..." : dict.submitButton}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </BottomSheet>
  );
}
