import dotenv from "dotenv";
import { PrismaClient, PortfolioStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const coverUrl =
    "https://media.adlight.kz/portfolio/atm-exhibition-stand/stand-cover.webp";
  const lettersUrl =
    "https://media.adlight.kz/portfolio/atm-exhibition-stand/stand-letters.webp";
  const processUrl =
    "https://media.adlight.kz/portfolio/atm-exhibition-stand/stand-process.webp";
  const videoUrl =
    "https://media.adlight.kz/portfolio/atm-exhibition-stand/stand-video.mp4";

  const gallery = [coverUrl, lettersUrl, processUrl];

  const atmData = {
    title: "Выставочный стенд и ресепшн ATM (LiuGong)",
    slug: "atm-exhibition-stand",
    status: PortfolioStatus.PUBLISHED,
    isFeatured: true,
    sortOrder: 0,
    date: new Date("2026-09-03"),
    publishedAt: new Date("2026-09-03"),
    categories: ["stands"],
    description:
      "Срочное изготовление и доставка выставочного стенда (1500×2500 мм) и стойки ресепшн (945×1920 мм) с инкрустацией и тёплой подсветкой для ATM (LiuGong) в EXPO Center за 2 выходных дня. Стоимость проекта — 450 000 ₸.",
    location: "г. Астана, EXPO Center",
    completionTime: "2 дня",
    priceExact: 450000,
    priceLabel: "450 000 ₸",
    showPrice: true,
    challenge:
      "Из-за долгого внутреннего согласования стоимости и эскизов на стороне заказчика на производство и доставку комплекта в астанинский EXPO Center оставалось всего 2 выходных дня. Требовалось изготовить крупный фотостенд 1500×2500 мм и стойку ресепшн 945×1920 мм с инкрустированными логотипами без потери качества.",
    process:
      "Каркас и панели стенда и ресепшена изготовили из ПВХ 20 мм. Для графики применили плотную виниловую плёнку с УФ-печатью в 200% заливки для глубокой фактуры и чёткости, а стойку ресепшн обтянули плёнкой с текстурой под дерево. Объёмные логотипы с инкрустацией вырезали из прозрачного акрила 10 мм и цветного акрила 3 мм, смонтировав тёплую светодиодную ленту 12V и преобразователи 220→12V 250W с запасом мощности 30%.",
    solution:
      "За 2 выходных дня полностью собрали, протестировали и доставили в EXPO Center готовый выставочный стенд 1500×2500 мм и ресепшн 945×1920 мм под дерево с инкрустированными логотипами и тёплой подсветкой. Бюджет проекта составил 450 000 ₸.",
    techSpecs: {
      face: "Плотная виниловая плёнка с УФ-печатью 200%, плёнка с фактурой под дерево (ресепшн), инкрустация: прозрачный акрил 10 мм + цветной акрил 3 мм",
      body: "ПВХ 20 мм (стенд 1500×2500 мм, ресепшн 945×1920 мм)",
      light: "Тёплая светодиодная лента 12V, преобразователи 220→12V 250W с запасом мощности 30%",
      mount: "Сборно-разборная выставочная конструкция с доставкой в EXPO Center",
      warranty: "12 месяцев",
    },
    coverImage: coverUrl,
    seoAlt:
      "Выставочный стенд 1500×2500 мм и ресепшн 945×1920 мм под дерево для ATM (LiuGong) в EXPO Center, Астана — кейс ADLight",
    gallery,
    videoUrl,
    relatedServiceSlug: "exhibition-stands",
  };

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "atm-exhibition-stand" },
    create: atmData,
    update: atmData,
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const reviewUrl = "https://2gis.kz/reviews/70000001103346469/review/295147219";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Алина Решетникова",
    authorRole: "ATM • г. Астана, EXPO Center",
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
