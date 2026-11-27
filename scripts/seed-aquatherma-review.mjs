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
    return `/images/portfolio/aquatherma-interior/aquatherma-01.webp`;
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
    "public/images/portfolio/aquatherma-interior/aquatherma-01.webp"
  );
  const imageUrl = await uploadToR2IfConfigured(
    localPath,
    "portfolio/aquatherma-interior/aquatherma-01.webp"
  );

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "aquatherma-interior" },
    create: {
      title: "Интерьерная вывеска AQUATHERMA",
      slug: "aquatherma-interior",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2026-10-11"),
      publishedAt: new Date("2026-10-11"),
      categories: ["interior", "letters"],
      description:
        "Интерьерные объёмные буквы «AQUATHERMA» с тёплой контражурной подсветкой на рельефной 3D-стене в Астане.",
      location: "г. Астана",
      completionTime: "5 дней",
      challenge:
        "Смонтировать премиальный логотип с мягким контражурным свечением на рельефную фактурную стену со скрытой проводкой.",
      solution:
        "Изготовили объёмные буквы с тёмным лицом и тёплой тыльной подсветкой, закрепили на дистанционных держателях с аккуратным скрытым подключением.",
      techSpecs: {
        face: "Акрил / композит с тёмным матовым покрытием",
        body: "ПВХ / акрил",
        light: "Тёплый контражур (светодиоды IP67, 3000K)",
        mount: "Дистанционные держатели на рельефную стену",
        warranty: "24 месяца",
      },
      coverImage: imageUrl,
      seoAlt:
        "Интерьерная вывеска «AQUATHERMA» с тёплой контражурной подсветкой на 3D-стене в Астане — кейс ADLight",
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

  const reviewUrl = "https://2gis.kz/reviews/70000001117704764/review/305247404";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "armnvvna",
    authorRole: "AQUATHERMA • Интерьерная вывеска",
    rating: 5,
    text: "Отличная компания! Остались очень довольны качеством работы и результатом. Вывеску изготовили красиво, аккуратно и в срок. Персонал вежливый, помогли с выбором и учли все пожелания. Видно, что работают профессионалы своего дела. Спасибо за качественную работу! Обязательно всем рекомендую обращаться именно к ним!",
    publishedAt: new Date("2026-10-11"),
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
