"use client";

import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Instagram,
  ArrowUpRight,
  PhoneCall,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PORTFOLIO_HIGHLIGHTS_DICT } from "@/dictionaries/portfolio-stories";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { formatPortfolioPrice, getPortfolioCategoryLabel } from "@/lib/portfolioUtils";
import { lockScroll, unlockScroll } from "@/lib/scroll-lock";
import { triggerHaptic } from "@/lib/haptics";
import { isDirectVideoUrl } from "@/lib/utils";
import { useModalStore } from "@/lib/store/useModalStore";
import { ModalOverlay } from "@/components/ui/ModalOverlay";

interface PortfolioStoryModalProps {
  projects: PublicPortfolioProject[];
  activeProjectIndex: number | null;
  collectionTitle?: string;
  onClose: () => void;
  onSelectProject: (index: number) => void;
  onNextCollection?: () => void;
  onPrevCollection?: () => void;
}

export default function PortfolioStoryModal({
  projects,
  activeProjectIndex,
  collectionTitle,
  onClose,
  onSelectProject,
  onNextCollection,
  onPrevCollection,
}: PortfolioStoryModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [dragY, setDragY] = useState(0);
  const [isDraggingY, setIsDraggingY] = useState(false);
  const [isClosingAnim, setIsClosingAnim] = useState(false);
  const { openConsultation } = useModalStore();

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const storyCardRef = useRef<HTMLDivElement | null>(null);

  const isOpen = activeProjectIndex !== null && projects[activeProjectIndex] !== undefined;
  const project = isOpen && activeProjectIndex !== null ? projects[activeProjectIndex] : null;

  const slides = useMemo(() => {
    if (!project) return [];
    const list: { type: "image" | "video"; url: string }[] = [];
    const isDirectVideo = isDirectVideoUrl(project.videoUrl);

    if (isDirectVideo && project.videoUrl) {
      list.push({ type: "video", url: project.videoUrl });
    }

    const images = project.gallery?.length ? project.gallery : [project.image];
    images.forEach((img) => {
      if (img && !list.some((s) => s.url === img)) {
        list.push({ type: "image", url: img });
      }
    });

    return list;
  }, [project]);

  useEffect(() => {
    setSlideIndex(0);
    setDragY(0);
    setIsClosingAnim(false);
  }, [activeProjectIndex, collectionTitle]);

  useEffect(() => {
    if (isOpen) {
      lockScroll("portfolio-story-modal");
    } else {
      unlockScroll("portfolio-story-modal");
    }
    return () => unlockScroll("portfolio-story-modal");
  }, [isOpen]);

  const smoothClose = useCallback(() => {
    if (isClosingAnim) return;
    setIsClosingAnim(true);
    setDragY(typeof window !== "undefined" ? window.innerHeight * 0.75 : 600);
    setTimeout(() => {
      setIsClosingAnim(false);
      setDragY(0);
      onClose();
    }, 220);
  }, [isClosingAnim, onClose]);

  const handleNextSlide = useCallback(() => {
    if (!project || activeProjectIndex === null) return;
    triggerHaptic("light");
    if (slideIndex < slides.length - 1) {
      setSlideIndex((prev) => prev + 1);
    } else if (activeProjectIndex < projects.length - 1) {
      onSelectProject(activeProjectIndex + 1);
    } else if (onNextCollection) {
      onNextCollection();
    } else {
      smoothClose();
    }
  }, [
    project,
    activeProjectIndex,
    slideIndex,
    slides.length,
    projects.length,
    onSelectProject,
    onNextCollection,
    smoothClose,
  ]);

  const handlePrevSlide = useCallback(() => {
    if (!project || activeProjectIndex === null) return;
    triggerHaptic("light");
    if (slideIndex > 0) {
      setSlideIndex((prev) => prev - 1);
    } else if (activeProjectIndex > 0) {
      onSelectProject(activeProjectIndex - 1);
    } else if (onPrevCollection) {
      onPrevCollection();
    }
  }, [project, activeProjectIndex, slideIndex, onSelectProject, onPrevCollection]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") smoothClose();
      if (e.key === "ArrowRight") handleNextSlide();
      if (e.key === "ArrowLeft") handlePrevSlide();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, smoothClose, handleNextSlide, handlePrevSlide]);

  // Блокируем нативный pull-to-refresh браузера пока открыта модалка
  useEffect(() => {
    if (!isOpen) return;
    const el = storyCardRef.current;
    if (!el) return;
    const preventPullToRefresh = (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
    };
    el.addEventListener("touchmove", preventPullToRefresh, { passive: false });
    return () => {
      el.removeEventListener("touchmove", preventPullToRefresh);
    };
  }, [isOpen]);

  if (!isOpen || !project || typeof document === "undefined") return null;

  const currentSlide = slides[slideIndex] || { type: "image", url: project.image };
  const mainCategoryLabel = getPortfolioCategoryLabel(project.categories[0], "Проект");
  const headerBadgeText = collectionTitle
    ? `${collectionTitle} • ${activeProjectIndex + 1}/${projects.length}`
    : mainCategoryLabel;

  const priceText = formatPortfolioPrice(project);

  const metaParts = [project.completionTime, priceText].filter(Boolean);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isClosingAnim) return;
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
    setIsDraggingY(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || isClosingAnim) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;

    if (dy > 6 && Math.abs(dy) > Math.abs(dx) * 1.1) {
      setIsDraggingY(true);
      setDragY((dy - 6) * 0.85);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || isClosingAnim) return;
    const touch = e.changedTouches[0];
    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (!touch) {
      setDragY(0);
      setIsDraggingY(false);
      return;
    }

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;
    const velocityY = dy / Math.max(elapsed, 1);

    // 1. Плавное закрытие свайпом вниз (по дистанции или быстрому рывку вниз)
    if (isDraggingY) {
      setIsDraggingY(false);
      if (dragY > 85 || (dy > 45 && velocityY > 0.45)) {
        triggerHaptic("light");
        smoothClose();
        return;
      }
      setDragY(0);
      return;
    }

    setDragY(0);
    setIsDraggingY(false);

    // 2. Горизонтальный свайп (перелистывание слайдов / кружков)
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        handleNextSlide();
      } else {
        handlePrevSlide();
      }
      return;
    }

    // 3. Короткий тап по левой (35%) или правой (65%) части слайда (работает и для фото, и для видео)
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const relX = (touch.clientX - rect.left) / rect.width;
      if (relX < 0.35) {
        handlePrevSlide();
      } else {
        handleNextSlide();
      }
    }
  };

  const dragScale = dragY > 0 ? Math.max(0.84, 1 - dragY / 1400) : 1;
  const backdropOpacity = dragY > 0 ? Math.max(0, 1 - dragY / 420) : 1;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-0 sm:p-4 touch-none overscroll-none">
      {/* Backdrop */}
      <ModalOverlay
        opacity={backdropOpacity}
        onClick={smoothClose}
        style={{ transition: isDraggingY ? "none" : undefined }}
      />

      {/* Desktop Prev */}
      {(activeProjectIndex > 0 || onPrevCollection) && (
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            if (activeProjectIndex > 0) {
              onSelectProject(activeProjectIndex - 1);
            } else if (onPrevCollection) {
              onPrevCollection();
            }
          }}
          className="hidden md:flex absolute left-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center transition cursor-pointer"
          aria-label="Предыдущий проект"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      {/* Story Card Container */}
      <div
        ref={storyCardRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translate3d(0, ${dragY}px, 0) scale(${dragScale})`,
          transition: isDraggingY
            ? "none"
            : "transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative z-10 w-full h-full sm:h-[88vh] sm:max-w-[440px] bg-slate-950 sm:rounded-[32px] overflow-hidden shadow-2xl sm:border sm:border-white/15 flex flex-col justify-between touch-none overscroll-none select-none"
      >
        {/* Progress Bars */}
        <div className="absolute top-3 left-3.5 right-3.5 z-30 flex gap-1.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSlideIndex(idx);
              }}
              className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
              aria-label={`Слайд ${idx + 1}`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  idx <= slideIndex ? "w-full bg-white" : "w-0 bg-transparent"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Top Header: заголовок кружочка + название проекта */}
        <div className="relative z-30 pt-7 px-4 pb-6 flex items-center justify-between bg-gradient-to-b from-black/75 via-black/30 to-transparent">
          <div className="min-w-0 pr-3">
            <span className="text-[10px] font-black uppercase tracking-wider text-orange-400 block">
              {headerBadgeText}
            </span>
            <h3 className="text-white font-black text-base sm:text-lg truncate leading-tight">
              {project.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentSlide.type === "video" && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic("light");
                  setIsMuted((prev) => !prev);
                }}
                className="w-8 h-8 rounded-full bg-black/35 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition"
                aria-label={isMuted ? "Включить звук" : "Выключить звук"}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            )}
            {onNextCollection && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic("light");
                  onNextCollection();
                }}
                className="px-2.5 h-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/15 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition"
                title="Следующий раздел"
              >
                {PORTFOLIO_HIGHLIGHTS_DICT.modal.nextCollectionLabel} <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                smoothClose();
              }}
              className="w-9 h-9 rounded-full bg-black/35 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition"
              aria-label="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Media Stage: чистый глубокий тёмный фон без шума + object-contain */}
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-slate-950 via-[#070b14] to-black overflow-hidden">
          {currentSlide.type === "video" ? (
            <video
              key={currentSlide.url}
              src={currentSlide.url}
              autoPlay
              muted={isMuted}
              loop
              playsInline
              className="w-full h-full object-contain"
            />
          ) : (
            <Image
              key={currentSlide.url}
              src={currentSlide.url}
              alt={project.seoAlt || project.title}
              fill
              sizes="(max-width: 640px) 100vw, 440px"
              className="object-contain"
              priority
            />
          )}

          {/* Десктопный клик по левой/правой половине (и для фото, и для видео) */}
          <div className="hidden sm:grid absolute inset-0 z-20 grid-cols-2">
            <button
              type="button"
              onClick={handlePrevSlide}
              className="w-full h-full cursor-pointer focus:outline-none"
              aria-label="Предыдущий слайд"
            />
            <button
              type="button"
              onClick={handleNextSlide}
              className="w-full h-full cursor-pointer focus:outline-none"
              aria-label="Следующий слайд"
            />
          </div>
        </div>

        {/* Minimal Bottom Action Bar */}
        <div className="relative z-30 mt-auto px-4 pb-5 pt-14 bg-gradient-to-t from-black/85 via-black/40 to-transparent space-y-3">
          {metaParts.length > 0 && (
            <div className="text-xs font-bold text-white/85 flex items-center gap-2">
              {metaParts.join("  •  ")}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic("medium");
                smoothClose();
                setTimeout(() => {
                  openConsultation({
                    source: `Stories: ${project.title}`,
                    title: PORTFOLIO_HIGHLIGHTS_DICT.modal.consultationTitle,
                    subtitle: `${PORTFOLIO_HIGHLIGHTS_DICT.modal.consultationSubtitlePrefix} «${project.title}».`,
                    buttonText: PORTFOLIO_HIGHLIGHTS_DICT.modal.consultationButtonText,
                  });
                }, 200);
              }}
              className="flex-1 h-11 px-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 cursor-pointer transition"
            >
              <PhoneCall className="w-4 h-4 shrink-0" /> {PORTFOLIO_HIGHLIGHTS_DICT.modal.consultationCta}
            </button>

            <Link
              href={`/portfolio/${project.slug}`}
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic("light");
              }}
              className="h-11 px-4 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white text-xs font-bold inline-flex items-center justify-center gap-1 transition"
            >
              {PORTFOLIO_HIGHLIGHTS_DICT.modal.caseLinkLabel} <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            {project.instagramUrl && (
              <a
                href={project.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-pink-600 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-md transition"
                aria-label="Смотреть в Instagram"
                title="Смотреть в Instagram"
              >
                <Instagram className="w-4.5 h-4.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Next */}
      {(activeProjectIndex < projects.length - 1 || onNextCollection) && (
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            if (activeProjectIndex < projects.length - 1) {
              onSelectProject(activeProjectIndex + 1);
            } else if (onNextCollection) {
              onNextCollection();
            }
          }}
          className="hidden md:flex absolute right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center transition cursor-pointer"
          aria-label="Следующий проект"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>,
    document.body
  );
}
