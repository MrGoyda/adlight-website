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
    throw new Error(
      "R2 не настроен в .env.local / .env (CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY)"
    );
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
      ContentDisposition: "inline",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  const finalUrl = `${publicUrl.replace(/\/$/, "")}/${key}`;
  console.log("✅ Загружено в Cloudflare R2:", finalUrl);
  return finalUrl;
}

async function main() {
  const slug = "ovoshchi-frukty-vizit-neon";
  const dir = path.join(process.cwd(), "public/images/portfolio", slug);

  const imageUrl1 = await uploadToR2(
    path.join(dir, "neon-01.webp"),
    `portfolio/${slug}/neon-01.webp`
  );
  const imageUrl2 = await uploadToR2(
    path.join(dir, "neon-02.webp"),
    `portfolio/${slug}/neon-02.webp`
  );

  const gallery = [imageUrl1, imageUrl2];

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug },
    create: {
      title: "Неоновые вывески «Овощи Фрукты / Жеміс Жидектер» (ЖК Визит)",
      slug,
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2026-12-11"),
      publishedAt: new Date("2026-12-11"),
      categories: ["neon"],
      description:
        "Вертикальные вывески из гибкого LED-неона на прозрачном акриле на двух языках («Овощи Фрукты» и «Жеміс Жидектер») для овощного магазина в ЖК «Визит», Астана.",
      location: "г. Астана, ул. Сыганак, 33 (ЖК «Визит»)",
      completionTime: "4 дня",
      challenge:
        "Оформить витрины входной группы овощного магазина в ЖК «Визит» заметными вывесками на русском и казахском языках в рамках выгодного бюджета под ключ.",
      solution:
        "Изготовили два вертикальных комплекта вывесок из гибкого LED-неона зелёного и красного свечения на фрезерованном прозрачном акриле, установили внутри витрин и обеспечили оперативное гарантийное обслуживание.",
      techSpecs: {
        face: "Гибкий LED-неон 2-го поколения (зелёный и красный)",
        body: "Прозрачный акрил (ЧПУ-резка по контуру)",
        light: "Светодиодный гибкий неон 12V",
        mount: "Подвесной монтаж внутри витрины входной группы",
        warranty: "12 месяцев (гарантийный выезд выполнен оперативно)",
      },
      priceExact: 90000,
      priceLabel: "90 000 ₸ (под ключ по скидке)",
      showPrice: true,
      coverImage: imageUrl1,
      seoAlt:
        "Неоновые вывески «Овощи Фрукты» и «Жеміс Жидектер» в витрине магазина в ЖК Визит, Астана — кейс ADLight",
      gallery,
      relatedServiceSlug: "neon",
    },
    update: {
      title: "Неоновые вывески «Овощи Фрукты / Жеміс Жидектер» (ЖК Визит)",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      location: "г. Астана, ул. Сыганак, 33 (ЖК «Визит»)",
      priceExact: 90000,
      priceLabel: "90 000 ₸ (под ключ по скидке)",
      showPrice: true,
      coverImage: imageUrl1,
      gallery,
    },
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const existingReview = await prisma.review.findFirst({
    where: {
      authorName: "Милана Т",
      portfolioItemId: portfolioItem.id,
    },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Милана Т",
    authorRole: "Овощной магазин (ЖК «Визит») • 11 декабря 2026",
    rating: 5,
    text: "Добрый день. Обратился в компанию AdlLight по изготовлению вывески для овощного магазина. Вывеску изготовили качественно и установили в срок. Через некоторое время при пользовании у вывески погасили несколько букв. Я об этом сообщил в компанию, которая отреагировала быстро, направили сотрудника, который все исправил. Сейчас все работает отлично. Спасибо компании за работу, за их отзывчивость и внимание. Отдельно спасибо Елисею. Рекомендую данную компанию для привлечения работ по изготовлению наружных вывесок. Парни работают на совесть.",
    publishedAt: new Date("2026-12-11"),
    source: "2GIS",
    sourceUrl: "https://2gis.kz/reviews/70000001117704764/review/327295599",
    photos: gallery,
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
