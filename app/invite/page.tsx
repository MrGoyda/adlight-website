"use client";

import React, { Suspense, useState, useEffect, useTransition } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  ShieldCheck, 
  Lock, 
  User, 
  Mail, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff
} from "lucide-react";
import { validateInviteToken, acceptInviteAndRegister } from "./actions";
import { triggerHaptic } from "@/lib/haptics";

const ROLE_NAMES: Record<string, string> = {
  SUPERADMIN: "Учредитель",
  ADMIN: "Администратор",
  MANAGER: "Менеджер проектов",
  MASTER: "Мастер производства",
  INSTALLER: "Монтажник / Замерщик",
  WORKER: "Цех",
};

function InviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [isLoading, setIsLoading] = useState(true);
  const [inviteData, setInviteData] = useState<{
    id: string;
    email: string;
    name: string;
    role: string;
    inviterName: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      setErrorMessage("Ссылка недействительна: отсутствует токен приглашения");
      return;
    }

    validateInviteToken(token).then((res) => {
      setIsLoading(false);
      if (res.valid && res.data) {
        setInviteData(res.data);
      } else {
        setErrorMessage(res.error || "Приглашение недействительно");
      }
    });
  }, [token]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (password.length < 6) {
      setSubmitError("Пароль должен содержать минимум 6 символов");
      return;
    }

    if (password !== confirmPassword) {
      setSubmitError("Введенные пароли не совпадают");
      return;
    }

    triggerHaptic("medium");

    startTransition(async () => {
      const res = await acceptInviteAndRegister({
        token,
        password,
      });

      if (!res.success) {
        setSubmitError("error" in res && res.error ? res.error : "Ошибка при регистрации");
        triggerHaptic("warning");
      } else {
        triggerHaptic("success");
        router.push("/admin/tasks");
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
        {/* Логотип и заголовок */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 border border-orange-200/80 flex items-center justify-center mx-auto shadow-2xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            ADLight CRM
          </h1>
          <p className="text-xs font-semibold text-slate-500">
            Приглашение в закрытую корпоративную систему
          </p>
        </div>

        {/* Состояние загрузки */}
        {isLoading && (
          <div className="py-8 text-center text-xs font-bold text-slate-400 animate-pulse">
            Проверка ссылки приглашения...
          </div>
        )}

        {/* Ошибка валидации токена */}
        {!isLoading && errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Карточка инвайта и форма регистрации */}
        {!isLoading && inviteData && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Блок данных о приглашении */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold">Сотрудник:</span>
                <span className="font-black text-slate-900 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  {inviteData.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold">Email (Логин):</span>
                <span className="font-mono font-bold text-slate-800 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {inviteData.email}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                <span className="text-slate-400 font-bold">Назначенная роль:</span>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 font-extrabold text-[10px]">
                  {ROLE_NAMES[inviteData.role] || inviteData.role}
                </span>
              </div>
            </div>

            {submitError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {submitError}
              </div>
            )}

            {/* Пароль */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                Придумайте пароль *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-base sm:text-xs font-bold text-slate-900 outline-none focus:bg-white focus:border-orange-500 transition pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Подтверждение пароля */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                Повторите пароль *
              </label>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Повторите введенный пароль"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-base sm:text-xs font-bold text-slate-900 outline-none focus:bg-white focus:border-orange-500 transition"
              />
            </div>

            {/* Кнопка активации */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-black text-xs shadow-md shadow-orange-600/25 active:scale-98 transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 touch-manipulation"
              >
                <span>{isSubmitting ? "Активация..." : "Принять приглашение и войти"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function InvitePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <InviteContent />
    </Suspense>
  );
}
