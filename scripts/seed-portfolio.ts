import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

import { PrismaClient, PortfolioStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PROJECTS } from "../lib/projectsData";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log(`Начинаем перенос ${PROJECTS.length} кейсов портфолио в PostgreSQL...`);

  let createdCount = 0;
  let updatedCount = 0;

  for (let i = 0; i < PROJECTS.length; i++) {
    const p = PROJECTS[i];
    const parsedDate = p.date ? new Date(p.date) : new Date();

    const existing = await prisma.portfolioItem.findUnique({
      where: { slug: p.slug },
      select: { id: true },
    });

    const data = {
      title: p.title,
      slug: p.slug,
      status: PortfolioStatus.PUBLISHED,
      publishedAt: parsedDate,
      isFeatured: i < 8,
      sortOrder: i,
      date: parsedDate,
      categories: p.categories,
      description: p.description,
      location: p.location || null,
      completionTime: p.completionTime || null,
      challenge: p.challenge || null,
      process: p.process || null,
      solution: p.solution || null,
      techSpecs: p.techSpecs ?? undefined,
      coverImage: p.image,
      seoAlt: p.seoAlt || p.title,
      gallery: p.gallery || [],
      videoUrl: p.videoUrl || null,
      relatedServiceSlug: p.relatedServiceSlug || null,
    };

    if (existing) {
      await prisma.portfolioItem.update({
        where: { id: existing.id },
        data,
      });
      updatedCount++;
    } else {
      await prisma.portfolioItem.create({
        data,
      });
      createdCount++;
    }
  }

  console.log(`Готово! Создано: ${createdCount}, обновлено: ${updatedCount}.`);
}

main()
  .catch((err) => {
    console.error("Ошибка при переносе портфолио:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
