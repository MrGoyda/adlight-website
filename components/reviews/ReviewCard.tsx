"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play, Star, ZoomIn } from "lucide-react";
import { REVIEWS_SECTION_DICT } from "@/dictionaries/reviews";
import type { PublicReviewItem } from "@/lib/reviewsDb";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import ReviewSourceBadge from "@/components/reviews/ReviewSourceBadge";
import type { ReviewMediaPayload } from "@/components/reviews/ReviewMediaModal";

interface ReviewCardProps {
  review: PublicReviewItem;
  isExpanded: boolean;
  onToggleExpand: (reviewId: string) => void;
  onOpenMedia: (payload: ReviewMediaPayload) => void;
}

function formatReviewDate(dateIso: string): string {
  const parsed = new Date(dateIso);
  if (Number.isNaN(parsed.getTime())) return dateIso;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function getCleanRole(role: string): string {
  return role.split("•")[0]?.trim() || role;
}

const EXPAND_THRESHOLD = 150;

const ReviewCard = React.memo(function ReviewCard({
  review,
  isExpanded,
  onToggleExpand,
  onOpenMedia,
}: ReviewCardProps) {
  const isLongText = review.text.length > EXPAND_THRESHOLD;
  const hasVideo = Boolean(review.videoUrl);
  const previewPhoto = review.photos[0];
  const mediaAlt = `Реальный отзыв клиента ${review.name} (${review.source}) о работе ADLight в Астане${
    review.caseTitle ? `: ${review.caseTitle}` : ""
  }`;

  return (
    <li
      data-review-card-id={review.id}
      className="flex-none w-[82vw] max-w-[360px] sm:w-[380px] snap-center sm:snap-start"
    >
      <article
        className={cn(
          "bg-slate-50/60 hover:bg-white p-6 rounded-3xl border transition-all duration-300 select-none flex flex-col justify-between",
          isExpanded
            ? "bg-white border-orange-300/80 shadow-lg ring-1 ring-orange-500/15"
            : "border-slate-200/70 hover:border-slate-300 shadow-xs hover:shadow-md"
        )}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div
              role="img"
              aria-label={`Оценка ${review.rating} из 5`}
              className="flex gap-1 text-amber-400"
            >
              {Array.from({ length: review.rating }).map((_, idx) => (
                <Star key={idx} aria-hidden="true" className="w-4 h-4 fill-current" />
              ))}
            </div>

            <ReviewSourceBadge source={review.source} sourceUrl={review.sourceUrl} />
          </div>

          {(previewPhoto || hasVideo) && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                onOpenMedia({
                  type: hasVideo ? "video" : "image",
                  url: hasVideo ? review.videoUrl! : previewPhoto,
                  photos: review.photos,
                  alt: mediaAlt,
                  authorName: review.name,
                });
              }}
              className="group/media relative block aspect-[16/10] w-full rounded-2xl overflow-hidden mb-4 border border-slate-200/80 bg-slate-900 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              aria-label={
                hasVideo
                  ? `Смотреть видео из отзыва ${review.name}`
                  : `Открыть фото из отзыва ${review.name}`
              }
            >
              {previewPhoto ? (
                <Image
                  src={previewPhoto}
                  alt={mediaAlt}
                  fill
                  draggable={false}
                  loading="lazy"
                  sizes="(max-width: 640px) 80vw, 340px"
                  className="object-cover transition-transform duration-500 lg:group-hover/media:scale-105"
                />
              ) : (
                <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white/75 text-xs font-bold">
                  {REVIEWS_SECTION_DICT.card.videoPlaceholder}
                </div>
              )}

              {(review.photos.length > 1 || (hasVideo && review.photos.length > 0)) && (
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/65 text-white text-[10px] font-bold"
                >
                  {hasVideo
                    ? `${REVIEWS_SECTION_DICT.card.videoLabel} + ${review.photos.length} ${REVIEWS_SECTION_DICT.card.photosSuffix}`
                    : `${review.photos.length} ${REVIEWS_SECTION_DICT.card.photosSuffix}`}
                </span>
              )}

              {/* Аккуратный индикатор в углу с мягкой пульсацией */}
              <span
                aria-hidden="true"
                className="absolute bottom-2.5 right-2.5 flex items-center justify-center"
              >
                <span className="absolute inline-flex h-8 w-8 rounded-full bg-white/70 motion-safe:animate-pulse" />
                <span className="relative w-8 h-8 rounded-full bg-white/95 text-slate-900 shadow-md border border-slate-200/60 flex items-center justify-center transition-transform duration-200 group-hover/media:scale-110">
                  {hasVideo ? (
                    <Play className="w-3.5 h-3.5 text-orange-600 fill-current ml-0.5" />
                  ) : (
                    <ZoomIn className="w-3.5 h-3.5 text-slate-800" />
                  )}
                </span>
              </span>
            </button>
          )}

          <div className="mb-5">
            <div
              style={{
                maxHeight: !isExpanded && isLongText ? "92px" : "1200px",
                minHeight: "92px",
                transition: "max-height 320ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="relative overflow-hidden"
            >
              <blockquote className="text-slate-700 text-sm leading-relaxed font-medium italic">
                «{review.text}»
              </blockquote>

              {isLongText && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-slate-50/95 via-slate-50/60 to-transparent group-hover:from-white transition-opacity duration-200",
                    isExpanded ? "opacity-0" : "opacity-100"
                  )}
                />
              )}
            </div>

            <div className="mt-2 min-h-[24px] flex items-center">
              {isLongText && (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => {
                    triggerHaptic("light");
                    onToggleExpand(review.id);
                  }}
                  className="py-1 px-0.5 -ml-0.5 text-xs font-extrabold text-orange-600 hover:text-orange-700 transition-colors cursor-pointer touch-manipulation focus:outline-none focus-visible:underline"
                >
                  {isExpanded
                    ? REVIEWS_SECTION_DICT.card.collapse
                    : REVIEWS_SECTION_DICT.card.expand}
                </button>
              )}
            </div>
          </div>
        </div>

        <footer className="space-y-3 border-t border-slate-100 pt-4 mt-auto">
          {review.caseSlug && review.caseTitle && (
            <Link
              href={`/portfolio/${review.caseSlug}`}
              draggable={false}
              onClick={() => triggerHaptic("light")}
              className="group/case inline-flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl bg-orange-50/80 hover:bg-orange-100 border border-orange-200/70 text-orange-700 text-xs font-extrabold transition-colors"
            >
              <span className="truncate">
                {REVIEWS_SECTION_DICT.card.casePrefix} {review.caseTitle}
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="w-3.5 h-3.5 shrink-0 ml-2 transition-transform duration-200 group-hover/case:translate-x-0.5 group-hover/case:-translate-y-0.5"
              />
            </Link>
          )}

          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div
                aria-hidden="true"
                className="w-9 h-9 bg-white border border-slate-200 text-slate-700 rounded-full flex items-center justify-center font-extrabold text-sm shrink-0"
              >
                {review.name[0]}
              </div>
              <div className="text-left leading-tight min-w-0">
                <cite className="not-italic text-slate-950 font-extrabold text-sm block truncate">
                  {review.name}
                </cite>
                <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mt-0.5 block truncate">
                  {getCleanRole(review.role)}
                </span>
              </div>
            </div>

            <time
              dateTime={review.dateIso}
              className="text-[11px] text-slate-500 font-semibold whitespace-nowrap shrink-0 self-start mt-0.5"
            >
              {formatReviewDate(review.dateIso)}
            </time>
          </div>
        </footer>
      </article>
    </li>
  );
});

export default ReviewCard;
