// app/services/_components/ServicesHeroShowcase.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CatalogServiceItem } from "@/dictionaries/services/catalog-services";

interface ServicesHeroShowcaseProps {
  slides: CatalogServiceItem[][];
  workshopAddress: string;
  leadTimeDays: number;
  warrantyMonths: number;
  totalCount: number;
  firstGroupId: string;
}

const ROTATION_INTERVAL_MS = 5000;

export default function ServicesHeroShowcase({
  slides,
  workshopAddress,
  leadTimeDays,
  warrantyMonths,
  totalCount,
  firstGroupId,
}: ServicesHeroShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, ROTATION_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  const currentItems = slides[activeIndex] ?? slides[0] ?? [];

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      className="rounded-3xl bg-white/95 border border-slate-200/80 shadow-lg shadow-slate-200/50 p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-3 px-1 pb-1.5 border-b border-slate-100">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-black uppercase tracking-wider text-slate-500 truncate">
            Популярные направления
          </span>
          {slides.length > 1 && (
            <div
              className="flex items-center gap-1"
              aria-label="Переключатель наборов популярных услуг"
            >
              {slides.map((_, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={isActive}
                    aria-label={`Показать набор услуг ${idx + 1} из ${slides.length}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                      isActive
                        ? "w-5 bg-orange-600"
                        : "w-1.5 bg-slate-200 hover:bg-slate-300"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        <span className="text-xs font-bold text-slate-500 shrink-0 hidden sm:inline">
          Цех: {workshopAddress}
        </span>
      </div>

      {/* Контейнер фиксированной минимальной высоты, чтобы не было скачков при смене слайда */}
      <ul
        key={activeIndex}
        className="space-y-2.5 animate-in fade-in duration-500"
      >
        {currentItems.map((item) => (
          <li key={item.link}>
            <Link
              href={item.link}
              className="group flex items-center gap-3.5 p-2.5 rounded-2xl border border-slate-100 hover:border-orange-500/30 hover:bg-orange-50/30 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200/60">
                <Image
                  src={item.image}
                  alt={item.imageAlt || item.title}
                  fill
                  sizes="80px"
                  loading="eager"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="min-w-0 flex-1 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-black text-slate-950 group-hover:text-orange-600 transition-colors truncate">
                    {item.title}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="w-4 h-4 text-slate-400 group-hover:text-orange-600 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5 font-medium">
                  {item.description}
                </p>
                <span className="inline-block mt-1.5 px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 text-[11px] font-black">
                  {item.price}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between pt-2 px-1 border-t border-slate-100 text-xs font-bold text-slate-500">
        <span>
          Срок от {leadTimeDays} дней • Гарантия до {warrantyMonths} мес.
        </span>
        <a
          href={`#${firstGroupId}`}
          className="text-orange-600 hover:text-orange-700 font-black whitespace-nowrap"
        >
          Все {totalCount} услуг ↓
        </a>
      </div>
    </div>
  );
}
