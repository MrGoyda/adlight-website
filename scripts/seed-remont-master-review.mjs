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
    return `/images/portfolio/remont-master-pro/remont-master-pro-01.webp`;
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
  const imageUrl =
    "https://media.adlight.kz/portfolio/remont-master-pro/remont-master-pro-01.webp";

  const remontData = {
    title: "Remont Master Pro",
    slug: "remont-master-pro",
    status: PortfolioStatus.PUBLISHED,
    isFeatured: true,
    sortOrder: 0,
    date: new Date("2026-10-06"),
    publishedAt: new Date("2026-10-06"),
    categories: ["letters", "face-lit", "non-lit"],
    description:
      "Комбинированная фасадная вывеска 1700×450 мм для сервисного центра Remont Master Pro в Астане: объёмные световые буквы с лицевым свечением и нижний пояс псевдообъёмных несветовых букв на лёгком алюминиевом профиле.",
    location: "г. Астана, пр. Кабанбай батыра, 51",
    completionTime: "5 рабочих дней",
    priceExact: 240000,
    priceLabel: "240 000 ₸",
    showPrice: true,
    challenge:
      "Оформить входную группу сервисного центра на пр. Кабанбай батыра, 51 заметной вывеской 1700×450 мм с контрастной типографикой и защитой несущей конструкции от коррозии в условиях астанинского климата, уложившись в сжатый срок — 5 рабочих дней.",
    process:
      "Изготовили основной логотип в виде объёмных букв с лицевым свечением и нижнюю информационную строку в формате псевдообъёмных несветовых букв. Борта выкрасили чёрной матовой краской Arton, смонтировали конструкцию на серый алюминиевый профиль и укомплектовали блоком питания с 30% запасом мощности.",
    solution:
      "Двухуровневая вывеска 1700×450 мм под ключ за 240 000 ₸: верхний ярус — объёмные буквы с ярким лицевым свечением, нижний — чёткие псевдообъёмные несветовые буквы. Серый алюминиевый профиль не ржавеет со временем и делает раму максимально лёгкой при высокой жёсткости.",
    techSpecs: {
      face: "Верх: белый акрил 3 мм; низ (псевдообъём): основа ПВХ 8 мм + белый акрил 3 мм",
      body: "Борта — ПВХ 3 мм (плотность 0.60), окрашены чёрной матовой краской Arton; задник — ПВХ 8 мм (плотность 0.45)",
      light: "Белые 3-точечные линзовые светодиоды 1.5W; преобразователь 220→12V 200W с запасом мощности 30%",
      mount: "Серый алюминиевый профиль (не ржавеет со временем, лёгкий вес), габарит 1700×450 мм",
      warranty: "12 месяцев официальной гарантии на электрику и конструкцию",
    },
    coverImage: imageUrl,
    seoAlt:
      "Объёмные световые буквы Remont Master Pro 1700×450 мм на сером алюминиевом профиле, пр. Кабанбай батыра, 51, Астана — кейс ADLight",
    gallery: [imageUrl],
    relatedServiceSlug: "volume-letters/face-lit",
  };

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "remont-master-pro" },
    create: remontData,
    update: remontData,
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const reviewUrl = "https://2gis.kz/reviews/70000001103346469/review/303403239";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Zanar Abenova",
    authorRole: "Remont Master Pro • г. Астана, пр. Кабанбай батыра, 51",
    rating: 5,
    text: "Добрый день! Долго выбирали, где заказать вывеску, в итоге обратились сюда и не пожалели. Объёмные буквы получились именно такими, как хотели. На фасаде смотрятся очень красиво и заметно. Спасибо за качественную работу и хорошее отношение!",
    publishedAt: new Date("2026-10-06"),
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
