import { SITE_URL } from "@/config/site";
import { CATEGORIES, PORTFOLIO_TAGS, PROJECTS } from "@/lib/projectsData";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";

/**
 * Единый статический fallback портфолио (используется при пустой/недоступной БД).
 */
export function mapStaticPortfolioFallback(): PublicPortfolioProject[] {
  return PROJECTS.map((p, idx) => ({
    ...p,
    isFeatured: idx < 8,
    showPrice: false,
  }));
}

/**
 * Единое форматирование цены проекта для карточек, модалок и SEO.
 */
export function formatPortfolioPrice(
  project: Pick<
    PublicPortfolioProject,
    "showPrice" | "priceLabel" | "priceExact" | "priceFrom"
  >
): string | null {
  if (!project.showPrice) return null;
  if (project.priceLabel) return project.priceLabel;
  if (project.priceExact) {
    return `${project.priceExact.toLocaleString("ru-RU")} ₸`;
  }
  if (project.priceFrom) {
    return `от ${project.priceFrom.toLocaleString("ru-RU")} ₸`;
  }
  return null;
}

/**
 * Возвращает человекочитаемое название категории портфолио.
 */
export function getPortfolioCategoryLabel(
  catId?: string,
  fallback = "Вывеска"
): string {
  if (!catId) return fallback;
  const cat = CATEGORIES.find((c) => c.id === catId);
  if (cat) return cat.label;
  const tag = PORTFOLIO_TAGS.find((t) => t.id === catId);
  return tag ? tag.label : fallback;
}

/**
 * Преобразует относительный путь изображения в абсолютный URL сайта.
 */
export function toAbsoluteMediaUrl(pathOrUrl: string): string {
  return pathOrUrl.startsWith("http")
    ? pathOrUrl
    : `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/**
 * Сокращает адрес объекта до компактного ориентира для карточки (например, "БЦ Москва").
 */
export function getPortfolioShortLocation(location?: string): string | null {
  if (!location) return null;
  const parts = location.split(",");
  return (parts[1]?.trim() || location).trim();
}
