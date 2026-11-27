"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import {
  formatPortfolioPrice,
  getPortfolioShortLocation,
} from "@/lib/portfolioUtils";
import { triggerHaptic } from "@/lib/haptics";

interface PortfolioBentoCardProps {
  project: PublicPortfolioProject;
  categoryLabel: string;
}

const PortfolioBentoCard = React.memo(function PortfolioBentoCard({
  project,
  categoryLabel,
}: PortfolioBentoCardProps) {
  const priceText = formatPortfolioPrice(project);
  const shortLocation = getPortfolioShortLocation(project.location);

  return (
    <li className="flex-none w-[78vw] max-w-[300px] sm:w-[310px] lg:w-[330px] h-[340px] sm:h-[370px] snap-center sm:snap-start">
      <article className="relative group h-full w-full bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl transition-shadow duration-300 select-none">
        <Link
          href={`/portfolio/${project.slug}`}
          draggable={false}
          onClick={() => triggerHaptic("light")}
          className="block relative w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          aria-label={`${project.title} — ${categoryLabel}. Открыть кейс`}
        >
          <Image
            src={project.image}
            alt={project.seoAlt || `${project.title} — ${categoryLabel} в Астане`}
            fill
            draggable={false}
            className="object-cover transition-transform duration-700 ease-out lg:group-hover:scale-105"
            sizes="(max-width: 640px) 78vw, 330px"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-black/15 pointer-events-none" />

          {/* Верхние бейджи + индикатор перехода */}
          <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="px-2.5 py-1 rounded-full bg-white/95 text-slate-900 font-black text-[10px] uppercase tracking-wider shadow-xs truncate">
                {categoryLabel}
              </span>
              {project.instagramUrl && (
                <span className="px-2 py-1 rounded-full bg-gradient-to-tr from-pink-600 to-orange-500 text-white font-black text-[10px] uppercase tracking-wider shadow-xs shrink-0">
                  Reels
                </span>
              )}
            </div>

            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-black/45 border border-white/25 text-white flex items-center justify-center shrink-0 transition-all duration-200 lg:group-hover:bg-orange-500 lg:group-hover:border-orange-400"
            >
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 lg:group-hover:translate-x-0.5 lg:group-hover:-translate-y-0.5" />
            </span>
          </div>

          {/* Нижняя панель с ключевыми фактами и ценой */}
          <div className="absolute bottom-0 left-0 right-0 z-10 p-4 sm:p-5 space-y-2 pointer-events-none">
            {(priceText || project.completionTime || shortLocation) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {priceText && (
                  <span className="px-2.5 py-0.5 rounded-md bg-orange-500 text-white text-[11px] font-black">
                    {priceText}
                  </span>
                )}
                {project.completionTime && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/15 text-white text-[11px] font-bold">
                    <Clock className="w-3 h-3 text-orange-400" />
                    {project.completionTime}
                  </span>
                )}
                {shortLocation && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/15 text-white text-[11px] font-bold max-w-[165px]">
                    <MapPin className="w-3 h-3 text-blue-400 shrink-0" />
                    <span className="truncate">{shortLocation}</span>
                  </span>
                )}
              </div>
            )}

            <h3 className="font-black text-white text-base sm:text-lg lg:group-hover:text-orange-300 transition-colors leading-tight line-clamp-1">
              {project.title}
            </h3>

            <p className="text-slate-300 text-xs font-medium leading-relaxed line-clamp-2">
              {project.description}
            </p>
          </div>
        </Link>
      </article>
    </li>
  );
});

export default PortfolioBentoCard;
