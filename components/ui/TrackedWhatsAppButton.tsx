"use client";

import { useState } from "react";
import { SITE_CONTACTS } from "@/config/site";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

interface TrackedWhatsAppButtonProps {
  label: string;
  message: string;
  source: string;
  phone?: string;
  className?: string;
}

/**
 * Переиспользуемая кнопка перехода в WhatsApp с генерацией трекинг-кода (AD-XXXX) для CRM.
 */
export default function TrackedWhatsAppButton({
  label,
  message,
  source,
  phone = SITE_CONTACTS.phoneRaw.replace("+", ""),
  className,
}: TrackedWhatsAppButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (isLoading) return;
    setIsLoading(true);
    triggerHaptic("medium");
    try {
      const { getTrackedWhatsappUrl } = await import("@/lib/clickTracker");
      const url = await getTrackedWhatsappUrl(phone, message, source);
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={isLoading}
      onClick={handleClick}
      className={cn(
        "relative overflow-hidden group min-h-[56px] h-auto py-3.5 px-6 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2.5 shadow-lg shadow-[#25D366]/20 transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out hover:-translate-y-[2px] hover:scale-[1.02] active:scale-[0.97] active:translate-y-0 cursor-pointer disabled:opacity-75 disabled:pointer-events-none select-none",
        className
      )}
    >
      <WhatsAppIcon className="relative z-10" />
      <span className="relative z-10">{label}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-[100%] w-[50%] -skew-x-[25deg] bg-gradient-to-r from-transparent via-white/[0.22] to-transparent transition-all duration-1000 ease-in-out group-hover:left-[150%]"
      />
    </button>
  );
}
