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
    return `/images/portfolio/aliana-phone-repair-lightbox/lightbox-01.webp`;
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
    "public/images/portfolio/aliana-phone-repair-lightbox/lightbox-01.webp"
  );
  const imageUrl = await uploadToR2IfConfigured(
    localPath,
    "portfolio/aliana-phone-repair-lightbox/lightbox-01.webp"
  );

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "aliana-phone-repair-lightbox" },
    create: {
      title: "Лайтбокс «Ремонт телефонов» (ТД Алиана)",
      slug: "aliana-phone-repair-lightbox",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2021-11-25"),
      publishedAt: new Date("2021-11-25"),
      categories: ["lightbox"],
      description:
        "Световой короб «Телефон жөндеу / Ремонт телефонов» на фасаде ТД «Алиана» в Астане. На фото — состояние конструкции спустя 5 лет эксплуатации.",
      location: "г. Астана, ул. Потанина, 4 (ТД «Алиана»)",
      completionTime: "4 дня",
      challenge:
        "Изготовить уличный световой короб для сервисного центра в ТД «Алиана» с высокой стойкостью печати и электрики к суровым зимам Астаны.",
      solution:
        "Собрали герметичный акриловый лайтбокс с УФ-стойкой печатью и влагозащищённой LED-подсветкой IP67. Конструкция исправно служит уже 5-й год без выгорания и перебоев.",
      techSpecs: {
        face: "Акрил светорассеивающий с УФ-печатью",
        body: "ПВХ / Алюминиевый профиль",
        light: "Светодиодные модули IP67",
        mount: "Настенный монтаж на фасад ТД «Алиана»",
        warranty: "24 месяца (фактический срок службы > 5 лет)",
      },
      coverImage: imageUrl,
      seoAlt:
        "Уличный световой короб «Ремонт телефонов» в ТД «Алиана» в Астане спустя 5 лет работы — кейс ADLight",
      gallery: [imageUrl],
      relatedServiceSlug: "lightboxes",
    },
    update: {
      coverImage: imageUrl,
      gallery: [imageUrl],
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
    },
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const reviewUrl = "https://2gis.kz/reviews/70000001117704764/review/321049376";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "D M",
    authorRole: "Лайтбокс «Ремонт телефонов» (5 лет в работе)",
    rating: 5,
    text: "Весит 5год , все хорошо",
    publishedAt: new Date("2026-11-25"),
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
