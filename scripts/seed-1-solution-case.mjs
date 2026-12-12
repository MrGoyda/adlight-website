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

const IMAGE_URL =
  "https://media.adlight.kz/portfolio/projects/1-solution/1-solution-01.webp";

async function main() {
  const slug = "1-solution";

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug },
    create: {
      title: "Вывеска «1Solution» — юридическая компания",
      slug,
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2025-06-15"),
      publishedAt: new Date("2025-06-15"),
      categories: ["letters", "lightbox"],
      description:
        "Световая вывеска под ключ для юридической компании «1Solution» в Астане: объёмные световые буквы и верхний лайтбокс «Заң компаниясы / Юридическая компания» на стеклянном фасаде.",
      location: "г. Астана",
      completionTime: "5 дней",
      challenge:
        "Разработать лаконичную, статусную вывеску для юридической компании на стеклянной входной группе с чёткой читаемостью названия и сферы деятельности на двух языках в тёмное время суток.",
      process:
        "Выполнен полный цикл под ключ: разработка дизайн-макета, фрезеровка белого акрила 3 мм и ПВХ (задник 8 мм, борт 5 мм глубиной 8 см), покраска торцов в чёрный матовый цвет Arton, сборка белой диодной подсветки и монтаж на фасад.",
      solution:
        "Установили объёмные световые буквы «1Solution» в паре с верхним информационным лайтбоксом «Заң компаниясы / Юридическая компания». Матовые чёрные борта Arton аккуратно сливаются со стеклом фасада, оставляя днём и ночью чёткое белое свечение.",
      techSpecs: {
        face: "Акрил белый светорассеивающий 3 мм",
        body: "Борт 8 см (ПВХ 5 мм, покраска чёрный матовый Arton), задник ПВХ 8 мм",
        light: "Белые светодиодные модули",
        mount: "Монтаж на стеклянный фасад входной группы",
        warranty: "24 месяца",
      },
      priceExact: 340000,
      priceLabel: "340 000 ₸ (под ключ)",
      showPrice: true,
      coverImage: IMAGE_URL,
      seoAlt:
        "Объёмные световые буквы «1Solution» и лайтбокс «Юридическая компания» в Астане — кейс ADLight",
      gallery: [IMAGE_URL],
      relatedServiceSlug: "volume-letters",
    },
    update: {
      title: "Вывеска «1Solution» — юридическая компания",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      date: new Date("2025-06-15"),
      categories: ["letters", "lightbox"],
      location: "г. Астана",
      priceExact: 340000,
      priceLabel: "340 000 ₸ (под ключ)",
      showPrice: true,
      coverImage: IMAGE_URL,
      gallery: [IMAGE_URL],
      relatedServiceSlug: "volume-letters",
    },
  });

  console.log("✅ Кейс в PortfolioItem:", portfolioItem.id, portfolioItem.slug);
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
