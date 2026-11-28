"use client";

import { useEffect, useRef, useState } from "react";
import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import { triggerHaptic } from "@/lib/haptics";
import { DESIGN_CODE_SECTIONS_UI, DESIGN_CODE_TOC } from "@/dictionaries/design-code";

const HEADER_OFFSET_MOBILE = 64;
const HEADER_OFFSET_SM = 80;
const HEADER_OFFSET_DESKTOP = 117;

export default function DesignCodeStickyNav() {
  const [activeId, setActiveId] = useState<string>(DESIGN_CODE_TOC[0].id);
  const [isPinned, setIsPinned] = useState(false);
  const [navHeight, setNavHeight] = useState(46);
  const [desktopHeaderTop, setDesktopHeaderTop] = useState<number | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  // На десктопе (lg+) измеряем точную высоту 2-полосного хедера
  useEffect(() => {
    const updateSizes = () => {
      if (barRef.current) {
        setNavHeight(Math.round(barRef.current.getBoundingClientRect().height));
      }
      if (window.innerWidth < 1024) {
        setDesktopHeaderTop(null);
        return;
      }
      const headerEl = document.querySelector("header");
      if (headerEl) {
        setDesktopHeaderTop(Math.round(headerEl.getBoundingClientRect().height));
      }
    };

    updateSizes();
    window.addEventListener("resize", updateSizes, { passive: true });
    return () => window.removeEventListener("resize", updateSizes);
  }, []);

  // Отслеживание фиксации (fixed вместо sticky устраняет дёрганье на мобильных),
  // активной секции и прогресса чтения
  useEffect(() => {
    const sectionIds = DESIGN_CODE_TOC.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer =
      elements.length > 0
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

              if (visible.length > 0) {
                setActiveId(visible[0].target.id);
              }
            },
            {
              rootMargin: "-150px 0px -55% 0px",
              threshold: 0,
            }
          )
        : null;

    if (observer) {
      elements.forEach((el) => observer.observe(el));
    }

    let rafId = 0;
    const onScrollFrame = () => {
      rafId = 0;

      // 1. Проверяем точку прилипания по sentinel-элементу
      if (sentinelRef.current) {
        const headerBottom =
          window.innerWidth >= 1024
            ? desktopHeaderTop ?? HEADER_OFFSET_DESKTOP
            : window.innerWidth >= 640
              ? HEADER_OFFSET_SM
              : HEADER_OFFSET_MOBILE;
        const shouldPin = sentinelRef.current.getBoundingClientRect().top <= headerBottom;
        setIsPinned((prev) => (prev !== shouldPin ? shouldPin : prev));
      }

      // 2. Обновляем прогресс-бар напрямую через GPU без ре-рендеров
      if (progressBarRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(onScrollFrame);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    onScrollFrame();

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [desktopHeaderTop]);

  // Прокручиваем только горизонтальную ленту навигации к активной вкладке
  useEffect(() => {
    const navEl = navRef.current;
    const activeEl = itemRefs.current[activeId];
    if (!navEl || !activeEl) return;

    const targetLeft =
      activeEl.offsetLeft - navEl.clientWidth / 2 + activeEl.clientWidth / 2;

    navEl.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, [activeId]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    triggerHaptic("light");

    const target = document.getElementById(id);
    if (!target) return;

    const headerOffset =
      desktopHeaderTop ??
      (window.innerWidth >= 1024
        ? HEADER_OFFSET_DESKTOP
        : window.innerWidth >= 640
          ? HEADER_OFFSET_SM
          : HEADER_OFFSET_MOBILE);
    const offset = headerOffset + navHeight + 12;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: "smooth",
    });

    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <div
      ref={sentinelRef}
      style={isPinned ? { height: `${navHeight}px` } : undefined}
      className="relative z-30"
    >
      <div
        ref={barRef}
        style={isPinned && desktopHeaderTop !== null ? { top: `${desktopHeaderTop}px` } : undefined}
        className={cn(
          "w-full border-b border-slate-200/80 bg-white lg:bg-white/95 lg:backdrop-blur-md",
          isPinned
            ? "fixed left-0 right-0 top-16 sm:top-20 z-30 gpu-layer shadow-[0_4px_20px_rgba(15,23,42,0.06)]"
            : "relative"
        )}
      >
        <nav
          ref={navRef}
          aria-label="Оглавление памятки по дизайн-коду"
          className="container mx-auto px-4 py-2.5 flex items-center gap-2 overflow-x-auto hide-scrollbar overscroll-x-contain"
        >
          <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
            <Compass className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
            {DESIGN_CODE_SECTIONS_UI.summary.tocLabel}
          </span>

          {DESIGN_CODE_TOC.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors duration-200 whitespace-nowrap border",
                  isActive
                    ? "bg-slate-950 text-white border-slate-950 shadow-sm"
                    : "bg-slate-50/80 text-slate-600 border-slate-200/70 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Индикатор прогресса чтения на GPU (scaleX, без ре-рендеров React) */}
        <div className="h-0.5 w-full bg-slate-100 overflow-hidden" aria-hidden="true">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-orange-500 to-red-500 will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
}
