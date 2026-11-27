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
    console.log("ℹ️ R2 не настроен в окружении — используем локальный путь:", `/${localFilePath}`);
    return `/images/portfolio/ulan-shagyn-market/ulan-market-01.webp`;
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
    "public/images/portfolio/ulan-shagyn-market/ulan-market-01.webp"
  );
  const imageUrl = await uploadToR2IfConfigured(
    localPath,
    "portfolio/ulan-shagyn-market/ulan-market-01.webp"
  );

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "ulan-shagyn-market" },
    create: {
      title: "Ұлан Шағын Маркет",
      slug: "ulan-shagyn-market",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2026-09-01"),
      publishedAt: new Date("2026-09-01"),
      categories: ["letters"],
      description:
        "Объёмные световые буквы «Ұлан Шағын Маркет» на композитной подложке для магазина в Астане. Чёткая читаемость фасада и аккуратный монтаж.",
      location: "г. Астана",
      completionTime: "5 дней",
      challenge:
        "Изготовить заметную фасадную вывеску на казахском языке для продуктового магазина с учётом всех технических деталей и аккуратного монтажа.",
      solution:
        "Изготовили объёмные световые буквы со светорассеивающим белым акриловым лицом на контрастной композитной подложке и выполнили чистый монтаж точно в срок.",
      techSpecs: {
        face: "Акрил светорассеивающий 3 мм",
        body: "ПВХ / Алюмокомпозит",
        light: "Светодиодные модули IP67",
        mount: "Скрытое крепление на композитный фасад",
        warranty: "24 месяца",
      },
      coverImage: imageUrl,
      seoAlt:
        "Объёмные световые буквы «Ұлан Шағын Маркет» на коричневом фасаде магазина в Астане — кейс ADLight",
      gallery: [imageUrl],
      relatedServiceSlug: "volume-letters",
    },
    update: {
      coverImage: imageUrl,
      gallery: [imageUrl],
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
    },
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const reviewUrl = "https://2gis.kz/reviews/70000001103346469/review/280386980";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Assel Makhatova",
    authorRole: "Магазин «Ұлан» • 1 сентября 2026",
    rating: 5,
    text: 'Коллектив магазина Ұлан выражает искреннюю благодарность компании "ADLight" за высокое профессиональное мастерство и качественное изготовление вывески. Работа была выполнена точно в срок, с учетом всех наших пожеланий к дизайну и техническим деталям. Отдельное спасибо за аккуратный монтаж. Желаем вам процветания и надежных клиентов!',
    publishedAt: new Date("2026-09-01"),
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
