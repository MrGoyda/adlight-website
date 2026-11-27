"use client";

// Глобальный реестр активных блокировок скролла (защита от гонок при нескольких модалках)
const activeLocks = new Set<string>();

export function lockScroll(key: string) {
  if (typeof window === "undefined") return;

  const isFirstLock = activeLocks.size === 0;
  activeLocks.add(key);

  if (!isFirstLock) return;

  const scrollbarWidth =
    window.innerWidth - document.documentElement.clientWidth;

  document.documentElement.style.overflow = "hidden";
  document.documentElement.style.overscrollBehavior = "none";

  if (scrollbarWidth > 0) {
    document.body.style.paddingRight = `${scrollbarWidth}px`;
  }
}

export function unlockScroll(key: string) {
  if (typeof window === "undefined") return;

  activeLocks.delete(key);
  if (activeLocks.size > 0) return;

  document.documentElement.style.overflow = "";
  document.documentElement.style.overscrollBehavior = "";
  document.body.style.paddingRight = "";
}
