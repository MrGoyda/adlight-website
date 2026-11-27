"use client";

import { Lock, Map as MapIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ContactLocation } from "@/lib/contactsSchema";

interface ContactsMapFrameProps {
  location: ContactLocation;
  isMapVisible: boolean;
  isInteractive: boolean;
  activateLabel: string;
  loadingLabel: string;
  onActivate: () => void;
  onDeactivate: () => void;
}

export function ContactsMapFrame({
  location,
  isMapVisible,
  isInteractive,
  activateLabel,
  loadingLabel,
  onActivate,
  onDeactivate,
}: ContactsMapFrameProps) {
  return (
    <div
      className="relative h-[360px] w-full bg-slate-100 lg:absolute lg:inset-0 lg:h-full"
      onMouseLeave={onDeactivate}
    >
      {isMapVisible ? (
        <iframe
          key={location.id}
          src={location.embedUrl}
          title={location.title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className={cn(
            "h-full w-full border-0",
            isInteractive ? "pointer-events-auto" : "pointer-events-none"
          )}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-100 text-xs font-semibold text-slate-500">
          {loadingLabel}
        </div>
      )}

      {!isInteractive ? (
        <button
          type="button"
          onClick={onActivate}
          aria-label={activateLabel}
          className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-gradient-to-tr from-orange-500/[0.1] via-white/15 to-transparent transition-opacity duration-200 hover:bg-orange-500/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-500 lg:pl-[440px]"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-3 text-xs font-black uppercase tracking-wider text-orange-600 shadow-[0_4px_20px_rgba(249,115,22,0.16)] transition-transform duration-200 will-change-transform hover:scale-105 active:scale-95">
            <MapIcon aria-hidden="true" className="h-4 w-4" />
            <span>{activateLabel}</span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onDeactivate}
          className="absolute right-4 top-4 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-bold text-slate-700 shadow-sm transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
        >
          <Lock aria-hidden="true" className="h-3.5 w-3.5 text-slate-500" />
          <span>Зафиксировать карту</span>
        </button>
      )}
    </div>
  );
}
