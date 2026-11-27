"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MessageSquare } from "lucide-react";
import { REVIEWS_SECTION_DICT } from "@/dictionaries/reviews";
import type { PublicReviewItem } from "@/lib/reviewsDb";
import { buildReviewsJsonLd } from "@/lib/reviewsSchema";
import { useHorizontalSlider } from "@/lib/useHorizontalSlider";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import ReviewCard from "@/components/reviews/ReviewCard";
import ReviewMediaModal, {
  type ReviewMediaPayload,
} from "@/components/reviews/ReviewMediaModal";

const MAX_VISIBLE_REVIEWS = 12;

interface ReviewsCarouselProps {
  reviews?: PublicReviewItem[];
  totalCount?: number;
}

export default function ReviewsCarousel({
  reviews = [],
  totalCount,
}: ReviewsCarouselProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeMedia, setActiveMedia] = useState<ReviewMediaPayload | null>(null);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  // Закрываем раскрытый отзыв при клике вне его (только если секция в зоне видимости, чтобы контент ниже не прыгал) или по Escape
  useEffect(() => {
    if (!expandedReviewId) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const activeCard = target?.closest(`[data-review-card-id="${expandedReviewId}"]`);
      if (activeCard) return;

      const sectionEl = sectionRef.current;
      if (sectionEl) {
        const rect = sectionEl.getBoundingClientRect();
        // Если пользователь уже проскроллил ниже секции отзывов — не сворачиваем за кадром, чтобы страница не прыгнула вверх
        if (rect.bottom <= 80) return;
      }

      setExpandedReviewId(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpandedReviewId(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [expandedReviewId]);

  const handleToggleExpand = useCallback((reviewId: string) => {
    setExpandedReviewId((prev) => (prev === reviewId ? null : reviewId));
  }, []);

  const visibleReviews = useMemo(
    () => reviews.slice(0, MAX_VISIBLE_REVIEWS),
    [reviews]
  );

  const effectiveTotalCount = totalCount ?? visibleReviews.length;

  const {
    sliderRef,
    canScrollLeft,
    canScrollRight,
    scrollByStep,
    sliderHandlers,
  } = useHorizontalSlider({
    recalcKey: visibleReviews.length,
    fallbackStep: 400,
    itemGap: 20,
  });

  const reviewsJsonLd = useMemo(
    () =>
      buildReviewsJsonLd({
        reviews: visibleReviews,
        totalCount: effectiveTotalCount,
        sectionId: "reviews",
      }),
    [visibleReviews, effectiveTotalCount]
  );

  if (visibleReviews.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="reviews"
      aria-labelledby="reviews-heading"
      className="py-12 lg:py-16 bg-white relative overflow-hidden border-t border-slate-200/70"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewsJsonLd) }}
      />

      <div
        aria-hidden="true"
        className="absolute right-0 bottom-0 w-[460px] h-[460px] bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.03)_0%,transparent_70%)] rounded-full pointer-events-none"
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Шапка секции */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 lg:mb-10">
          <div className="text-left space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-wider">
              <MessageSquare aria-hidden="true" className="w-3.5 h-3.5 text-orange-500" />
              {REVIEWS_SECTION_DICT.badge}
            </div>

            <h2
              id="reviews-heading"
              className="text-2xl sm:text-4xl lg:text-[42px] font-black text-slate-950 tracking-tight leading-[1.1]"
            >
              {REVIEWS_SECTION_DICT.titleLead}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                {REVIEWS_SECTION_DICT.titleAccent}
              </span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
              {REVIEWS_SECTION_DICT.subtitle}
            </p>
          </div>

          {visibleReviews.length > 1 && (
            <div className="hidden sm:flex gap-2 shrink-0">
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
                aria-label={REVIEWS_SECTION_DICT.controls.prevAria}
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
                aria-label={REVIEWS_SECTION_DICT.controls.nextAria}
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          )}
        </div>

        <div
          ref={sliderRef}
          {...sliderHandlers}
          className="overflow-x-auto pb-2 hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 select-none touch-auto cursor-grab active:cursor-grabbing snap-x snap-mandatory scroll-pl-4 sm:scroll-pl-0"
        >
          <ul className="flex items-start gap-4 sm:gap-5 w-max">
            {visibleReviews.map((rev) => (
              <ReviewCard
                key={rev.id}
                review={rev}
                isExpanded={expandedReviewId === rev.id}
                onToggleExpand={handleToggleExpand}
                onOpenMedia={setActiveMedia}
              />
            ))}
          </ul>
        </div>
      </div>

      {activeMedia && (
        <ReviewMediaModal
          key={activeMedia.url}
          media={activeMedia}
          onClose={() => setActiveMedia(null)}
        />
      )}
    </section>
  );
}
