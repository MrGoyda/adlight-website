"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ShieldCheck, Ruler, CheckCircle, User, Phone, AlertCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import BlueprintGrid from "@/components/ui/BlueprintGrid";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";
import { CTA_CONFIGS, CTA_UI, getQuizContextKey } from "@/dictionaries/quiz-configs";
import { enrichLeadWithAnalytics } from "@/lib/utils";
import { trackClientConversion } from "@/lib/clientAnalytics";
import { formatPhoneInput } from "@/lib/phoneUtils";
import { triggerHaptic } from "@/lib/haptics";

interface CallToActionProps {
  source: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  serviceContext?: string;
}

export default function CallToAction({
  source,
  title,
  subtitle,
  buttonText = "Отправить заявку",
  serviceContext,
}: CallToActionProps) {
  const uid = useId();
  const headingId = `${uid}-heading`;
  const nameId = `${uid}-name`;
  const phoneId = `${uid}-phone`;
  const nameErrorId = `${uid}-name-error`;
  const phoneErrorId = `${uid}-phone-error`;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [nameError, setNameError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const configKey = getQuizContextKey(serviceContext);
  const ctaConfig = CTA_CONFIGS[configKey] || CTA_CONFIGS.general;

  const displayTitle = title || ctaConfig.bottomTitle;
  const displaySubtitle = subtitle || ctaConfig.bottomSubtitle;
  const whatsappMessage = serviceContext
    ? `Здравствуйте! Хочу обсудить проект (${serviceContext}) и получить консультацию.`
    : CTA_UI.whatsappMessage;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhoneInput(e.target.value));
    if (phoneError) setPhoneError("");
    if (submitError) setSubmitError("");
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
    if (nameError) setNameError("");
    if (submitError) setSubmitError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic("medium");
    setSubmitError("");

    // Тихая защита от спам-ботов (honeypot)
    if (honeypot.trim().length > 0) {
      setIsSuccess(true);
      return;
    }

    let valid = true;

    if (name.trim().length < 2) {
      setNameError(CTA_UI.nameError);
      valid = false;
    }

    const digitsCount = phone.replace(/\D/g, "").length;
    if (digitsCount < 11) {
      setPhoneError(CTA_UI.phoneError);
      valid = false;
    }

    if (!valid) return;

    setIsLoading(true);

    try {
      const response = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          enrichLeadWithAnalytics({
            name,
            phone,
            message: `Заявка с быстрого CTA блока. Контекст: ${serviceContext || "general"}`,
            source,
          })
        ),
      });

      if (response.ok) {
        setIsSuccess(true);
        trackClientConversion("form_cta_bottom", {
          page_location: typeof window !== "undefined" ? window.location.href : "",
          form_name: source || "Bottom CTA Form",
          service_context: serviceContext || "general",
        });
        setName("");
        setPhone("");
        if (successTimerRef.current) clearTimeout(successTimerRef.current);
        successTimerRef.current = setTimeout(() => setIsSuccess(false), 5000);
      } else {
        setSubmitError(CTA_UI.submitErrorServer);
      }
    } catch (error) {
      console.error("CTA submit error:", error);
      setSubmitError(CTA_UI.submitErrorNetwork);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className="relative overflow-hidden border-t border-slate-200/60 bg-white py-16 [contain:layout_paint] [content-visibility:auto] [contain-intrinsic-size:auto_520px] lg:py-24"
    >
      <BlueprintGrid showGradients={false} className="opacity-80" />

      {/* Лёгкое радиальное свечение без тяжёлого GPU blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(249,115,22,0.05)_0%,transparent_45%),radial-gradient(circle_at_15%_85%,rgba(249,115,22,0.04)_0%,transparent_45%)]"
      />

      <div className="container relative z-10 mx-auto px-4">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-slate-200/80 bg-slate-100/85 p-7 shadow-sm sm:rounded-[2.5rem] md:p-14">
          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <h2
              id={headingId}
              className="mb-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl md:text-5xl"
            >
              {displayTitle}
            </h2>

            <p className="mx-auto mb-9 max-w-2xl text-base font-semibold leading-relaxed text-slate-600 sm:text-lg">
              {displaySubtitle}
            </p>

            {isSuccess ? (
              <div
                role="status"
                className="mx-auto mb-6 max-w-xl rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200 bg-emerald-500/10 text-emerald-600">
                    <CheckCircle aria-hidden="true" className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-950">
                    {CTA_UI.successTitle}
                  </h3>
                  <p className="text-sm font-medium text-slate-600">
                    {CTA_UI.successDesc}
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                aria-label={CTA_UI.formAriaLabel}
                className="mx-auto mb-6 flex w-full max-w-3xl flex-col gap-4 md:flex-row md:items-start"
                suppressHydrationWarning
              >
                {/* Honeypot */}
                <input
                  type="text"
                  name="company_website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="sr-only"
                />

                {/* Имя */}
                <div className="w-full flex-1 space-y-1.5 text-left">
                  <label
                    htmlFor={nameId}
                    className="block pl-1 text-[11px] font-bold uppercase tracking-wider text-slate-600"
                  >
                    {CTA_UI.nameLabel}
                  </label>
                  <div className="relative">
                    <User
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id={nameId}
                      type="text"
                      autoComplete="name"
                      placeholder={CTA_UI.namePlaceholder}
                      value={name}
                      onChange={handleNameChange}
                      aria-describedby={nameError ? nameErrorId : undefined}
                      aria-invalid={Boolean(nameError)}
                      className={`w-full rounded-2xl border bg-white py-3.5 pl-12 pr-4 text-base font-semibold text-slate-900 outline-none transition-colors placeholder:text-slate-400 sm:text-sm ${
                        nameError
                          ? "border-red-500 focus:border-red-500"
                          : "border-slate-200 focus:border-orange-500"
                      }`}
                      disabled={isLoading}
                      suppressHydrationWarning
                    />
                  </div>
                  {nameError && (
                    <p
                      id={nameErrorId}
                      role="alert"
                      className="pl-1 text-xs font-bold text-red-600"
                    >
                      {nameError}
                    </p>
                  )}
                </div>

                {/* Телефон */}
                <div className="w-full flex-1 space-y-1.5 text-left">
                  <label
                    htmlFor={phoneId}
                    className="block pl-1 text-[11px] font-bold uppercase tracking-wider text-slate-600"
                  >
                    {CTA_UI.phoneLabel}
                  </label>
                  <div className="relative">
                    <Phone
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id={phoneId}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder={CTA_UI.phonePlaceholder}
                      value={phone}
                      onChange={handlePhoneChange}
                      aria-describedby={phoneError ? phoneErrorId : undefined}
                      aria-invalid={Boolean(phoneError)}
                      className={`w-full rounded-2xl border bg-white py-3.5 pl-12 pr-4 text-base font-semibold text-slate-900 outline-none transition-colors placeholder:text-slate-400 sm:text-sm ${
                        phoneError
                          ? "border-red-500 focus:border-red-500"
                          : "border-slate-200 focus:border-orange-500"
                      }`}
                      disabled={isLoading}
                      suppressHydrationWarning
                    />
                  </div>
                  {phoneError && (
                    <p
                      id={phoneErrorId}
                      role="alert"
                      className="pl-1 text-xs font-bold text-red-600"
                    >
                      {phoneError}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="solid"
                  size="lg"
                  isLoading={isLoading}
                  className="h-[52px] w-full shrink-0 rounded-2xl text-center text-xs font-black uppercase tracking-wider shadow-lg md:mt-[22px] md:w-auto md:min-w-[180px]"
                >
                  {buttonText}
                </Button>
              </form>
            )}

            {submitError && (
              <div
                role="alert"
                className="mx-auto mb-6 flex max-w-xl items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700"
              >
                <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mb-7 flex justify-center">
              <TrackedWhatsAppButton
                label={CTA_UI.whatsappLabel}
                message={whatsappMessage}
                source={source}
                className="min-h-0 rounded-xl px-5 py-3 text-xs font-extrabold shadow-sm sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap justify-center gap-5 text-xs font-bold text-slate-600 sm:gap-6">
              <div className="flex items-center gap-1.5">
                <ShieldCheck aria-hidden="true" className="h-4 w-4 text-emerald-600" />
                <span>{CTA_UI.guarantees[0]}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle aria-hidden="true" className="h-4 w-4 text-emerald-600" />
                <span>{CTA_UI.guarantees[1]}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Ruler aria-hidden="true" className="h-4 w-4 text-orange-500" />
                <span>{CTA_UI.guarantees[2]}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
