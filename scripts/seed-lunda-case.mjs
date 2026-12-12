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

const BASE = "https://media.adlight.kz/portfolio/projects/Lunda";
const GALLERY = [
  `${BASE}/lunda-04.webp`,
  `${BASE}/lunda-03.webp`,
  `${BASE}/lunda-01.webp`,
  `${BASE}/lunda-02.webp`,
];

async function main() {
  const slug = "lunda";

  const portfolioItem = await prisma.portfolioItem.upsert({
    where: { slug },
    create: {
      title: "Вывеска и фасадный баннер «LUNDA» — инженерные системы",
      slug,
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      sortOrder: 0,
      date: new Date("2023-07-15"),
      publishedAt: new Date("2023-07-15"),
      categories: ["letters"],
      description:
        "Комплексное фасадное оформление для компании «LUNDA» (инженерные системы) в Астане: объёмные световые буквы с алюминиевым бортом 0,6 мм и крупноформатный фасадный баннер 340 г/м² с УФ-печатью.",
      location: "г. Астана",
      completionTime: "7 дней",
      challenge:
        "Оформить крупный двухэтажный фасад торгового центра инженерных систем «LUNDA» так, чтобы логотип, название и дескриптор на двух языках читались с большого расстояния с дороги, а высотный монтаж прошёл безопасно и точно в срок.",
      process:
        "Изготовили объёмные световые буквы «LUNDA» и надпись «Инженерлік жүйелер / Инженерные системы» с белым алюминиевым бортом 0,6 мм, окрашенным краской Arton, и яркой светодиодной подсветкой. Для бокового фасада выполнили УФ-печать баннера плотностью 340 г/м². Монтаж конструкций на высоте провели с привлечением автовышки.",
      solution:
        "Установили световые объёмные буквы на главный фасад и натянули УФ-баннер на боковую часть здания, обеспечив высокую видимость бренда «LUNDA» днём и ночью под ключ.",
      techSpecs: {
        face: "Светорассеивающий акрил (зелёная плёнка для логотипа + белый акрил) и фасадный баннер 340 г/м² (УФ-печать)",
        body: "Алюминиевый белый борт 0,6 мм, окрашенный краской Arton",
        light: "Яркие светодиодные модули",
        mount: "Высотный монтаж на фасад с автовышки",
        warranty: "24 месяца",
      },
      priceExact: 970000,
      priceLabel: "970 000 ₸ (под ключ)",
      showPrice: true,
      coverImage: GALLERY[0],
      seoAlt:
        "Объёмные световые буквы и фасадный баннер «LUNDA» в Астане — кейс ADLight",
      gallery: GALLERY,
      relatedServiceSlug: "volume-letters",
    },
    update: {
      title: "Вывеска и фасадный баннер «LUNDA» — инженерные системы",
      status: PortfolioStatus.PUBLISHED,
      isFeatured: true,
      date: new Date("2023-07-15"),
      categories: ["letters"],
      location: "г. Астана",
      priceExact: 970000,
      priceLabel: "970 000 ₸ (под ключ)",
      showPrice: true,
      coverImage: GALLERY[0],
      gallery: GALLERY,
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
