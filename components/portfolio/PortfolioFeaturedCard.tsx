"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { CATEGORIES } from "@/lib/projectsData";
import { triggerHaptic } from "@/lib/haptics";

interface PortfolioFeaturedCardProps {
  projects: PublicPortfolioProject[];
  isStoryOpen: boolean;
  onOpenStory: (index: number) => void;
}

export default function PortfolioFeaturedCard({
  projects,
  isStoryOpen,
  onOpenStory,
}: PortfolioFeaturedCardProps) {
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || projects.length <= 1 || isStoryOpen) return;
    const timer = setInterval(() => {
      setFeaturedIdx((prev) => (prev + 1) % projects.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, projects.length, isStoryOpen]);

  const current = projects[featuredIdx];
  if (!current) return null;

  const mainCategoryLabel =
    CATEGORIES.find((c) => c.id === current.categories[0])?.label || "Проект";

  return (
    <div
      className="relative w-full max-w-[440px] ml-auto"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative h-[min(540px,calc(100dvh-185px))] w-full rounded-[32px] overflow-hidden border border-slate-200/80 bg-slate-900 shadow-2xl shadow-slate-900/15 group">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={current.image}
              alt={current.seoAlt || current.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-transparent pointer-events-none" />

        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            onOpenStory(featuredIdx);
          }}
          className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus:outline-none"
          aria-label={`Открыть сторис проекта ${current.title}`}
        >
          <div className="w-14 h-14 rounded-full bg-white/95 text-slate-900 shadow-2xl flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
            <Play className="w-5 h-5 text-orange-600 fill-current ml-0.5" />
          </div>
        </button>

        {projects.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setFeaturedIdx((prev) => (prev - 1 + projects.length) % projects.length);
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/35 hover:bg-black/60 border border-white/15 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              aria-label="Предыдущий проект"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setFeaturedIdx((prev) => (prev + 1) % projects.length);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/35 hover:bg-black/60 border border-white/15 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              aria-label="Следующий проект"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-6 z-20 pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-end justify-between gap-3"
            >
              <div className="space-y-2 min-w-0">
                <span className="inline-block px-3 py-1 rounded-full bg-white/95 text-slate-900 text-[10px] font-black uppercase tracking-wider shadow-xs">
                  {mainCategoryLabel}
                </span>
                <p className="text-xl sm:text-2xl font-black text-white leading-tight line-clamp-2">
                  {current.title}
                </p>
              </div>

              <Link
                href={`/portfolio/${current.slug}`}
                className="pointer-events-auto shrink-0 w-10 h-10 rounded-xl bg-white/15 hover:bg-orange-500 border border-white/20 text-white flex items-center justify-center transition-colors"
                title="Открыть кейс"
              >
                <ArrowUpRight className="w-4.5 h-4.5" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {projects.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-4">
          {projects.map((proj, idx) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setFeaturedIdx(idx);
              }}
              aria-label={proj.title}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === featuredIdx ? "w-6 bg-orange-500" : "w-1.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
