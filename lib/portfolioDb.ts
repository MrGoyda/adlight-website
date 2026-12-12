import { cache } from "react";
import { unstable_cache } from "next/cache";
import { PortfolioStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PROJECTS, Project, ProjectCategory } from "@/lib/projectsData";
import {
  getPrimaryCategoryId,
  mapStaticPortfolioFallback,
} from "@/lib/portfolioUtils";

export interface CaseReviewDto {
  id: string;
  authorName: string;
  authorRole?: string | null;
  rating: number;
  text: string;
  publishedAt: string;
  source: string;
  sourceUrl?: string | null;
}

export interface PublicPortfolioProject extends Project {
  isFeatured: boolean;
  priceFrom?: number | null;
  priceExact?: number | null;
  priceLabel?: string | null;
  showPrice: boolean;
  instagramUrl?: string | null;
  instagramCtaText?: string | null;
  reviews?: CaseReviewDto[];
}

function mapDbRecordToPublicProject(record: {
  id: string;
  title: string;
  slug: string;
  date: Date;
  coverImage: string;
  seoAlt: string | null;
  categories: string[];
  description: string;
  location: string | null;
  completionTime: string | null;
  challenge: string | null;
  process: string | null;
  solution: string | null;
  techSpecs: unknown;
  videoUrl: string | null;
  gallery: string[];
  relatedServiceSlug: string | null;
  isFeatured: boolean;
  priceFrom: number | null;
  priceExact: number | null;
  priceLabel: string | null;
  showPrice: boolean;
  instagramUrl: string | null;
  instagramCtaText: string | null;
}): PublicPortfolioProject {
  const isoDate = record.date.toISOString().slice(0, 10);
  const rawSpecs = (record.techSpecs || {}) as Partial<Project["techSpecs"]>;

  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    date: isoDate,
    year: String(record.date.getFullYear()),
    image: record.coverImage,
    seoAlt: record.seoAlt || `${record.title} — наружная реклама ADLight Астана`,
    categories: (record.categories as ProjectCategory[]) || ["letters"],
    description: record.description,
    location: record.location || undefined,
    completionTime: record.completionTime || undefined,
    challenge: record.challenge || "",
    process: record.process || undefined,
    solution: record.solution || "",
    techSpecs: {
      face: rawSpecs.face || "Акрил светорассеивающий",
      body: rawSpecs.body || "ПВХ / Алюмокомпозит",
      light: rawSpecs.light || "Светодиодные модули IP67",
      mount: rawSpecs.mount || "Скрытый металлокаркас",
      warranty: rawSpecs.warranty || "24 месяца",
    },
    videoUrl: record.videoUrl || undefined,
    gallery: record.gallery?.length ? record.gallery : [record.coverImage],
    relatedServiceSlug: record.relatedServiceSlug || undefined,
    isFeatured: record.isFeatured,
    priceFrom: record.priceFrom,
    priceExact: record.priceExact,
    priceLabel: record.priceLabel,
    showPrice: record.showPrice,
    instagramUrl: record.instagramUrl,
    instagramCtaText: record.instagramCtaText,
  };
}

function mapStaticFallback(): PublicPortfolioProject[] {
  return mapStaticPortfolioFallback();
}

export const getPublishedPortfolioItems = unstable_cache(
  async (): Promise<PublicPortfolioProject[]> => {
    try {
      const records = await prisma.portfolioItem.findMany({
        where: { status: PortfolioStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
      });

      if (!records.length) {
        return mapStaticFallback();
      }

      return records.map(mapDbRecordToPublicProject);
    } catch (error) {
      console.error("[getPublishedPortfolioItems] Fallback to static:", error);
      return mapStaticFallback();
    }
  },
  ["published-portfolio-items"],
  { revalidate: 300, tags: ["portfolio"] }
);

export async function getFeaturedPortfolioItems(limit = 10): Promise<PublicPortfolioProject[]> {
  try {
    const records = await prisma.portfolioItem.findMany({
      where: {
        status: PortfolioStatus.PUBLISHED,
      },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { date: "desc" }],
      take: limit,
    });

    if (!records.length) {
      return mapStaticFallback().slice(0, limit);
    }

    return records.map(mapDbRecordToPublicProject);
  } catch (error) {
    console.error("[getFeaturedPortfolioItems] Fallback to static:", error);
    return mapStaticFallback().slice(0, limit);
  }
}

export const getPublishedPortfolioBySlug = cache(
  async (slug: string): Promise<PublicPortfolioProject | null> => {
    try {
      const record = await prisma.portfolioItem.findFirst({
        where: {
          slug,
          status: PortfolioStatus.PUBLISHED,
        },
        include: {
          reviews: {
            where: { isPublished: true },
            orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
            take: 3,
          },
        },
      });

      if (record) {
        return {
          ...mapDbRecordToPublicProject(record),
          reviews: record.reviews.map((r) => ({
            id: r.id,
            authorName: r.authorName,
            authorRole: r.authorRole,
            rating: r.rating,
            text: r.text,
            publishedAt: r.publishedAt.toISOString().slice(0, 10),
            source: r.source,
            sourceUrl: r.sourceUrl,
          })),
        };
      }

      const staticMatch = PROJECTS.find((p) => p.slug === slug);
      return staticMatch
        ? { ...staticMatch, isFeatured: false, showPrice: false }
        : null;
    } catch (error) {
      console.error("[getPublishedPortfolioBySlug] Fallback to static:", error);
      const staticMatch = PROJECTS.find((p) => p.slug === slug);
      return staticMatch
        ? { ...staticMatch, isFeatured: false, showPrice: false }
        : null;
    }
  }
);

