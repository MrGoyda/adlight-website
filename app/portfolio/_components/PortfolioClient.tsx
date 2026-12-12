"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Layers, ChevronRight, ChevronLeft, Loader2 } from "lucide-react";

import {
  CATEGORIES,
  PORTFOLIO_TAGS,
  type PortfolioTagId,
  type ProjectCategory,
} from "@/lib/projectsData";
import { getPortfolioCategoryLabel } from "@/lib/portfolioUtils";
import { SITE_URL } from "@/config/site";
import { PORTFOLIO_DICT } from "@/dictionaries/portfolio";
import { triggerHaptic } from "@/lib/haptics";
import FadeIn from "@/components/ui/FadeIn";
import FaqSection from "@/components/FaqSection";
import CallToAction from "@/components/CallToAction";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";

export interface PortfolioCardItem {
  id: string;
  title: string;
  slug: string;
  date: string;
  image: string;
  seoAlt?: string;
  categories: ProjectCategory[];
  description: string;
}

const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "long" };
  return new Date(dateString).toLocaleDateString("ru-RU", options);
};

interface PortfolioClientProps {
  initialProjects: PortfolioCardItem[];
  initialCategory: ProjectCategory | "all";
  totalProjectsCount: number;
  availableTagIds?: PortfolioTagId[];
  pageSize?: number;
}

function PortfolioCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <li
          key={`skeleton-${idx}`}
          aria-hidden="true"
          className="flex flex-col gap-4"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          <div className="px-2 space-y-2">
            <div className="flex justify-between gap-3">
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-20 rounded-md" />
            </div>
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-2/3 rounded-md" />
          </div>
        </li>
      ))}
    </>
  );
}

