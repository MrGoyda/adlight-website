import { prisma } from "@/lib/prisma";

export interface PublicReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  dateIso: string;
  source: string;
  sourceUrl?: string | null;
  photos: string[];
  videoUrl?: string | null;
  caseTitle?: string | null;
  caseSlug?: string | null;
}

export interface HomepageReviewsData {
  reviews: PublicReviewItem[];
  totalCount: number;
}

/**
 * Загружает только реальные опубликованные отзывы из PostgreSQL с лимитом (защита от 300+ записей).
 */
export async function getHomepageReviewsData(
  limit = 12
): Promise<HomepageReviewsData> {
  try {
    // Защита от закэшированного в globalThis старого PrismaClient до перезапуска dev-сервера
    if (!prisma || !("review" in prisma) || !prisma.review) {
      return { reviews: [], totalCount: 0 };
    }

    const [records, totalCount] = await Promise.all([
      prisma.review.findMany({
        where: { isPublished: true },
        orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
        take: limit,
        include: {
          portfolioItem: {
            select: {
              title: true,
              slug: true,
            },
          },
        },
      }),
      prisma.review.count({
        where: { isPublished: true },
      }),
    ]);

    const reviews: PublicReviewItem[] = records.map((r) => ({
      id: r.id,
      name: r.authorName,
      role: r.authorRole || `Отзыв ${r.source}`,
      rating: r.rating,
      text: r.text,
      dateIso: r.publishedAt.toISOString().slice(0, 10),
      source: r.source,
      sourceUrl: r.sourceUrl,
      photos: r.photos,
      videoUrl: r.videoUrl,
      caseTitle: r.portfolioItem?.title ?? null,
      caseSlug: r.portfolioItem?.slug ?? null,
    }));

    return { reviews, totalCount };
  } catch (error) {
    console.error("[getHomepageReviewsData] DB error:", error);
    return { reviews: [], totalCount: 0 };
  }
}
