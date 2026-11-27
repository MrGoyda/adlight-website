import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient, PortfolioStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function uploadToR2(localFilePath, key) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET_NAME?.trim() || "adlight";
  const publicUrl =
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.trim() || "https://media.adlight.kz";

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return `/images/portfolio/lyaza-interior/lyaza-01.webp`;
  }

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  const body = fs.readFileSync(localFilePath);
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: "image/webp",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  const finalUrl = `${publicUrl.replace(/\/$/, "")}/${key}`;
  console.log("✅ Загружено в Cloudflare R2:", finalUrl);
  return finalUrl;
}

async function main() {
  const localPath = path.join(
    process.cwd(),
    "public/images/portfolio/lyaza-interior/lyaza-01.webp"
  );
  const imageUrl = await uploadToR2(
    localPath,
    "portfolio/lyaza-interior/lyaza-01.webp"
  );

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "lyaza-interior" },
    create: {
      title: "Интерьерная вывеска LYAZA Блаженство",
      slug: "lyaza-interior",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2026-09-20"),
      publishedAt: new Date("2026-09-20"),
      categories: ["interior", "letters"],
      description:
        "Срочное изготовление интерьерной световой вывески «LYAZA Блаженство» и 2 интерьерных постеров для бутика в Астане.",
      location: "г. Астана",
      completionTime: "2 дня",
      challenge:
        "Экстренно оформить витринную стену бутика: изготовить светящуюся интерьерную вывеску и два декоративных постера в едином стиле.",
      solution:
        "Подсказали оптимальное решение по композиции и подсветке, изготовили световую панель с объёмными буквами «LYAZA Блаженство» и два постера в рамках в максимально сжатые сроки.",
      techSpecs: {
        face: "Тёмный акрил / ПВХ + светорассеивающая подложка",
        body: "Композит / акрил",
        light: "Контражурная и внутренняя LED-подсветка IP67",
        mount: "Настенный интерьерный монтаж над полками",
        warranty: "12 месяцев",
      },
      coverImage: imageUrl,
      seoAlt:
        "Интерьерная световая вывеска «LYAZA Блаженство» и два постера для бутика в Астане — кейс ADLight",
      gallery: [imageUrl],
      relatedServiceSlug: "interior",
    },
    update: {
      coverImage: imageUrl,
      gallery: [imageUrl],
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
    },
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const reviewUrl = "https://2gis.kz/reviews/70000001103346469/review/298524560";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Ажар Аман",
    authorRole: "LYAZA Блаженство • Интерьерная вывеска",
    rating: 5,
    text: "Нашла по отзывам через чат GPT. Сразу заказала и объяснила что это экстренно. Ребята на скорую руку сделали и качественно и быстро. Даже подсказали как будет лучше сделать. Заказала 2 картинки и 1 надпись. Качественно и не дорого)",
    publishedAt: new Date("2026-09-20"),
    source: "2GIS",
    sourceUrl: reviewUrl,
    photos: [imageUrl],
    isPublished: true,
    isFeatured: true,
    sortOrder: 0,
    portfolioItemId: portfolioItem.id,
  };

  const savedReview = existingReview
    ? await prisma.review.update({
        where: { id: existingReview.id },
        data: reviewData,
      })
    : await prisma.review.create({
        data: reviewData,
      });

  console.log("✅ Отзыв в Review:", savedReview.id, "-> связан с", portfolioItem.slug);
}

main()
  .catch((err) => {
    console.error("❌ Ошибка:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
