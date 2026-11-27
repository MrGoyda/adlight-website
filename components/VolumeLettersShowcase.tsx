"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Moon, Sun, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import {
  VOLUME_LETTERS_CATALOG,
  VOLUME_LETTERS_SHOWCASE_DICT,
} from "@/dictionaries/services/volume-letters";
import { buildVolumeLettersCatalogJsonLd } from "@/lib/volumeLettersSchema";
import { useHorizontalSlider } from "@/lib/useHorizontalSlider";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import VolumeLetterCard from "@/components/services/VolumeLetterCard";

interface VolumeLettersShowcaseProps {
  id?: string;
  titleLead?: string;
  titleAccent?: string;
  titleTail?: string;
  subtitle?: string;
  className?: string;
}

export default function VolumeLettersShowcase({
  id = "volume-letters",
  titleLead = VOLUME_LETTERS_SHOWCASE_DICT.titleLead,
  titleAccent = VOLUME_LETTERS_SHOWCASE_DICT.titleAccent,
  titleTail = VOLUME_LETTERS_SHOWCASE_DICT.titleTail,
  subtitle = VOLUME_LETTERS_SHOWCASE_DICT.subtitle,
  className = "",
}: VolumeLettersShowcaseProps) {
  const [isNightMode, setIsNightMode] = useState(true);
  const [hasToggledDayNight, setHasToggledDayNight] = useState(false);

  const {
    sliderRef,
    canScrollLeft,
    canScrollRight,
    scrollByStep,
    sliderHandlers,
  } = useHorizontalSlider({
    recalcKey: VOLUME_LETTERS_CATALOG.length,
    itemGap: 16,
  });

  const catalogJsonLd = useMemo(
    () => buildVolumeLettersCatalogJsonLd(VOLUME_LETTERS_CATALOG),
    []
  );

  const handleToggle = () => {
    setIsNightMode((prev) => !prev);
    setHasToggledDayNight(true);
    triggerHaptic("medium");
  };

  return (
    <section
      id={id}
      aria-labelledby="volume-letters-heading"
      className={cn(
        "relative py-12 lg:py-16 bg-gradient-to-b from-orange-50/70 via-amber-50/25 to-white text-slate-900 overflow-hidden border-t border-b border-orange-200/60 shadow-[inset_0_20px_45px_rgba(249,115,22,0.04)]",
        className
      )}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd) }}
      />

      {/* Мягкое тёплое зонирование (контраст с холодным сланцем предыдущей секции) */}
      <div
        aria-hidden="true"
        className="absolute -top-24 right-1/4 w-[540px] h-[540px] bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.09)_0%,transparent_68%)] rounded-full pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 left-1/4 w-[560px] h-[560px] bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.07)_0%,transparent_68%)] rounded-full pointer-events-none"
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Шапка, переключатель День/Ночь, ссылка на каталог и навигация */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7 lg:mb-9">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-orange-50 border border-orange-200/60 text-orange-600 text-[11px] font-black uppercase tracking-wider">
              {VOLUME_LETTERS_SHOWCASE_DICT.badge}
            </div>

            <h2
              id="volume-letters-heading"
              className="text-2xl sm:text-3xl lg:text-[40px] font-black tracking-tight leading-[1.1] text-slate-950"
            >
              {titleLead}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                {titleAccent}
              </span>
              {titleTail}
            </h2>

            <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* Панель управления: День/Ночь + Все технологии + Стрелки */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="min-w-[40px] text-right text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {isNightMode
                  ? VOLUME_LETTERS_SHOWCASE_DICT.nightLabel
                  : VOLUME_LETTERS_SHOWCASE_DICT.dayLabel}
              </span>
              <button
                type="button"
                onClick={handleToggle}
                aria-pressed={isNightMode}
                aria-label={
                  isNightMode
                    ? "Включён ночной режим. Переключить на дневной вид"
                    : "Включён дневной режим. Переключить на ночную подсветку"
                }
                className="relative inline-flex h-11 w-24 items-center justify-between rounded-full bg-white border border-slate-200 p-1 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 select-none active:scale-95 shadow-xs cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1 bottom-1 left-1 w-10 rounded-full bg-gradient-to-br from-orange-500 to-red-600 shadow-[0_2px_8px_rgba(249,115,22,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isNightMode ? "translate-x-12" : "translate-x-0"
                  )}
                />
                <span className="z-10 flex w-10 justify-center">
                  <Sun
                    className={cn(
                      "w-4.5 h-4.5 transition-colors",
                      !isNightMode ? "text-white" : "text-slate-400"
                    )}
                  />
                </span>
                <span className="z-10 flex w-10 justify-center">
                  <Moon
                    className={cn(
                      "w-4.5 h-4.5 transition-colors",
                      isNightMode ? "text-white" : "text-slate-400"
                    )}
                  />
                </span>
              </button>
            </div>

            <Link
              href="/services/volume-letters"
              onClick={() => triggerHaptic("light")}
              className="group inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-800 rounded-xl font-bold text-xs uppercase tracking-wider border border-slate-200 shadow-xs active:scale-[0.97] transition duration-200"
            >
              <span>{VOLUME_LETTERS_SHOWCASE_DICT.allTechLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                disabled={!canScrollLeft}
                onClick={() => {
                  triggerHaptic("light");
                  scrollByStep("left");
                }}
                className={cn(
                  "p-2.5 rounded-xl border border-slate-200 bg-white transition shadow-xs",
                  canScrollLeft
                    ? "text-slate-700 hover:bg-slate-100 active:scale-95 cursor-pointer"
                    : "text-slate-300 opacity-60 cursor-not-allowed"
                )}
                aria-label="Предыдущая технология"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <button
                type="button"
                disabled={!canScrollRight}
                onClick={() => {
                  triggerHaptic("light");
                  scrollByStep("right");
                }}
                className={cn(
                  "p-2.5 rounded-xl transition shadow-md",
                  canScrollRight
                    ? "bg-orange-600 text-white hover:bg-orange-700 shadow-orange-600/15 active:scale-95 cursor-pointer"
                    : "bg-slate-200 text-slate-400 shadow-none cursor-not-allowed"
                )}
                aria-label="Следующая технология"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Горизонтальная лента технологий */}
        <div
          ref={sliderRef}
          {...sliderHandlers}
          className="overflow-x-auto pb-2 hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 select-none touch-auto cursor-grab active:cursor-grabbing snap-x snap-mandatory scroll-pl-4 sm:scroll-pl-0"
        >
          <ul className="flex gap-3.5 sm:gap-4 w-max">
            {VOLUME_LETTERS_CATALOG.map((tech) => (
              <VolumeLetterCard
                key={tech.id}
                tech={tech}
                isNightMode={isNightMode}
                shouldRenderDayLayer={hasToggledDayNight || !isNightMode}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
