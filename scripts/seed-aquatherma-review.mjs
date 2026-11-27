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
  const imageUrl =
    "https://media.adlight.kz/portfolio/aquatherma-interior/aquatherma-01.webp";

  const aquathermaData = {
    title: "Интерьерная вывеска AQUATHERMA",
    slug: "aquatherma-interior",
    status: PortfolioStatus.PUBLISHED,
    isFeatured: true,
    sortOrder: 0,
    date: new Date("2026-10-11"),
    publishedAt: new Date("2026-10-11"),
    categories: ["interior", "letters", "back-lit"],
    description:
      "Световые объёмные буквы «AQUATHERMA» глубиной 25 мм с тёплой контражурной подсветкой на дистанционных держателях для банного комплекса в г. Косшы. Размер 2500×290 мм, срок 5 дней под ключ.",
    location: "г. Косшы, Банный комплекс Aquatherma",
    completionTime: "5 дней",
    challenge:
      "Изготовить и смонтировать интерьерную вывеску размером 2500×290 мм для банного комплекса Aquatherma в г. Косшы с ровной тёплой контражурной подсветкой на дистанционных держателях и полностью скрытой коммутацией за стеной.",
    process:
      "Основу букв толщиной 20 мм выфрезеровали из ПВХ с выборкой внутри. Лицевую часть выполнили из чёрного акрила 3 мм, а сзади установили белый молочный акрил 3 мм для равномерного рассеивания света. Размер букв позволил разместить линзованные 3-диодные модули 1,5W тёплого свечения со свечением в торец через белый акрил. Питание обеспечили преобразователем 220→12V 250W с запасом мощности 30%.",
    solution:
      "Собрали и смонтировали световые объёмные буквы глубиной 25 мм на дистанционных держателях со скрытой коммутацией за стеной за 5 дней под ключ. Стоимость проекта составила 240 000 ₸. Ровный тёплый ореол контражура подчёркивает фактурную стену в зоне ресепшена.",
    techSpecs: {
      face: "Чёрный акрил 3 мм",
      body: "ПВХ 20 мм с выборкой + задник белый акрил 3 мм (глубина 25 мм, размер 2500×290 мм)",
      light: "Линзованные 3-диодные модули 1,5W тёплого свечения в торец + БП 220→12V 250W (запас 30%)",
      mount: "Дистанционные держатели, скрытая коммутация за стеной",
      warranty: "24 месяца",
    },
    priceExact: 240000,
    priceLabel: "240 000 ₸",
    showPrice: true,
    coverImage: imageUrl,
    seoAlt:
      "Интерьерная вывеска AQUATHERMA с тёплой контражурной подсветкой для банного комплекса в г. Косшы — кейс ADLight",
    gallery: [imageUrl],
    relatedServiceSlug: "volume-letters/back-lit",
  };

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "aquatherma-interior" },
    create: aquathermaData,
    update: aquathermaData,
  });

  console.log("✅ Кейс обновлён в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const reviewUrl = "https://2gis.kz/reviews/70000001117704764/review/305247404";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "armnvvna",
    authorRole: "Банный комплекс Aquatherma • г. Косшы",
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
