"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import type React from "react";

interface UseHorizontalSliderOptions {
  /** Зависимости, при изменении которых нужно пересчитать границы скролла */
  recalcKey?: string | number;
  /** Шаг прокрутки по умолчанию, если ширина элемента не определена */
  fallbackStep?: number;
  /** Отступ между карточками для расчёта шага (по умолчанию 16px) */
  itemGap?: number;
}

/**
 * Переиспользуемый хук для горизонтальных лент и слайдеров:
 * - Drag-to-scroll мышкой на десктопе (через PointerEvents, без конфликта со свайпами на тач-устройствах)
 * - Блокировка случайного клика по <Link> после перетаскивания
 * - Отслеживание границ скролла (canScrollLeft / canScrollRight) через rAF + ResizeObserver
 */
export function useHorizontalSlider({
  recalcKey,
  fallbackStep = 346,
  itemGap = 16,
}: UseHorizontalSliderOptions = {}) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    didDrag: false,
  });

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    updateScrollButtons();

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollButtons);
    };

    const resizeObserver = new ResizeObserver(updateScrollButtons);
    resizeObserver.observe(el);
    el.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      el.removeEventListener("scroll", onScroll);
    };
  }, [updateScrollButtons, recalcKey]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !sliderRef.current) return;
    const el = sliderRef.current;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      didDrag: false,
    };
    el.style.cursor = "grabbing";
    el.style.scrollBehavior = "auto";
    el.style.scrollSnapType = "none";

    const handleWindowMove = (moveEvent: PointerEvent) => {
      if (!dragStateRef.current.isDown || !sliderRef.current) return;
      const deltaX = moveEvent.clientX - dragStateRef.current.startX;
      if (Math.abs(deltaX) > 6) {
        dragStateRef.current.didDrag = true;
      }
      sliderRef.current.scrollLeft = dragStateRef.current.scrollLeft - deltaX * 1.25;
    };

    const handleWindowUp = () => {
      dragStateRef.current.isDown = false;
      if (sliderRef.current) {
        sliderRef.current.style.cursor = "";
        sliderRef.current.style.scrollBehavior = "";
        sliderRef.current.style.scrollSnapType = "";
      }
      window.removeEventListener("pointermove", handleWindowMove);
      window.removeEventListener("pointerup", handleWindowUp);
      window.removeEventListener("pointercancel", handleWindowUp);
    };

    window.addEventListener("pointermove", handleWindowMove);
    window.addEventListener("pointerup", handleWindowUp);
    window.addEventListener("pointercancel", handleWindowUp);
  }, []);

  const handleClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.didDrag) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.didDrag = false;
    }
  }, []);

  const scrollByStep = useCallback(
    (direction: "left" | "right") => {
      const el = sliderRef.current;
      if (!el) return;
      const firstCard = el.querySelector("li");
      const step = firstCard
        ? firstCard.getBoundingClientRect().width + itemGap
        : fallbackStep;
      el.scrollBy({
        left: direction === "right" ? step : -step,
        behavior: "smooth",
      });
    },
    [fallbackStep, itemGap]
  );

  const resetScroll = useCallback(() => {
    if (sliderRef.current) {
      sliderRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, []);

  return {
    sliderRef,
    canScrollLeft,
    canScrollRight,
    scrollByStep,
    resetScroll,
    sliderHandlers: {
      onPointerDown: handlePointerDown,
      onClickCapture: handleClickCapture,
    },
  };
}