export default function PortfolioClient({
  initialProjects,
  initialCategory,
  totalProjectsCount,
  availableTagIds = [],
  pageSize = 9,
}: PortfolioClientProps) {
  const scrollContainerRef = useRef<HTMLUListElement>(null);
  const casesSectionRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [projects, setProjects] = useState<PortfolioCardItem[]>(initialProjects);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory | "all">(
    initialCategory
  );
  const [totalCount, setTotalCount] = useState<number>(totalProjectsCount);
  const [hasMore, setHasMore] = useState<boolean>(
    initialProjects.length < totalProjectsCount
  );
  const [isSwitchingTab, setIsSwitchingTab] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [gridAnimKey, setGridAnimKey] = useState(0);

  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const isLoadingMoreRef = useRef(false);
  const isSwitchingTabRef = useRef(false);
  const activeCategoryRef = useRef(activeCategory);
  const projectsLengthRef = useRef(projects.length);
  const hasMoreRef = useRef(hasMore);

  activeCategoryRef.current = activeCategory;
  projectsLengthRef.current = projects.length;
  hasMoreRef.current = hasMore;
  isSwitchingTabRef.current = isSwitchingTab;

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const checkScroll = () => {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1);
    };

    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    checkScroll();

    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  const scrollFilter = (direction: "left" | "right") => {
    triggerHaptic("light");
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollBy({
        left: direction === "right" ? 200 : -200,
        behavior: "smooth",
      });
    }
  };

  const scrollToGrid = () => {
    if (!casesSectionRef.current) return;
    const headerOffset = window.innerWidth >= 1024 ? 220 : 180;
    const offsetTop =
      casesSectionRef.current.getBoundingClientRect().top +
      window.scrollY -
      headerOffset;
    if (window.scrollY > offsetTop) {
      window.scrollTo({
        top: Math.max(0, offsetTop),
        behavior: "smooth",
      });
    }
  };

  const fetchPortfolioChunk = useCallback(
    async (
      catId: ProjectCategory | "all",
      offset: number,
      signal: AbortSignal
    ): Promise<{ items: PortfolioCardItem[]; totalCount: number; hasMore?: boolean }> => {
      const params = new URLSearchParams({
        category: catId,
        offset: String(offset),
        limit: String(pageSize),
      });
      const res = await fetch(`/api/portfolio?${params.toString()}`, {
        signal,
      });
      if (!res.ok) throw new Error("Failed to fetch portfolio items");
      return res.json();
    },
    [pageSize]
  );

  const handleCategoryChange = async (
    e: React.MouseEvent<HTMLButtonElement>,
    catId: ProjectCategory | "all"
  ) => {
    if (catId === activeCategory && !isSwitchingTab) return;

    triggerHaptic("light");

    // Центрируем выбранный таб в полосе фильтра
    const button = e.currentTarget;
    const container = scrollContainerRef.current;
    if (button && container) {
      const containerWidth = container.clientWidth;
      const buttonWidth = button.clientWidth;
      const buttonLeft = button.offsetLeft;

      container.scrollTo({
        left: buttonLeft - containerWidth / 2 + buttonWidth / 2,
        behavior: "smooth",
      });
    }

    // Отменяем предыдущий запрос, если пользователь быстро переключил категорию
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    isLoadingMoreRef.current = false;
    isSwitchingTabRef.current = true;
    activeCategoryRef.current = catId;

    setActiveCategory(catId);
    setIsSwitchingTab(true);
    setIsLoadingMore(false);
    setFetchError(false);

    // Синхронизируем URL без полной перезагрузки RSC
    const nextUrl =
      catId === "all" ? "/portfolio" : `/portfolio?category=${catId}`;
    window.history.replaceState(null, "", nextUrl);
    scrollToGrid();

    try {
      const data = await fetchPortfolioChunk(catId, 0, controller.signal);
      if (controller.signal.aborted) return;
      setProjects(data.items);
      setTotalCount(data.totalCount);
      setHasMore(data.items.length > 0 && data.items.length < data.totalCount);
      setGridAnimKey((prev) => prev + 1);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setProjects([]);
        setHasMore(false);
        setFetchError(true);
      }
    } finally {
      if (abortControllerRef.current === controller) {
        isSwitchingTabRef.current = false;
        setIsSwitchingTab(false);
      }
    }
  };

  const handleLoadMore = useCallback(async () => {
    if (
      isLoadingMoreRef.current ||
      isSwitchingTabRef.current ||
      !hasMoreRef.current
    ) {
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);
    setFetchError(false);

    try {
      const data = await fetchPortfolioChunk(
        activeCategoryRef.current,
        projectsLengthRef.current,
        controller.signal
      );
      if (controller.signal.aborted) return;

      setProjects((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const uniqueNext = data.items.filter((item) => !existingIds.has(item.id));
        return [...prev, ...uniqueNext];
      });

      setTotalCount(data.totalCount);
      const nextHasMore =
        data.items.length > 0 &&
        (typeof data.hasMore === "boolean"
          ? data.hasMore
          : projectsLengthRef.current + data.items.length < data.totalCount);
      setHasMore(nextHasMore);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setFetchError(true);
      }
    } finally {
      if (abortControllerRef.current === controller) {
        isLoadingMoreRef.current = false;
        setIsLoadingMore(false);
      }
    }
  }, [fetchPortfolioChunk]);

  // Автоматическая дозагрузка при скролле (IntersectionObserver)
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || isSwitchingTab || fetchError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          handleLoadMore();
        }
      },
      { rootMargin: "350px 0px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [handleLoadMore, hasMore, isSwitchingTab, fetchError]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      isLoadingMoreRef.current = false;
      isSwitchingTabRef.current = false;
      setIsLoadingMore(false);
      setIsSwitchingTab(false);
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-50/50 font-sans selection:bg-orange-500/30">
      {/* 1. HERO SECTION */}
      <section className="relative py-8 sm:py-10 lg:py-12 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] opacity-40 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/20 via-white/80 to-slate-50/50 pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10 text-center">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 mb-4"
          >
            <Link href="/" className="hover:text-slate-900 transition font-medium">
              {PORTFOLIO_DICT.breadcrumbs.home}
            </Link>
            <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 text-slate-400" />
            <span aria-current="page" className="text-orange-600 font-extrabold">
              {PORTFOLIO_DICT.breadcrumbs.current}
            </span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold mb-4 shadow-xs">
            <Layers aria-hidden="true" className="w-3 h-3 text-orange-600" />
            {PORTFOLIO_DICT.badge}
          </div>

          <h1 className="text-3xl sm:text-5xl xl:text-[52px] font-black text-slate-950 mb-4 tracking-tight leading-[1.08]">
            {PORTFOLIO_DICT.title.prefix}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
              {PORTFOLIO_DICT.title.highlight}
            </span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
            {PORTFOLIO_DICT.subtitle}
          </p>
        </div>
      </section>

      {/* 2. STICKY FILTER */}
      <section className="sticky top-[72px] sm:top-[88px] lg:top-[128px] z-40 mb-10 px-4">
        <div className="container mx-auto max-w-4xl relative">
          <button
            type="button"
            aria-hidden={!showLeftArrow}
            tabIndex={showLeftArrow ? 0 : -1}
            onClick={() => scrollFilter("left")}
            className={`hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 items-center justify-center bg-white border border-slate-200 shadow-md text-slate-700 hover:bg-orange-600 hover:border-orange-600 hover:text-white transition-all duration-300 transform rounded-full cursor-pointer ${
              showLeftArrow
                ? "opacity-100 scale-100 translate-x-[-50%]"
                : "opacity-0 scale-0 pointer-events-none"
            }`}
            aria-label={PORTFOLIO_DICT.filters.scrollLeft}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            aria-hidden={!showRightArrow}
            tabIndex={showRightArrow ? 0 : -1}
            onClick={() => scrollFilter("right")}
            className={`hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 items-center justify-center bg-white border border-slate-200 shadow-md text-slate-700 hover:bg-orange-600 hover:border-orange-600 hover:text-white transition-all duration-300 transform rounded-full cursor-pointer ${
              showRightArrow
                ? "opacity-100 scale-100 translate-x-[50%]"
                : "opacity-0 scale-0 pointer-events-none"
            }`}
            aria-label={PORTFOLIO_DICT.filters.scrollRight}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="bg-white/95 border border-slate-200/90 rounded-2xl p-2 shadow-sm overflow-hidden relative">
            <div
              className={`absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none transition-opacity ${
                showLeftArrow ? "opacity-100" : "opacity-0"
              }`}
            />
            <div
              className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none transition-opacity ${
                showRightArrow ? "opacity-100" : "opacity-0"
              }`}
            />

            <ul
              ref={scrollContainerRef}
              aria-label={PORTFOLIO_DICT.filters.ariaLabel}
              className="flex gap-2 overflow-x-auto hide-scrollbar items-center justify-start w-full scroll-smooth px-2"
            >
              {CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat.id;
                return (
                  <li key={cat.id} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={(e) => handleCategoryChange(e, cat.id)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-200 border cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-r from-orange-600 to-red-600 text-white border-transparent shadow-md shadow-orange-500/10"
                          : "bg-transparent text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      {cat.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Вторичный фильтр по тегам технологий (показываем только теги с реальными кейсами) */}
          {availableTagIds.length > 0 && (
            <div
              role="group"
              aria-label={PORTFOLIO_DICT.filters.tagsAriaLabel}
              className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5"
            >
              {PORTFOLIO_TAGS.filter((t) => availableTagIds.includes(t.id)).map((tag) => {
                const isSelected = activeCategory === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={(e) =>
                      handleCategoryChange(e, isSelected ? "all" : tag.id)
                    }
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors border cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                        : "bg-white/95 text-slate-600 border-slate-200 hover:border-orange-300 hover:text-orange-700"
                    }`}
                  >
                    #{tag.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. СЕТКА ПРОЕКТОВ */}
      <section
        ref={casesSectionRef}
        aria-labelledby="portfolio-grid-heading"
        aria-busy={isSwitchingTab || isLoadingMore}
        className="container mx-auto px-4 pb-16"
      >
        <h2 id="portfolio-grid-heading" className="sr-only">
          {PORTFOLIO_DICT.gridHeading}
        </h2>

        {isSwitchingTab ? (
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <PortfolioCardSkeletonGrid count={6} />
          </ul>
        ) : (
          <ul
            key={`grid-${activeCategory}-${gridAnimKey}`}
            className="animate-tab-panel grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {projects.map((project, i) => {
              const isAboveFold = i < 3 && gridAnimKey === 0;
              const cardContent = (
                <article className="flex flex-col gap-4">
                  <Link
                    href={`/portfolio/${project.slug}`}
                    className="group relative flex flex-col gap-4 cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-slate-200/70 border border-slate-200/80 shadow-xs group-hover:shadow-md group-hover:border-orange-500/20 transition-all duration-300">
                      <Image
                        src={project.image}
                        alt={project.seoAlt || project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                        priority={isAboveFold}
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent opacity-85 group-hover:opacity-75 transition duration-500" />

                      <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
                        {project.categories.slice(0, 2).map((catId) => {
                          const catLabel = getPortfolioCategoryLabel(catId, catId);
                          return (
                            <span
                              key={catId}
                              className="px-2.5 py-1 rounded-lg bg-white/95 border border-slate-200/80 text-[10px] font-black uppercase tracking-wider text-slate-700 shadow-xs"
                            >
                              {catLabel}
                            </span>
                          );
                        })}
                      </div>

                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 z-10">
                        <div className="w-14 h-14 rounded-full bg-white/95 border border-slate-200/80 flex items-center justify-center text-slate-800 transform translate-y-3 group-hover:translate-y-0 transition duration-300 shadow-md">
                          <ArrowUpRight className="w-6 h-6 text-orange-600" />
                        </div>
                      </div>
                    </div>

                    <div className="px-2 text-left">
                      <div className="flex justify-between items-start gap-3 mb-1.5">
                        <h3 className="text-xl font-black text-slate-900 group-hover:text-orange-600 transition-colors leading-tight">
                          {project.title}
                        </h3>
                        <time
                          dateTime={project.date}
                          className="text-xs font-mono text-slate-500 pt-1.5 whitespace-nowrap font-medium"
                        >
                          {formatDate(project.date)}
                        </time>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed font-medium">
                        {project.description}
                      </p>
                    </div>
                  </Link>
                </article>
              );

              if (isAboveFold) {
                return <li key={`${activeCategory}-${project.id}`}>{cardContent}</li>;
              }

              return (
                <FadeIn
                  key={`${activeCategory}-${project.id}`}
                  direction="up"
                  delay={(i % 3) * 80}
                  duration={450}
                  as="li"
                >
                  {cardContent}
                </FadeIn>
              );
            })}

            {isLoadingMore && <PortfolioCardSkeletonGrid count={3} />}
          </ul>
        )}

        {!isSwitchingTab && !fetchError && projects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 border border-dashed border-slate-200 rounded-3xl bg-white shadow-xs">
            <div className="text-6xl mb-4 grayscale opacity-50" aria-hidden="true">
              📂
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              {PORTFOLIO_DICT.notFound.title}
            </h3>
            <p className="text-slate-500">{PORTFOLIO_DICT.notFound.desc}</p>
          </div>
        )}

        {!isSwitchingTab && fetchError && (
          <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50/60 p-6 text-center">
            <p className="text-sm font-semibold text-red-700">
              {PORTFOLIO_DICT.pagination.errorText}
            </p>
            <Button
              onClick={projects.length === 0 ? () => window.location.reload() : handleLoadMore}
              variant="lightOutline"
              size="sm"
            >
              {PORTFOLIO_DICT.pagination.retryButton}
            </Button>
          </div>
        )}

        {/* СЕНТИНЕЛ БЕСШОВНОЙ ДОЗАГРУЗКИ + СТАТУС / КНОПКА */}
        {!isSwitchingTab && projects.length > 0 && (
          <div
            ref={sentinelRef}
            className="mt-12 flex flex-col items-center justify-center gap-4 border-t border-slate-200/60 pt-8"
          >
            <p
              aria-live="polite"
              className="text-xs font-semibold text-slate-500 tracking-wide uppercase"
            >
              {PORTFOLIO_DICT.pagination.shownPrefix} {projects.length}{" "}
              {PORTFOLIO_DICT.pagination.ofLabel} {totalCount}
            </p>

            {hasMore && (
              <Button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                variant="lightOutline"
                size="md"
                leftIcon={
                  isLoadingMore ? (
                    <Loader2 className="w-4 h-4 animate-spin text-orange-600" />
                  ) : undefined
                }
              >
                {isLoadingMore
                  ? PORTFOLIO_DICT.pagination.loadingMore
                  : PORTFOLIO_DICT.pagination.loadMore}
              </Button>
            )}
          </div>
        )}
      </section>

      {/* 3.6. SEO & AI FAQ SECTION */}
      <FaqSection
        faqs={PORTFOLIO_DICT.seoBlocks.faqList}
        title={PORTFOLIO_DICT.seoBlocks.faqTitle}
        subtitle={PORTFOLIO_DICT.seoBlocks.faqSubtitle}
        schemaId={`${SITE_URL}/portfolio/#faq`}
        pageUrl={`${SITE_URL}/portfolio`}
      />

      {/* 4. CTA */}
      <CallToAction source={PORTFOLIO_DICT.ctaSource} />
    </main>
  );
}
