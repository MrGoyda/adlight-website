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

async function uploadFileToR2(localFilePath, key, contentType) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET_NAME?.trim() || "adlight";
  const publicUrl =
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.trim() || "https://media.adlight.kz";

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error("Переменные Cloudflare R2 не заданы в .env.local");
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
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  const finalUrl = `${publicUrl.replace(/\/$/, "")}/${key}`;
  console.log("✅ Загружено в Cloudflare R2:", finalUrl);
  return finalUrl;
}

async function main() {
  const baseDir = path.join(process.cwd(), "public/images/portfolio/atm-exhibition-stand");
  const videoSourcePath =
    "C:/Users/user/.gemini/antigravity/brain/df521817-37be-443a-a402-301c8a525499/.user_uploaded/media_1795670261434_7048675b.mp4";

  const [coverUrl, lettersUrl, processUrl, videoUrl] = await Promise.all([
    uploadFileToR2(
      path.join(baseDir, "stand-cover.webp"),
      "portfolio/atm-exhibition-stand/stand-cover.webp",
      "image/webp"
    ),
    uploadFileToR2(
      path.join(baseDir, "stand-letters.webp"),
      "portfolio/atm-exhibition-stand/stand-letters.webp",
      "image/webp"
    ),
    uploadFileToR2(
      path.join(baseDir, "stand-process.webp"),
      "portfolio/atm-exhibition-stand/stand-process.webp",
      "image/webp"
    ),
    uploadFileToR2(
      videoSourcePath,
      "portfolio/atm-exhibition-stand/stand-video.mp4",
      "video/mp4"
    ),
  ]);

  const gallery = [coverUrl, lettersUrl, processUrl];

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "atm-exhibition-stand" },
    create: {
      title: "Выставочный стенд и ресепшн ATM (LiuGong)",
      slug: "atm-exhibition-stand",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2026-09-08"),
      publishedAt: new Date("2026-09-08"),
      categories: ["stands", "interior", "letters"],
      description:
        "Срочное изготовление светового выставочного стенда и ресепшена для ATM Agrotechmanagement (LiuGong 777A Plus) за 2 дня в Астане.",
      location: "г. Астана",
      completionTime: "2 дня",
      challenge:
        "В максимально сжатые сроки перед выставкой изготовить презентабельный световой стенд и стойку ресепшн с объёмным логотипом ATM и брендингом техники LiuGong.",
      solution:
        "Оперативно выполнили ЧПУ-резку акриловых букв ATM на композите, широкоформатную печать постера LiuGong 777A Plus и собрали световую конструкцию с контурной подсветкой и стойкой ресепшн.",
      techSpecs: {
        face: "Алюмокомпозит + широкоформатная печать + цветной акрил",
        body: "Металлокаркас, ПВХ, композит",
        light: "Контурная LED-подсветка по периметру стенда и ресепшена",
        mount: "Мобильная сборно-разборная выставочная конструкция",
        warranty: "12 месяцев",
      },
      coverImage: coverUrl,
      seoAlt:
        "Световой выставочный стенд и ресепшн ATM Agrotechmanagement LiuGong — изготовление за 2 дня в Астане ADLight",
      gallery,
      videoUrl,
      relatedServiceSlug: "exhibition-stands",
    },
    update: {
      categories: ["stands", "interior", "letters"],
      coverImage: coverUrl,
      gallery,
      videoUrl,
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
    },
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const reviewUrl = "https://2gis.kz/reviews/70000001103346469/review/295147219";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Алина Решетникова",
    authorRole: "ATM • Выставочный стенд и ресепшн",
    rating: 5,
    text: "Все очень круто, ребята молодцы, за супееер сжатые сроки (буквально пару дней) сделали шикарный стенд и ресепшен. Хочу отметить качество материалов и сборку. Спасибо вам огромное!",
    publishedAt: new Date("2026-09-08"),
    source: "2GIS",
    sourceUrl: reviewUrl,
    photos: gallery,
    videoUrl,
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
