"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  VOLUME_LETTERS_SHOWCASE_DICT,
  type VolumeLetterTechItem,
} from "@/dictionaries/services/volume-letters";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface VolumeLetterCardProps {
  tech: VolumeLetterTechItem;
  isNightMode: boolean;
  /** Монтируем дневной слой только после первого переключения тумблера (экономит 50% трафика при скролле) */
  shouldRenderDayLayer: boolean;
}

const VolumeLetterCard = React.memo(function VolumeLetterCard({
  tech,
  isNightMode,
  shouldRenderDayLayer,
}: VolumeLetterCardProps) {
  return (
    <li className="flex-none w-[78vw] max-w-[300px] sm:w-[310px] lg:w-[330px] snap-center sm:snap-start">
      <article className="group h-full w-full rounded-3xl bg-white border border-slate-200/80 hover:border-orange-500/30 shadow-sm hover:shadow-[0_18px_40px_rgba(15,23,42,0.06)] transition-all duration-300 select-none">
        <Link
          href={`/services/volume-letters/${tech.slug}`}
          draggable={false}
          onClick={() => triggerHaptic("light")}
          className="flex flex-col justify-between p-4 sm:p-5 w-full h-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-3xl"
          aria-label={`${tech.title} — ${tech.price}. Подробнее о технологии`}
        >
          <div>
            {/* Превью День / Ночь: ночной слой всегда снизу, дневной плавно перекрывает сверху без мигания */}
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden mb-4 bg-slate-900 border border-slate-100 pointer-events-none">
              <Image
                src={tech.images.night}
                alt={tech.imageAlts.night}
                fill
                draggable={false}
                className="object-cover rounded-2xl z-0"
                sizes="(max-width: 640px) 78vw, 330px"
                loading="lazy"
              />

              {shouldRenderDayLayer && (
                <Image
                  src={tech.images.day}
                  alt={tech.imageAlts.day}
                  fill
                  draggable={false}
                  className={cn(
                    "object-cover rounded-2xl z-10 transition-all duration-500 ease-out",
                    isNightMode ? "opacity-0 scale-[0.98]" : "opacity-100 scale-100"
                  )}
                  sizes="(max-width: 640px) 78vw, 330px"
                  loading="lazy"
                />
              )}

              <div className="absolute inset-0 rounded-2xl border border-black/[0.04] z-20" />
            </div>

            {/* Описание технологии */}
            <div className="space-y-2 mb-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-950 lg:group-hover:text-orange-600 transition-colors leading-snug">
                  {tech.title}
                </h3>

                <span
                  aria-hidden="true"
                  className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center shrink-0 text-slate-400 lg:group-hover:text-white lg:group-hover:bg-orange-500 lg:group-hover:border-orange-500 transition-all"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <p className="text-slate-600 text-xs sm:text-[13px] leading-relaxed font-medium">
                {tech.description}
              </p>
            </div>
          </div>

          {/* Цена и CTA */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <span className="text-xs sm:text-sm font-black text-slate-950">
              {tech.price}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-orange-600 lg:group-hover:text-orange-700 transition-colors">
              {VOLUME_LETTERS_SHOWCASE_DICT.cardCta}
              <span
                aria-hidden="true"
                className="inline-block lg:group-hover:translate-x-0.5 transition-transform"
              >
                →
              </span>
            </span>
          </div>
        </Link>
      </article>
    </li>
  );
});

export default VolumeLetterCard;
