import { NextRequest, NextResponse } from "next/server";
import { getPublishedPortfolioItems } from "@/lib/portfolioDb";
import type { ProjectCategory } from "@/lib/projectsData";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = (searchParams.get("category") || "all") as ProjectCategory | "all";
    const offset = Math.max(0, Number(searchParams.get("offset")) || 0);
    const limit = Math.min(24, Math.max(1, Number(searchParams.get("limit")) || 9));

    const allProjects = await getPublishedPortfolioItems();

    const filtered =
      category === "all"
        ? allProjects
        : allProjects.filter((p) => p.categories.includes(category));

    const sliced = filtered.slice(offset, offset + limit).map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      date: p.date,
      image: p.image,
      seoAlt: p.seoAlt,
      categories: p.categories,
      description: p.description,
    }));

    return NextResponse.json(
      {
        items: sliced,
        totalCount: filtered.length,
        hasMore: offset + sliced.length < filtered.length,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("[GET /api/portfolio] Error:", error);
    return NextResponse.json(
      { error: "Не удалось загрузить проекты" },
      { status: 500 }
    );
  }
}
