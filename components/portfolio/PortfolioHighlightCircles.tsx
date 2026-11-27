"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { PORTFOLIO_HIGHLIGHTS_DICT } from "@/dictionaries/portfolio-stories";
import { triggerHaptic } from "@/lib/haptics";

export interface HighlightCollection {
  id: string;
  label: string;
  projects: PublicPortfolioProject[];
  cover: string;
}

interface PortfolioHighlightCirclesProps {
  collections: HighlightCollection[];
  onSelectCollection: (index: number) => void;
  title?: string;
}

export default function PortfolioHighlightCircles({
  collections,
  onSelectCollection,
  title = PORTFOLIO_HIGHLIGHTS_DICT.sectionLabel,
}: PortfolioHighlightCirclesProps) {
  const [hasScrolled, setHasScrolled] = useState(false);
  const [canScroll, setCanScroll] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const checkOverflow = () => {
      setCanScroll(el.scrollWidth > el.clientWidth + 4);
    };
    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [collections.length]);

  if (collections.length === 0) return null;

  return (
    <div className="pt-1 max-w-full relative">
      <div className="flex items-center justify-between mb-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {title}
        </div>
        {canScroll && (
          <div
            className={`flex items-center gap-1 text-[10px] font-bold text-orange-600 transition-opacity duration-300 ${
              hasScrolled ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
          >
            <span>{PORTFOLIO_HIGHLIGHTS_DICT.swipeHint}</span>
            <ChevronRight className="w-3.5 h-3.5 animate-nudge-x" />
          </div>
        )}
      </div>

      <div
        ref={scrollRef}
        onScroll={(e) => {
          if (!hasScrolled && e.currentTarget.scrollLeft > 12) {
            setHasScrolled(true);
          }
        }}
        className="flex items-start gap-3 sm:gap-4 overflow-x-auto px-4 py-3 -mx-4 hide-scrollbar"
      >
        {collections.map((col, colIdx) => (
          <button
            key={col.id}
            type="button"
            onClick={() => {
              triggerHaptic("light");
              onSelectCollection(colIdx);
            }}
            className="group flex flex-col items-center gap-2 shrink-0 w-[72px] sm:w-[80px] cursor-pointer focus:outline-none"
          >
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 group-hover:scale-110 group-active:scale-95 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
              {colIdx === 0 && (
                <div
                  className="absolute inset-0 rounded-full bg-orange-500/45 animate-story-pulse z-0 pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <div
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-orange-500 via-pink-500 to-amber-400 animate-[spin_6s_linear_infinite] group-hover:animate-[spin_2s_linear_infinite] z-0 shadow-sm"
                aria-hidden="true"
              />
              <div className="relative z-10 w-full h-full p-[3px]">
                <div className="w-full h-full rounded-full p-[2px] bg-white overflow-hidden">
                  <Image
                    src={col.cover}
                    alt={`${col.label} — вывески и портфолио ADLight в Астане`}
                    width={64}
                    height={64}
                    sizes="64px"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              </div>
            </div>
            <span className="text-[11px] font-bold text-slate-600 group-hover:text-orange-600 transition-colors text-center leading-tight line-clamp-2">
              {col.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
