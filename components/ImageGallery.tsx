"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { lockScroll, unlockScroll } from "@/lib/scroll-lock";
import { triggerHaptic } from "@/lib/haptics";
import Button from "@/components/ui/Button";
import { ModalOverlay } from "@/components/ui/ModalOverlay";

interface ImageGalleryProps {
  images?: string[];
  projectTitle?: string;
}

export default function ImageGallery({
  images = [],
  projectTitle,
}: ImageGalleryProps) {
  const safeImages = Array.isArray(images) ? images : [];
  const galleryTopRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  const INITIAL_COUNT = 10;
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);

  const visibleImages = safeImages.slice(0, visibleCount);
  const hasMore = visibleCount < safeImages.length;
  const canCollapse = visibleCount > INITIAL_COUNT;

  const showMore = () => {
    triggerHaptic("light");
    setVisibleCount((prev) => prev + 10);
  };

  const showLess = () => {
    triggerHaptic("light");
    galleryTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    setVisibleCount(INITIAL_COUNT);
  };

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      lockScroll("image-gallery");
    } else {
      unlockScroll("image-gallery");
    }
    return () => {
      unlockScroll("image-gallery");
    };
  }, [isOpen]);

  const openLightbox = (index: number) => {
    triggerHaptic("light");
    setCurrentIndex(index);
    setIsOpen(true);
  };

  const closeLightbox = () => {
    triggerHaptic("light");
    setIsOpen(false);
  };

  const showNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    triggerHaptic("light");
    setCurrentIndex((prev) => (prev + 1) % safeImages.length);
  };

  const showPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    triggerHaptic("light");
    setCurrentIndex(
      (prev) => (prev - 1 + safeImages.length) % safeImages.length
    );
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((prev) => (prev + 1) % safeImages.length);
      } else if (e.key === "ArrowLeft") {
        setCurrentIndex(
          (prev) => (prev - 1 + safeImages.length) % safeImages.length
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, safeImages.length]);

  if (safeImages.length === 0) {
    return null;
  }

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        projectTitle ? `Фотоотчёт: ${projectTitle}` : "Просмотр фотографии"
      }
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <ModalOverlay onClick={closeLightbox} />

      <button
        type="button"
        onClick={closeLightbox}
        aria-label="Закрыть просмотр"
        className="absolute top-6 right-6 z-20 p-2.5 text-white/80 hover:text-white bg-slate-900/70 hover:bg-slate-900 transition rounded-full cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>

      <div
        className="relative z-10 max-w-7xl w-full h-full flex items-center justify-center p-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeImages[currentIndex]}
          alt={
            projectTitle
              ? `${projectTitle} — фото ${currentIndex + 1} из ${safeImages.length}`
              : `Фото ${currentIndex + 1} из ${safeImages.length}`
          }
          className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl animate-in zoom-in-95 duration-200"
        />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-xs font-bold bg-slate-900/80 px-3.5 py-1 rounded-full">
          {currentIndex + 1} / {safeImages.length}
        </div>
      </div>

      {safeImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={showPrev}
            aria-label="Предыдущее фото"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3.5 rounded-full bg-slate-900/65 hover:bg-slate-900 text-white transition group cursor-pointer"
          >
            <ChevronLeft className="w-7 h-7 group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <button
            type="button"
            onClick={showNext}
            aria-label="Следующее фото"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3.5 rounded-full bg-slate-900/65 hover:bg-slate-900 text-white transition group cursor-pointer"
          >
            <ChevronRight className="w-7 h-7 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </>
      )}
    </div>
  );

  return (
    <>
      <div ref={galleryTopRef} className="scroll-mt-32">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {visibleImages.map((img, i) => {
            const altText = projectTitle
              ? `${projectTitle} — фотоотчет с производства ADLight ${i + 1}`
              : `Фото ${i + 1}`;
            return (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => openLightbox(i)}
                aria-label={`Открыть: ${altText}`}
                className="aspect-square relative group cursor-pointer overflow-hidden rounded-xl bg-slate-100 border border-slate-200/80 hover:border-orange-500/40 transition-all duration-300 text-left"
              >
                <Image
                  src={img}
                  alt={altText}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/25 transition flex items-center justify-center opacity-0 group-hover:opacity-100"
                >
                  <div className="w-10 h-10 bg-slate-900/75 rounded-full flex items-center justify-center text-white border border-white/25 transform scale-75 group-hover:scale-100 transition">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {(hasMore || canCollapse) && (
        <div className="mt-10 flex flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-4">
            {hasMore && (
              <Button
                onClick={showMore}
                variant="lightOutline"
                rightIcon={
                  <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                }
              >
                Показать еще
              </Button>
            )}

            {canCollapse && (
              <Button
                onClick={showLess}
                variant="lightGlass"
                rightIcon={
                  <ChevronUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                }
              >
                Свернуть
              </Button>
            )}
          </div>

          <p className="text-slate-500 text-xs font-semibold">
            Показано {Math.min(visibleCount, safeImages.length)} из{" "}
            {safeImages.length}
          </p>
        </div>
      )}

      {mounted && isOpen && createPortal(modalContent, document.body)}
    </>
  );
}
