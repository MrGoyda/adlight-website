"use client";

import React from "react";
import { Globe, Phone } from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { Lead } from "../_types/leadTypes";
import { cn } from "@/lib/utils";

export type LeadSourceKind =
  | "google"
  | "yandex"
  | "2gis"
  | "instagram"
  | "whatsapp"
  | "telegram"
  | "site"
  | "manual";

export function detectLeadSource(lead: Pick<Lead, "utmSource" | "source">): {
  kind: LeadSourceKind;
  label: string;
} {
  const utm = (lead.utmSource || "").toLowerCase();
  const src = (lead.source || "").toLowerCase();

  if (utm.includes("google") || src.includes("google")) {
    return { kind: "google", label: "Google" };
  }
  if (utm.includes("yandex") || src.includes("яндекс") || src.includes("yandex")) {
    return { kind: "yandex", label: "Яндекс" };
  }
  if (utm.includes("2gis") || src.includes("2gis") || src.includes("2гис")) {
    return { kind: "2gis", label: "2GIS" };
  }
  if (utm.includes("insta") || utm.includes("fb") || src.includes("insta")) {
    return { kind: "instagram", label: "Instagram" };
  }
  if (src.includes("клик") || src.includes("whatsapp") || src.includes("ad-")) {
    return { kind: "whatsapp", label: "WhatsApp" };
  }
  if (src.includes("telegram")) {
    return { kind: "telegram", label: "Telegram" };
  }
  if (
    src.includes("квиз") ||
    src.includes("сайт") ||
    src.includes("hero") ||
    src.includes("калькулятор") ||
    src.includes("дизайн-код") ||
    src.includes("промо")
  ) {
    return { kind: "site", label: "Сайт" };
  }
  return { kind: "manual", label: "Звонок" };
}

export function LeadSourceIcon({ kind, className }: { kind: LeadSourceKind; className?: string }) {
  switch (kind) {
    case "google":
      return (
        <svg viewBox="0 0 24 24" className={cn("w-3.5 h-3.5 shrink-0", className)} aria-label="Google">
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.9-5H1.1v3.1C3.1 21.3 7.2 24 12 24z" />
          <path fill="#FBBC05" d="M5.1 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.7H1.1C.4 8.3 0 10.1 0 12s.4 3.7 1.1 5.3l4-3.1z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.2 0 3.1 2.7 1.1 6.7l4 3.1c1-2.9 3.7-5 6.9-5z" />
        </svg>
      );
    case "yandex":
      return (
        <span
          className={cn(
            "w-3.5 h-3.5 rounded-[4px] bg-[#FC3F1D] text-white font-black text-[9px] leading-none inline-flex items-center justify-center shrink-0",
            className
          )}
          title="Яндекс"
        >
          Я
        </span>
      );
    case "2gis":
      return (
        <span
          className={cn(
            "w-3.5 h-3.5 rounded-[4px] bg-[#1AAD4B] text-white font-black text-[8px] leading-none inline-flex items-center justify-center shrink-0",
            className
          )}
          title="2GIS"
        >
          2G
        </span>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className={cn("w-3.5 h-3.5 shrink-0", className)} aria-label="Instagram">
          <defs>
            <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F58529" />
              <stop offset="50%" stopColor="#DD2A7B" />
              <stop offset="100%" stopColor="#8134AF" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
          <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="2" />
          <circle cx="17.5" cy="6.5" r="1.3" fill="#fff" />
        </svg>
      );
    case "whatsapp":
      return <WhatsAppIcon className={cn("w-3.5 h-3.5 text-[#25D366] shrink-0", className)} />;
    case "telegram":
      return (
        <svg viewBox="0 0 24 24" className={cn("w-3.5 h-3.5 shrink-0", className)} aria-label="Telegram">
          <circle cx="12" cy="12" r="12" fill="#26A5E4" />
          <path fill="#fff" d="M17.5 7.2L6.2 11.6c-.8.3-.8.8-.1 1l2.9.9 6.7-4.2c.3-.2.6-.1.4.1l-5.4 4.9-.2 3c.3 0 .4-.1.6-.3l1.4-1.4 2.9 2.1c.5.3.9.1 1-.5l1.8-8.6c.2-.8-.3-1.1-.7-.9z" />
        </svg>
      );
    case "site":
      return <Globe className={cn("w-3.5 h-3.5 text-orange-500 shrink-0", className)} />;
    default:
      return <Phone className={cn("w-3.5 h-3.5 text-slate-400 shrink-0", className)} />;
  }
}

export default function LeadSourceBadge({
  lead,
  showLabel = true,
  className,
}: {
  lead: Pick<Lead, "utmSource" | "source">;
  showLabel?: boolean;
  className?: string;
}) {
  const { kind, label } = detectLeadSource(lead);
  return (
    <span
      title={lead.source || label}
      className={cn(
        "inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-600",
        showLabel && "px-2 py-0.5 rounded-lg bg-slate-100/90",
        className
      )}
    >
      <LeadSourceIcon kind={kind} />
      {showLabel && <span className="truncate">{label}</span>}
    </span>
  );
}
