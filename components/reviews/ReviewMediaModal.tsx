"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { REVIEWS_SECTION_DICT } from "@/dictionaries/reviews";
import { lockScroll, unlockScroll } from "@/lib/scroll-lock";
import { triggerHaptic } from "@/lib/haptics";
import { isDirectVideoUrl } from "@/lib/utils";
import { ModalOverlay } from "@/components/ui/ModalOverlay";

export interface ReviewMediaPayload {
  type: "image" | "video";
  url: string;
  photos?: string[];
  alt: string;
  authorName: string;
}

interface ReviewMediaModalProps {
  media: ReviewMediaPayload | null;
  onClose: () => void;
}

export default function ReviewMediaModal({
  media,
  onClose,
}: ReviewMediaModalProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const isOpen = Boolean(media);

  const slides = useMemo(() => {
    if (!media) return [];
    const list: { type: "video" | "image"; url: string }[] = [];

    if (media.type === "video" && media.url) {
      list.push({ type: "video", url: media.url });
    }

    const photos =
      media.photos && media.photos.length > 0
        ? media.photos
        : media.type === "image" && media.url
        ? [media.url]
        : [];

    for (const p of photos) {
      if (p && !list.some((s) => s.url === p)) {
        list.push({ type: "image", url: p });
      }
    }

    return list;
  }, [media]);

  useEffect(() => {
    if (isOpen) {
      lockScroll("review-media-modal");
    } else {
      unlockScroll("review-media-modal");
    }
    return () => unlockScroll("review-media-modal");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (slides.length > 1 && e.key === "ArrowRight") {
        setSlideIdx((prev) => (prev + 1) % slides.length);
      }
      if (slides.length > 1 && e.key === "ArrowLeft") {
        setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, slides.length]);

  if (!media || slides.length === 0 || typeof document === "undefined") {
    return null;
  }

  const safeIdx = slideIdx < slides.length ? slideIdx : 0;
  const currentSlide = slides[safeIdx];
  const isDirectVideo =
    currentSlide.type === "video" && isDirectVideoUrl(currentSlide.url);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || slides.length <= 1) return;
    const touch = e.changedTouches[0];
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      triggerHaptic("light");
      setSlideIdx((prev) =>
        dx < 0 ? (prev + 1) % slides.length : (prev - 1 + slides.length) % slides.length
      );
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Медиа из отзыва ${media.authorName}`}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
    >
      <ModalOverlay
        onClick={() => {
          triggerHaptic("light");
          onClose();
        }}
      />
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative z-10 w-full max-w-3xl bg-slate-950 rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
          <div className="flex items-center gap-2.5 min-w-0 pr-4">
            <span className="text-sm font-bold truncate">
              {REVIEWS_SECTION_DICT.modal.titlePrefix} {media.authorName}
            </span>
            {slides.length > 1 && (
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-white/85 shrink-0">
                {currentSlide.type === "video" ? REVIEWS_SECTION_DICT.modal.videoPrefix : ""}
                {safeIdx + 1} / {slides.length}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              onClose();
            }}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={REVIEWS_SECTION_DICT.modal.closeAria}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative flex items-center justify-center bg-black min-h-[300px] max-h-[82vh]">
          {currentSlide.type === "image" ? (
            <div className="relative w-full h-[72vh]">
              <Image
                src={currentSlide.url}
                alt={
                  slides.length > 1
                    ? `${media.alt} (слайд ${safeIdx + 1} из ${slides.length})`
                    : media.alt
                }
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 80vw"
              />
            </div>
          ) : isDirectVideo ? (
            <video
              key={currentSlide.url}
              src={currentSlide.url}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[80vh] object-contain"
            />
          ) : (
            <iframe
              src={currentSlide.url}
              title={media.alt}
              allow="autoplay; fullscreen"
              className="w-full aspect-video"
            />
          )}

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer z-20"
                aria-label={REVIEWS_SECTION_DICT.modal.prevAria}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setSlideIdx((prev) => (prev + 1) % slides.length);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer z-20"
                aria-label={REVIEWS_SECTION_DICT.modal.nextAria}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
