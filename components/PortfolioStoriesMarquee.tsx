"use client";

import React, { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import { Maximize2 } from "lucide-react";
import { CATEGORIES, ProjectCategory } from "@/lib/projectsData";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { triggerHaptic } from "@/lib/haptics";
import PortfolioStoryModal from "./PortfolioStoryModal";

interface PortfolioStoriesMarqueeProps {
  projects: PublicPortfolioProject[];
  categoryFilter?: ProjectCategory | "all";
  speedSeconds?: number;
  className?: string;
}

export default function PortfolioStoriesMarquee({
  projects,
  categoryFilter = "all",
  speedSeconds = 60,
  className = "",
}: PortfolioStoriesMarqueeProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [shuffled, setShuffled] = useState<PublicPortfolioProject[]>([]);

  const filtered = useMemo(() => {
    if (categoryFilter === "all") return projects;
    return projects.filter((p) => p.categories.includes(categoryFilter));
  }, [projects, categoryFilter]);

  // Перемешиваем на клиенте после маунта, чтобы избежать рассинхронизации SSR/CSR
  useEffect(() => {
    const copy = [...filtered];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setShuffled(copy);
  }, [filtered]);

  const items = shuffled.length > 0 ? shuffled : filtered;
  if (items.length === 0) return null;

  // Дублируем список для бесшовного бесконечного скролла
  const trackItems = [...items, ...items];

  const getCategoryLabel = (catId: string) =>
    CATEGORIES.find((c) => c.id === catId)?.label || "Вывеска";

  return (
    <div className={`w-full overflow-hidden py-4 ${className}`}>
      <div
        className="group/marquee relative w-full overflow-hidden"
        style={{ "--marquee-duration": `${speedSeconds}s` } as React.CSSProperties}
      >
        {/* Боковые мягкие градиенты растворения */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-white to-transparent z-10" />

        <div className="animate-portfolio-marquee flex gap-0">
          {trackItems.map((project, idx) => {
            const realIndex = idx % items.length;
            const mainCategory = getCategoryLabel(project.categories[0]);
            const priceText =
              project.showPrice &&
              (project.priceLabel ||
                (project.priceExact
                  ? `${project.priceExact.toLocaleString("ru-RU")} ₸`
                  : project.priceFrom
                  ? `от ${project.priceFrom.toLocaleString("ru-RU")} ₸`
                  : null));

            return (
              <button
                key={`${project.id}-${idx}`}
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setActiveIndex(realIndex);
                }}
                className="group/card relative flex-none w-[240px] sm:w-[290px] aspect-[3/4] overflow-hidden border-r border-white/15 bg-slate-900 text-left cursor-pointer"
              >
                <Image
                  src={project.image}
                  alt={project.seoAlt || project.title}
                  fill
                  sizes="(max-width: 640px) 240px, 290px"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-108"
                />

                {/* Контрастная подложка: в покое только мягкая снизу под заголовок, при hover темнее */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent transition-opacity duration-300 group-hover/card:opacity-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-black/40 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" />

                {/* Пружинные ярлыки сверху (без иконок, скрыты в обычном состоянии) */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10 pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-white/95 text-slate-900 text-[10px] font-black uppercase tracking-wider shadow-sm opacity-0 -translate-y-3 scale-90 group-hover/card:opacity-100 group-hover/card:translate-y-0 group-hover/card:scale-100 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    {mainCategory}
                  </span>

                  {project.instagramUrl && (
                    <span className="px-2.5 py-1 rounded-full bg-gradient-to-tr from-pink-600 to-orange-500 text-white text-[10px] font-bold opacity-0 -translate-y-3 scale-90 group-hover/card:opacity-100 group-hover/card:translate-y-0 group-hover/card:scale-100 transition-all duration-500 delay-75 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                      Reels
                    </span>
                  )}
                </div>

                {/* Центральная иконка раскрытия (чистая CSS-пружина) */}
                <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                  <div className="w-12 h-12 rounded-2xl bg-white/95 text-slate-900 shadow-2xl flex items-center justify-center opacity-0 scale-50 group-hover/card:opacity-100 group-hover/card:scale-100 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    <Maximize2 className="w-5 h-5 text-orange-600" />
                  </div>
                </div>

                {/* Нижняя информация: в обычном состоянии видно ТОЛЬКО название */}
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 z-10">
                  <div className="flex flex-wrap gap-1.5 mb-2 opacity-0 translate-y-3 group-hover/card:opacity-100 group-hover/card:translate-y-0 transition-all duration-500 delay-75 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    {project.completionTime && (
                      <span className="px-2.5 py-0.5 rounded-md bg-white/15 text-white text-[10px] font-bold">
                        {project.completionTime}
                      </span>
                    )}
                    {priceText && (
                      <span className="px-2.5 py-0.5 rounded-md bg-orange-500 text-white text-[10px] font-black">
                        {priceText}
                      </span>
                    )}
                  </div>

                  <h3 className="text-white font-black text-base sm:text-lg leading-tight line-clamp-1 group-hover/card:text-orange-300 transition-colors duration-300">
                    {project.title}
                  </h3>

                  <p className="text-slate-300 text-[11px] font-medium line-clamp-1 max-h-0 overflow-hidden opacity-0 group-hover/card:max-h-6 group-hover/card:mt-1 group-hover/card:opacity-100 transition-all duration-500 delay-100 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    {project.location || "г. Астана"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stories-просмотрщик */}
      <PortfolioStoryModal
        projects={items}
        activeProjectIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onSelectProject={(index) => setActiveIndex(index)}
      />
    </div>
  );
}
