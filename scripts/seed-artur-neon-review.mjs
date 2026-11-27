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

async function uploadToR2IfConfigured(localFilePath, key) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET_NAME?.trim() || "adlight";
  const publicUrl =
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.trim() || "https://media.adlight.kz";

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return `/images/portfolio/nst-neon/nst-neon-01.webp`;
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
    "public/images/portfolio/nst-neon/nst-neon-01.webp"
  );
  const imageUrl = await uploadToR2IfConfigured(
    localPath,
    "portfolio/nst-neon/nst-neon-01.webp"
  );

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "nst-neon" },
    create: {
      title: "Неоновая вывеска N$T",
      slug: "nst-neon",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2026-08-21"),
      publishedAt: new Date("2026-08-21"),
      categories: ["neon"],
      description:
        "Фигурная вывеска из гибкого LED-неона «N$T» на фрезерованной акриловой подложке с двухцветным свечением (белый + оранжевый).",
      location: "г. Астана",
      completionTime: "4 дня",
      challenge:
        "Воплотить индивидуальную задумку клиента с точным подбором оттенков свечения и аккуратной скрытой разводкой проводов по контуру.",
      solution:
        "Выполнили контурную фрезеровку прозрачного и оранжевого акрила, уложили гибкий неон второго поколения с ровным свечением без засветов и аккуратно спаяли контакты.",
      techSpecs: {
        face: "Гибкий LED-неон 2-го поколения (6×12 мм)",
        body: "Прозрачный и цветной акрил 6 мм (ЧПУ-резка)",
        light: "Яркий белый + тёплый оранжевый неон",
        mount: "Дистанционные держатели / подвес",
        warranty: "12 месяцев",
      },
      coverImage: imageUrl,
      seoAlt:
        "Неоновая вывеска «N$T» из гибкого LED-неона на акриловой подложке в цеху ADLight Астана",
      gallery: [imageUrl],
      relatedServiceSlug: "neon",
    },
    update: {
      coverImage: imageUrl,
      gallery: [imageUrl],
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
    },
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const existingReview = await prisma.review.findFirst({
    where: {
      authorName: "Артур Габдуллин",
      portfolioItemId: portfolioItem.id,
    },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Артур Габдуллин",
    authorRole: "Неоновая вывеска N$T • 21 августа 2026",
    rating: 5,
    text: "Заказывал неоновую вывеску и остался в полном восторге! Ребята подошли к делу с душой — видно, что не просто штампуют однотипные таблички, а реально вникают в задумку клиента. Свечение яркое, ровное, цвета получились именно такими, как я хотел. Отдельное спасибо за аккуратность и внимание к деталям — даже пока смотрел, как идёт работа, было понятно, насколько ответственно они относятся к каждому изделию. Обязательно обращусь ещё раз и порекомендую друзьям.",
    publishedAt: new Date("2026-08-21"),
    source: "2GIS",
    sourceUrl: "https://2gis.kz/reviews/70000001103346469/review/270722474",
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
