import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function enrichLeadWithAnalytics(baseData: Record<string, unknown>) {
  if (typeof window === "undefined") return baseData;

  return {
    ...baseData,
    utmSource: sessionStorage.getItem("utm_source") || null,
    utmMedium: sessionStorage.getItem("utm_medium") || null,
    utmCampaign: sessionStorage.getItem("utm_campaign") || null,
    utmContent: sessionStorage.getItem("utm_content") || null,
    utmTerm: sessionStorage.getItem("utm_term") || null,
    yandexClientId: sessionStorage.getItem("yandexClientId") || null,
    googleClientId: sessionStorage.getItem("googleClientId") || null,
    fbBrowserId: sessionStorage.getItem("fbBrowserId") || null,
  };
}

/**
 * Определяет, является ли URL прямым видеофайлом (MP4/MOV/WebM или медиа из Cloudflare R2).
 */
export function isDirectVideoUrl(url?: string | null): boolean {
  if (!url) return false;
  return (
    /\.(mp4|mov|webm|m4v)(\?.*)?$/i.test(url) ||
    url.includes("media.adlight.kz") ||
    url.includes(".r2.dev")
  );
}