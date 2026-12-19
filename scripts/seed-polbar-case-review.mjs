import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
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

const SOURCE_IMAGES = [
  {
    src: "C:/Users/user/.gemini/antigravity/brain/de845974-e0c5-4f98-90f3-3b7d7db27df4/.user_uploaded/media_1797669461771_5df77e3c.jpg",
    destName: "polbar-01.webp",
  },
  {
    src: "C:/Users/user/.gemini/antigravity/brain/de845974-e0c5-4f98-90f3-3b7d7db27df4/.user_uploaded/media_1797669543623_f003b8c5.jpg",
    destName: "polbar-02.webp",
  },
  {
    src: "C:/Users/user/.gemini/antigravity/brain/de845974-e0c5-4f98-90f3-3b7d7db27df4/.user_uploaded/media_1797669548578_4634c4ca.jpg",
    destName: "polbar-03.webp",
  },
  {
    src: "C:/Users/user/.gemini/antigravity/brain/de845974-e0c5-4f98-90f3-3b7d7db27df4/.user_uploaded/media_1797669552937_cad7b3b8.jpg",
    destName: "polbar-04.webp",
  },
  {
    src: "C:/Users/user/.gemini/antigravity/brain/de845974-e0c5-4f98-90f3-3b7d7db27df4/.user_uploaded/media_1797669558664_e8af9ba4.jpg",
    destName: "polbar-05.webp",
  },
];

async function convertToWebp(srcPath, destPath) {
  await fs.promises.mkdir(path.dirname(destPath), { recursive: true });
  await sharp(srcPath)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(destPath);
}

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
  const slug = "polbar";
  const outDir = path.join(process.cwd(), "public/images/portfolio", slug);

  const gallery = [];
  for (const item of SOURCE_IMAGES) {
    const destPath = path.join(outDir, item.destName);
    if (fs.existsSync(item.src)) {
      await convertToWebp(item.src, destPath);
    } else if (!fs.existsSync(destPath)) {
      throw new Error(`Не найден исходник изображения: ${item.src}`);
    }
    const uploadedUrl = await uploadToR2(destPath, `portfolio/${slug}/${item.destName}`);
    gallery.push(uploadedUrl);
  }

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug },
    create: {
      title: "Вывеска «PolBar — еден салоны» (объёмные буквы и световой короб)",
      slug,
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2026-12-17"),
      publishedAt: new Date("2026-12-17"),
      categories: ["letters", "lightbox"],
      description:
        "Световые объёмные буквы «PolBar еден салоны» и круглый световой короб с логотипом для салона напольных покрытий в Астане. Борт 6 см из ПВХ 3 мм (0.60), покраска матовой краской Arton, лицо акрил 3 мм, задники ПВХ 8 мм, алюминиевый каркас в цвет фасада.",
      location: "г. Астана",
      completionTime: "10 дней",
      challenge:
        "Изготовить заметную фасадную вывеску с логотипом-деревом и двухстрочной надписью для салона напольных покрытий «PolBar», точно подобрав оттенок зелёного свечения и аккуратно вписав несущий каркас в цвет фасада.",
      process:
        "На этапе замера согласовали оттенки плёнки и свечения по живым образцам. Собрали объёмные буквы с бортом высотой 6 см из ПВХ 3 мм плотностью 0.60, окрасили борта в белый цвет матовой краской Arton. Лицевую часть выполнили из акрила 3 мм, задники — из ПВХ 8 мм, а для жёсткости конструкции собрали раму из алюминиевого профиля, выкрашенного в цвет фасада.",
      solution:
        "Установили комплексную световую вывеску «PolBar еден салоны» под ключ с равномерной светодиодной засветкой логотипа и букв за 250 000 ₸.",
      techSpecs: {
        face: "Светорассеивающий акрил 3 мм",
        body: "Борт 6 см из ПВХ 3 мм (плотность 0.60), покрашен белой матовой краской Arton; задники из ПВХ 8 мм",
        light: "Яркие светодиодные модули",
        mount: "Каркас из алюминиевого профиля, покрашенного в цвет фасада",
        warranty: "12 месяцев",
      },
      priceExact: 250000,
      priceLabel: "250 000 ₸ (под ключ)",
      showPrice: true,
      coverImage: gallery[0],
      seoAlt:
        "Световая вывеска «PolBar еден салоны» — объёмные буквы и круглый световой короб в Астане, кейс ADLight",
      gallery,
      relatedServiceSlug: "volume-letters",
    },
    update: {
      title: "Вывеска «PolBar — еден салоны» (объёмные буквы и световой короб)",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      date: new Date("2026-12-17"),
      publishedAt: new Date("2026-12-17"),
      categories: ["letters", "lightbox"],
      description:
        "Световые объёмные буквы «PolBar еден салоны» и круглый световой короб с логотипом для салона напольных покрытий в Астане. Борт 6 см из ПВХ 3 мм (0.60), покраска матовой краской Arton, лицо акрил 3 мм, задники ПВХ 8 мм, алюминиевый каркас в цвет фасада.",
      location: "г. Астана",
      completionTime: "10 дней",
      challenge:
        "Изготовить заметную фасадную вывеску с логотипом-деревом и двухстрочной надписью для салона напольных покрытий «PolBar», точно подобрав оттенок зелёного свечения и аккуратно вписав несущий каркас в цвет фасада.",
      process:
        "На этапе замера согласовали оттенки плёнки и свечения по живым образцам. Собрали объёмные буквы с бортом высотой 6 см из ПВХ 3 мм плотностью 0.60, окрасили борта в белый цвет матовой краской Arton. Лицевую часть выполнили из акрила 3 мм, задники — из ПВХ 8 мм, а для жёсткости конструкции собрали раму из алюминиевого профиля, выкрашенного в цвет фасада.",
      solution:
        "Установили комплексную световую вывеску «PolBar еден салоны» под ключ с равномерной светодиодной засветкой логотипа и букв за 250 000 ₸.",
      techSpecs: {
        face: "Светорассеивающий акрил 3 мм",
        body: "Борт 6 см из ПВХ 3 мм (плотность 0.60), покрашен белой матовой краской Arton; задники из ПВХ 8 мм",
        light: "Яркие светодиодные модули",
        mount: "Каркас из алюминиевого профиля, покрашенного в цвет фасада",
        warranty: "12 месяцев",
      },
      priceExact: 250000,
      priceLabel: "250 000 ₸ (под ключ)",
      showPrice: true,
      coverImage: gallery[0],
      seoAlt:
        "Световая вывеска «PolBar еден салоны» — объёмные буквы и круглый световой короб в Астане, кейс ADLight",
      gallery,
      relatedServiceSlug: "volume-letters",
    },
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const existingReview = await prisma.review.findFirst({
    where: {
      OR: [
        { sourceUrl: "https://2gis.kz/reviews/70000001117704764/review/331041710" },
        { authorName: "Замира Куантаева", portfolioItemId: portfolioItem.id },
      ],
    },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Замира Куантаева",
    authorRole: "Салон «PolBar» • 17 декабря 2026",
    rating: 5,
    text: "Заказали у ребят вывеску, приехали, замеры сделали, по оттенкам можно наглядно посмотреть выбрать, очень удобно, но по срокам задержали аж на неделю! Конечно результатом довольны, вывеска качественная, очень красивая, светится круто, как мы хотели, за это большое спасибо Вам! 😍🤗✨",
    publishedAt: new Date("2026-12-17"),
    source: "2GIS",
    sourceUrl: "https://2gis.kz/reviews/70000001117704764/review/331041710",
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
