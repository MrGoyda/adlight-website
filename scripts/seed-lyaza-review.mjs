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
    "https://media.adlight.kz/portfolio/lyaza-interior/lyaza-01.webp";
  const secondImageUrl =
    "https://media.adlight.kz/portfolio/lyaza-interior/lyaza-02.webp";

  const lyazaData = {
    title: "Интерьерная вывеска LYAZA Блаженство",
    slug: "lyaza-interior",
    status: PortfolioStatus.PUBLISHED,
    isFeatured: true,
    sortOrder: 0,
    date: new Date("2026-09-10"),
    publishedAt: new Date("2026-09-10"),
    categories: ["interior", "letters", "back-lit"],
    description:
      "Сверхсрочный заказ за 18 часов (заявка 09.09.2026 в 23:00 — монтаж 10.09.2026 в 17:00) к стриму в Instagram: интерьерная вывеска 800×500 мм с контражурными объёмными буквами на белой ПВХ-подложке и 2 картины формата А3 в багете на подрамнике. Стоимость под ключ — 160 000 ₸.",
    location: "г. Астана, ЖК Madi, ул. Култегин, 10",
    completionTime: "18 часов",
    priceExact: 160000,
    priceLabel: "160 000 ₸",
    showPrice: true,
    challenge:
      "Клиентка обратилась 9 сентября 2026 года в 23:00 со срочным заказом к эфиру в Instagram на следующий день и прислала визуализацию из ChatGPT — объёмные буквы с контражуром прямо на стене. Однако в помещении не было возможности провести скрытую проводку за стеной, поэтому прямой монтаж букв без проводов был невозможен.",
    process:
      "Предложили технологичное решение: изготовить подложку из ПВХ с белой плёнкой под цвет стены, чтобы замаскировать основание и полностью спрятать всю проводку за подложкой. Сами буквы выполнили по проверенной технологии с выборкой в ПВХ 20 мм, лицевым чёрным акрилом 3 мм, задником из белого акрила 3 мм и линзованными 3-диодными модулями 1.5W.",
    solution:
      "Ровно через 18 часов после ночной заявки — 10 сентября 2026 года в 17:00 — смонтировали интерьерную вывеску 800×500 мм со скрытой коммутацией за подложкой и две интерьерные картины на подрамнике с багетом формата А3. Весь комплект под ключ обошёлся в 160 000 ₸.",
    techSpecs: {
      face: "Чёрный акрил 3 мм",
      body: "ПВХ 20 мм с выборкой + задник белый акрил 3 мм на белой ПВХ-подложке (800×500 мм) + 2 картины А3 на подрамнике с багетом",
      light: "Линзованные 3-диодные модули 1.5W тёплого контражурного свечения",
      mount: "Белая ПВХ-подложка на стену со скрытой проводкой за основанием",
      warranty: "12 месяцев",
    },
    coverImage: imageUrl,
    seoAlt:
      "Интерьерная вывеска LYAZA Блаженство 800×500 мм с контражуром на белой ПВХ-подложке и 2 картины А3 в ЖК Madi, Астана — кейс ADLight",
    gallery: [imageUrl, secondImageUrl],
    relatedServiceSlug: "interior",
  };

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug: "lyaza-interior" },
    create: lyazaData,
    update: lyazaData,
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);

  const reviewUrl = "https://2gis.kz/reviews/70000001103346469/review/298524560";
  const existingReview = await prisma.review.findFirst({
    where: { sourceUrl: reviewUrl },
    select: { id: true },
  });

  const reviewData = {
    authorName: "Ажар Аман",
    authorRole: "LYAZA Блаженство • г. Астана, ЖК Madi, ул. Култегин, 10",
    rating: 5,
    text: "Нашла по отзывам через чат GPT. Сразу заказала и объяснила что это экстренно. Ребята на скорую руку сделали и качественно и быстро. Даже подсказали как будет лучше сделать. Заказала 2 картинки и 1 надпись. Качественно и не дорого)",
    publishedAt: new Date("2026-09-20"),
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
