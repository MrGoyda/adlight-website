"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { PortfolioStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUserWithRole } from "@/lib/currentUser";
import { submitToIndexNow } from "@/lib/indexnow";

export interface PortfolioTechSpecsInput {
  face: string;
  body: string;
  light: string;
  mount: string;
  warranty?: string;
}

export interface SavePortfolioItemInput {
  id?: string;
  title: string;
  slug?: string;
  status: PortfolioStatus;
  isFeatured: boolean;
  sortOrder?: number;
  date?: string;
  categories: string[];
  description: string;
  location?: string | null;
  completionTime?: string | null;
  challenge?: string | null;
  process?: string | null;
  solution?: string | null;
  techSpecs?: PortfolioTechSpecsInput | null;
  priceFrom?: number | null;
  priceExact?: number | null;
  priceLabel?: string | null;
  showPrice?: boolean;
  coverImage: string;
  seoAlt?: string | null;
  gallery?: string[];
  videoUrl?: string | null;
  instagramUrl?: string | null;
  instagramCtaText?: string | null;
  relatedServiceSlug?: string | null;
  leadId?: string | null;
}

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
  ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  ә: "a", ғ: "g", қ: "q", ң: "n", ө: "o", ұ: "u", ү: "u", һ: "h", і: "i",
};

function toSlug(raw: string): string {
  const lower = raw.trim().toLowerCase();
  let result = "";
  for (const ch of lower) {
    if (CYRILLIC_TO_LATIN[ch] !== undefined) {
      result += CYRILLIC_TO_LATIN[ch];
    } else if (/[a-z0-9]/.test(ch)) {
      result += ch;
    } else if (ch === " " || ch === "-" || ch === "_") {
      result += "-";
    }
  }
  return result.replace(/-+/g, "-").replace(/^-|-$/g, "") || `project-${Date.now()}`;
}

async function ensureUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
  const clean = toSlug(baseSlug);
  let candidate = clean;
  let counter = 2;

  while (true) {
    const existing = await prisma.portfolioItem.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    candidate = `${clean}-${counter}`;
    counter++;
  }
}

