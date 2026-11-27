"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORIES, ProjectCategory } from "@/lib/projectsData";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import {
  getPortfolioCategoryLabel,
  mapStaticPortfolioFallback,
} from "@/lib/portfolioUtils";
import { buildPortfolioItemListJsonLd } from "@/lib/portfolioSchema";
import { useHorizontalSlider } from "@/lib/useHorizontalSlider";
import { PORTFOLIO_BENTO_DICT } from "@/dictionaries/portfolio-stories";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import PortfolioBentoCard from "./portfolio/PortfolioBentoCard";
import PortfolioCategoryTabs from "./portfolio/PortfolioCategoryTabs";
import PortfolioCatalogMoreCard from "./portfolio/PortfolioCatalogMoreCard";

const DEFAULT_MAX_VISIBLE_CARDS = 12;
const PORTFOLIO_PANEL_ID = "portfolio-bento-panel";

interface ProjectsBentoProps {
  id?: string;
  title?: string;
  titleLead?: string;
  titleAccent?: string;
  titleTail?: string;
  subtitle?: string;
  className?: string;
  projects?: PublicPortfolioProject[];
  totalCount?: number;
  initialCategory?: ProjectCategory | "all";
  maxVisibleCards?: number;
  showCategoryFilter?: boolean;
}

export default function ProjectsBento({
  id,
  title,
  titleLead = PORTFOLIO_BENTO_DICT.titleLead,
  titleAccent = PORTFOLIO_BENTO_DICT.titleAccent,
  titleTail = PORTFOLIO_BENTO_DICT.titleTail,
  subtitle = PORTFOLIO_BENTO_DICT.subtitle,
  className = "",
  projects,
  totalCount,
  initialCategory = "all",
  maxVisibleCards = DEFAULT_MAX_VISIBLE_CARDS,
  showCategoryFilter = true,
}: ProjectsBentoProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory | "all">(
    initialCategory
  );
  const [tabSwitchCount, setTabSwitchCount] = useState(0);

  const sortedProjects = useMemo<PublicPortfolioProject[]>(() => {
    const base =
      projects && projects.length > 0 ? projects : mapStaticPortfolioFallback();
    return [...base].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [projects]);

  const effectiveTotalCount = totalCount ?? sortedProjects.length;

  const availableCategories = useMemo(() => {
    return CATEGORIES.filter(
      (cat) =>
        cat.id === "all" ||
        sortedProjects.some((p) => p.categories.includes(cat.id as ProjectCategory))
    );
  }, [sortedProjects]);

  const filteredProjects = useMemo(() => {
    const matched =
      activeCategory === "all"
        ? sortedProjects
        : sortedProjects.filter((p) =>
            p.categories.includes(activeCategory as ProjectCategory)
          );
    return matched.slice(0, maxVisibleCards);
  }, [sortedProjects, activeCategory, maxVisibleCards]);

  const {
    sliderRef,
    canScrollLeft,
    canScrollRight,
    scrollByStep,
    resetScroll,
    sliderHandlers,
  } = useHorizontalSlider({
    recalcKey: `${activeCategory}:${filteredProjects.length}`,
  });

  const resolvedTitle = title ?? `${titleLead}${titleAccent}${titleTail}`;

  const portfolioItemListJsonLd = useMemo(
    () =>
      buildPortfolioItemListJsonLd({
        title: resolvedTitle,
        projects: filteredProjects,
        totalCount: effectiveTotalCount,
      }),
    [filteredProjects, resolvedTitle, effectiveTotalCount]
  );

  return (
    <section
      id={id}
      aria-labelledby="portfolio-bento-heading"
      className={cn(
        "py-12 lg:py-16 bg-slate-50/70 relative overflow-hidden border-t border-slate-200/70",
        className
      )}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioItemListJsonLd) }}
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Компактная шапка секции */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
          <div className="max-w-2xl text-left space-y-2">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-wider">
              {PORTFOLIO_BENTO_DICT.badge}
            </div>
            <h2
              id="portfolio-bento-heading"
              className="text-2xl sm:text-3xl lg:text-[40px] font-black text-slate-950 tracking-tight leading-[1.1]"
            >
              {title ? (
                title
              ) : (
                <>
                  {titleLead}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                    {titleAccent}
                  </span>
                  {titleTail}
                </>
              )}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
            <Link
              href="/portfolio"
              onClick={() => triggerHaptic("light")}
              className="group inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-800 rounded-xl font-bold text-xs uppercase tracking-wider border border-slate-200 shadow-xs active:scale-[0.97] transition duration-200"
            >
              <span>
                {PORTFOLIO_BENTO_DICT.allWorksLabel}
                {effectiveTotalCount > filteredProjects.length
                  ? ` (${effectiveTotalCount})`
                  : ""}
              </span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <div className="hidden sm:flex gap-2">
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
                aria-label="Предыдущий проект"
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
                aria-label="Следующий проект"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Фильтр по категориям */}
        {showCategoryFilter && (
          <PortfolioCategoryTabs
            categories={availableCategories}
            activeCategory={activeCategory}
            panelId={PORTFOLIO_PANEL_ID}
            onSelect={(catId) => {
              setActiveCategory(catId);
              setTabSwitchCount((c) => c + 1);
              resetScroll();
            }}
          />
        )}

        {/* Горизонтальная лента проектов (прямой переход на страницу кейса) */}
        <div
          id={PORTFOLIO_PANEL_ID}
          role="tabpanel"
          aria-labelledby={`portfolio-tab-${activeCategory}`}
          ref={sliderRef}
          {...sliderHandlers}
          className="overflow-x-auto pb-2 hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 select-none touch-auto cursor-grab active:cursor-grabbing snap-x snap-mandatory scroll-pl-4 sm:scroll-pl-0"
        >
          <ul
            className={cn(
              "flex gap-3.5 sm:gap-4 w-max",
              tabSwitchCount > 0 &&
                (tabSwitchCount % 2 === 1
                  ? "portfolio-switch-a"
                  : "portfolio-switch-b")
            )}
          >
            {filteredProjects.map((project) => (
              <PortfolioBentoCard
                key={project.id}
                project={project}
                categoryLabel={getPortfolioCategoryLabel(project.categories[0])}
              />
            ))}

            <PortfolioCatalogMoreCard totalCount={effectiveTotalCount} />
          </ul>
        </div>
      </div>
    </section>
  );
}
