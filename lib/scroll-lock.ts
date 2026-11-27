"use client";

// Глобальный реестр активных блокировок скролла (защита от гонок при нескольких модалках)
const activeLocks = new Set<string>();
let savedScrollY = 0;

export function lockScroll(key: string) {
  if (typeof window === "undefined") return;

  const isFirstLock = activeLocks.size === 0;
  activeLocks.add(key);

  if (!isFirstLock) return;

  savedScrollY = window.scrollY || window.pageYOffset || 0;
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

  document.documentElement.style.overflow = "hidden";
  document.documentElement.style.overscrollBehavior = "none";

  document.body.style.overflow = "hidden";
  document.body.style.overscrollBehavior = "none";
  document.body.style.position = "fixed";
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.left = "0";
  document.body.style.right = "0";
  document.body.style.width = "100%";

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

  document.body.style.overflow = "";
  document.body.style.overscrollBehavior = "";
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.left = "";
  document.body.style.right = "";
  document.body.style.width = "";
  document.body.style.paddingRight = "";

  window.scrollTo({ top: savedScrollY, behavior: "instant" as ScrollBehavior });
}