function revalidatePortfolioPaths(slug?: string) {
  revalidateTag("portfolio", "max");
  revalidatePath("/");
  revalidatePath("/portfolio");
  if (slug) {
    revalidatePath(`/portfolio/${slug}`);
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/portfolio");
}

export async function savePortfolioItem(input: SavePortfolioItemInput) {
  try {
    await requireUserWithRole([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.MANAGER]);

    const title = input.title?.trim();
    if (!title) {
      return { error: "Укажите название проекта" };
    }
    if (!input.coverImage?.trim()) {
      return { error: "Загрузите главное фото (обложку) проекта" };
    }
    if (!input.description?.trim()) {
      return { error: "Добавьте краткое описание проекта" };
    }

    const slug = await ensureUniqueSlug(input.slug?.trim() || title, input.id);
    const parsedDate = input.date ? new Date(input.date) : new Date();
    const isPublished = input.status === PortfolioStatus.PUBLISHED;

    const existing = input.id
      ? await prisma.portfolioItem.findUnique({
          where: { id: input.id },
          select: { id: true, slug: true, publishedAt: true },
        })
      : null;

    const data = {
      title,
      slug,
      status: input.status,
      isFeatured: Boolean(input.isFeatured),
      sortOrder: typeof input.sortOrder === "number" ? input.sortOrder : 0,
      date: isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
      publishedAt: isPublished ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null,
      categories: input.categories?.length ? input.categories : ["letters"],
      description: input.description.trim(),
      location: input.location?.trim() || null,
      completionTime: input.completionTime?.trim() || null,
      challenge: input.challenge?.trim() || null,
      process: input.process?.trim() || null,
      solution: input.solution?.trim() || null,
      techSpecs: input.techSpecs ? (input.techSpecs as object) : undefined,
      priceFrom: typeof input.priceFrom === "number" && !isNaN(input.priceFrom) ? input.priceFrom : null,
      priceExact: typeof input.priceExact === "number" && !isNaN(input.priceExact) ? input.priceExact : null,
      priceLabel: input.priceLabel?.trim() || null,
      showPrice: Boolean(input.showPrice),
      coverImage: input.coverImage.trim(),
      seoAlt: input.seoAlt?.trim() || `${title} — наружная реклама ADLight Астана`,
      gallery: Array.isArray(input.gallery) ? input.gallery.filter(Boolean) : [],
      videoUrl: input.videoUrl?.trim() || null,
      instagramUrl: input.instagramUrl?.trim() || null,
      instagramCtaText: input.instagramCtaText?.trim() || null,
      relatedServiceSlug: input.relatedServiceSlug?.trim() || null,
      leadId: input.leadId?.trim() || null,
    };

    const saved = existing
      ? await prisma.portfolioItem.update({
          where: { id: existing.id },
          data,
        })
      : await prisma.portfolioItem.create({
          data,
        });

    revalidatePortfolioPaths(saved.slug);
    if (existing?.slug && existing.slug !== saved.slug) {
      revalidatePath(`/portfolio/${existing.slug}`);
    }

    if (isPublished && process.env.NODE_ENV === "production") {
      submitToIndexNow([
        `https://adlight.kz/portfolio/${saved.slug}`,
        "https://adlight.kz/portfolio",
      ]).catch((e) => console.error("[IndexNow] portfolio ping error:", e));
    }

    return { success: true, data: JSON.parse(JSON.stringify(saved)) };
  } catch (error) {
    console.error("[savePortfolioItem] Error:", error);
    return { error: error instanceof Error ? error.message : "Не удалось сохранить проект" };
  }
}

export async function togglePortfolioStatus(id: string, status: PortfolioStatus) {
  try {
    await requireUserWithRole([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.MANAGER]);

    const existing = await prisma.portfolioItem.findUnique({
      where: { id },
      select: { id: true, slug: true, publishedAt: true },
    });
    if (!existing) return { error: "Проект не найден" };

    const updated = await prisma.portfolioItem.update({
      where: { id },
      data: {
        status,
        publishedAt: status === PortfolioStatus.PUBLISHED ? existing.publishedAt ?? new Date() : existing.publishedAt,
      },
    });

    revalidatePortfolioPaths(updated.slug);
    return { success: true, data: JSON.parse(JSON.stringify(updated)) };
  } catch (error) {
    console.error("[togglePortfolioStatus] Error:", error);
    return { error: "Не удалось обновить статус" };
  }
}

export async function togglePortfolioFeatured(id: string, isFeatured: boolean) {
  try {
    await requireUserWithRole([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.MANAGER]);

    const updated = await prisma.portfolioItem.update({
      where: { id },
      data: { isFeatured },
    });

    revalidatePortfolioPaths(updated.slug);
    return { success: true, data: JSON.parse(JSON.stringify(updated)) };
  } catch (error) {
    console.error("[togglePortfolioFeatured] Error:", error);
    return { error: "Не удалось обновить отметку главной страницы" };
  }
}

export async function deletePortfolioItem(id: string) {
  try {
    await requireUserWithRole([UserRole.SUPERADMIN, UserRole.ADMIN]);

    const deleted = await prisma.portfolioItem.delete({
      where: { id },
    });

    revalidatePortfolioPaths(deleted.slug);
    return { success: true };
  } catch (error) {
    console.error("[deletePortfolioItem] Error:", error);
    return { error: "Не удалось удалить проект" };
  }
}

export async function createPortfolioDraftFromLead(leadId: string) {
  try {
    await requireUserWithRole([UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.MANAGER]);

    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      include: { files: true },
    });
    if (!lead) return { error: "Заявка не найдена" };

    const imageFiles = lead.files.filter((f) => f.mimeType.startsWith("image/"));
    const videoFile = lead.files.find((f) => f.mimeType.startsWith("video/"));

    if (imageFiles.length === 0) {
      return { error: "В сделке нет загруженных фото. Добавьте фото в карточке лида или создайте кейс вручную." };
    }

    const title = lead.name || "Новый проект ADLight";
    const slug = await ensureUniqueSlug(title);
    const priceExact = lead.offeredPrice && lead.offeredPrice > 0 ? lead.offeredPrice : null;

    const draft = await prisma.portfolioItem.create({
      data: {
        title,
        slug,
        status: PortfolioStatus.DRAFT,
        isFeatured: false,
        date: new Date(),
        categories: ["letters"],
        description: lead.comment || lead.message || `Изготовление и монтаж вывески для ${title} в Астане.`,
        location: lead.address ? `г. Астана, ${lead.address}` : "г. Астана",
        completionTime: "7 дней",
        challenge: lead.message || "Разработка, производство и монтаж световой конструкции под ключ.",
        solution: "Изготовили и смонтировали конструкцию с соблюдением требований дизайн-кода и гарантией.",
        techSpecs: {
          face: "Акрил светорассеивающий",
          body: "ПВХ / Алюмокомпозит",
          light: "Светодиодные модули IP67",
          mount: "Скрытый металлокаркас",
          warranty: "24 месяца",
        },
        priceExact,
        priceLabel: priceExact ? `${priceExact.toLocaleString("ru-RU")} ₸` : null,
        showPrice: Boolean(priceExact),
        coverImage: imageFiles[0].url,
        seoAlt: `${title} — световая вывеска в Астане, ADLight`,
        gallery: imageFiles.map((f) => f.url),
        videoUrl: videoFile?.url || null,
        leadId: lead.id,
      },
    });

    revalidatePortfolioPaths(draft.slug);
    return { success: true, data: JSON.parse(JSON.stringify(draft)) };
  } catch (error) {
    console.error("[createPortfolioDraftFromLead] Error:", error);
    return { error: "Не удалось создать черновик из лида" };
  }
}