export interface HomepagePortfolioData {
  projects: PublicPortfolioProject[];
  reelsProjects: PublicPortfolioProject[];
  totalCount: number;
}

/**
 * Оптимизированная выборка для главной страницы:
 * защищает SSR и RSC-payload от раздувания при 300–500+ проектах в БД.
 */
export async function getHomepagePortfolioData(
  limit = 24,
  reelsLimit = 10
): Promise<HomepagePortfolioData> {
  try {
    const [records, reelsRecords, totalCount] = await Promise.all([
      prisma.portfolioItem.findMany({
        where: { status: PortfolioStatus.PUBLISHED },
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { date: "desc" }],
        take: limit,
      }),
      reelsLimit > 0
        ? prisma.portfolioItem.findMany({
            where: {
              status: PortfolioStatus.PUBLISHED,
              instagramUrl: { not: null },
            },
            orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
            take: reelsLimit,
          })
        : Promise.resolve([]),
      prisma.portfolioItem.count({
        where: { status: PortfolioStatus.PUBLISHED },
      }),
    ]);

    if (!records.length) {
      const fallback = mapStaticFallback();
      return {
        projects: fallback.slice(0, limit),
        reelsProjects: fallback.filter((p) => Boolean(p.instagramUrl)).slice(0, reelsLimit),
        totalCount: fallback.length,
      };
    }

    return {
      projects: records.map(mapDbRecordToPublicProject),
      reelsProjects: reelsRecords.map(mapDbRecordToPublicProject),
      totalCount,
    };
  } catch (error) {
    console.warn("[getHomepagePortfolioData] Fallback to static:", error);
    const fallback = mapStaticFallback();
    return {
      projects: fallback.slice(0, limit),
      reelsProjects: fallback.filter((p) => Boolean(p.instagramUrl)).slice(0, reelsLimit),
      totalCount: fallback.length,
    };
  }
}

export interface RelatedPortfolioCard {
  id: string;
  slug: string;
  title: string;
  image: string;
  seoAlt?: string;
  categories: string[];
  location?: string;
  completionTime?: string;
  priceFrom?: number | null;
  priceExact?: number | null;
  priceLabel?: string | null;
  showPrice: boolean;
  isFeatured: boolean;
}

const getPublishedPortfolioCards = unstable_cache(
  async (): Promise<RelatedPortfolioCard[]> => {
    try {
      const records = await prisma.portfolioItem.findMany({
        where: { status: PortfolioStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
        select: {
          id: true,
          slug: true,
          title: true,
          coverImage: true,
          seoAlt: true,
          categories: true,
          location: true,
          completionTime: true,
          priceFrom: true,
          priceExact: true,
          priceLabel: true,
          showPrice: true,
          isFeatured: true,
        },
      });

      if (!records.length) {
        return mapStaticFallback().map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          image: p.image,
          seoAlt: p.seoAlt,
          categories: p.categories,
          location: p.location,
          completionTime: p.completionTime,
          priceFrom: p.priceFrom,
          priceExact: p.priceExact,
          priceLabel: p.priceLabel,
          showPrice: p.showPrice,
          isFeatured: p.isFeatured,
        }));
      }

      return records.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        image: r.coverImage,
        seoAlt: r.seoAlt || `${r.title} — наружная реклама ADLight Астана`,
        categories: r.categories.length ? r.categories : ["letters"],
        location: r.location || undefined,
        completionTime: r.completionTime || undefined,
        priceFrom: r.priceFrom,
        priceExact: r.priceExact,
        priceLabel: r.priceLabel,
        showPrice: r.showPrice,
        isFeatured: r.isFeatured,
      }));
    } catch (error) {
      console.error("[getPublishedPortfolioCards] Fallback to static:", error);
      return mapStaticFallback().map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        image: p.image,
        seoAlt: p.seoAlt,
        categories: p.categories,
        location: p.location,
        completionTime: p.completionTime,
        priceFrom: p.priceFrom,
        priceExact: p.priceExact,
        priceLabel: p.priceLabel,
        showPrice: p.showPrice,
        isFeatured: p.isFeatured,
      }));
    }
  },
  ["published-portfolio-cards"],
  { revalidate: 300, tags: ["portfolio"] }
);

/**
 * Подбирает похожие проекты без загрузки тяжёлых текстовых полей и галерей.
 * Приоритет: совпадение основной категории (+3), совпадение тегов (+1),
 * наличие открытой цены (+1), избранный статус (+0.5).
 */
export async function getRelatedPortfolioProjects(
  currentId: string,
  categories: string[],
  limit = 3
): Promise<RelatedPortfolioCard[]> {
  const cards = await getPublishedPortfolioCards();
  const currentPrimary = getPrimaryCategoryId(categories);
  const currentSet = new Set(categories);

  return cards
    .filter((p) => p.id !== currentId)
    .map((p, index) => {
      const candidatePrimary = getPrimaryCategoryId(p.categories);
      let score = 0;

      if (currentPrimary && candidatePrimary === currentPrimary) {
        score += 3;
      }

      for (const cat of p.categories) {
        if (cat !== currentPrimary && currentSet.has(cat)) {
          score += 1;
        }
      }

      if (p.showPrice && (p.priceLabel || p.priceExact || p.priceFrom)) {
        score += 1;
      }
      if (p.isFeatured) {
        score += 0.5;
      }

      return { card: p, score, index };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((item) => item.card);
}
