import { Metadata } from "next";
import { CATEGORIES, PORTFOLIO_TAGS, ProjectCategory } from "@/lib/projectsData";
import { getPublishedPortfolioItems } from "@/lib/portfolioDb";
import { buildPortfolioItemListJsonLd } from "@/lib/portfolioSchema";
import { PORTFOLIO_DICT } from "@/dictionaries/portfolio";
import { COMPANY_NAP } from "@/dictionaries/common";
import { SITE_FACTS, SITE_URL } from "@/config/site";
import { constructMetadata } from "@/lib/seo";
import PortfolioClient from "./_components/PortfolioClient";
import BreadcrumbSchema from "@/components/services/BreadcrumbSchema";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

type Props = {
  searchParams: SearchParams;
};

const PAGE_SIZE = 9;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const resolved = await searchParams;
  const categoryParam = (resolved.category as string) || "all";

  const categoryObj =
    categoryParam !== "all"
      ? CATEGORIES.find((c) => c.id === categoryParam) ||
        PORTFOLIO_TAGS.find((t) => t.id === categoryParam)
      : undefined;

  const title = categoryObj
    ? `${categoryObj.label} — портфолио работ ${COMPANY_NAP.name} в г. ${COMPANY_NAP.locality}`
    : `Портфолио вывесок и наружной рекламы в ${COMPANY_NAP.locality} | ${COMPANY_NAP.name}`;

  const description = `Галерея реализованных проектов ${COMPANY_NAP.name} в г. ${COMPANY_NAP.locality}: ${SITE_FACTS.projectsCount} объектов (объёмные буквы, лайтбоксы, неон, крышные установки). Гарантия до ${SITE_FACTS.warrantyMonths} месяцев.`;

  const ogImage = `${SITE_URL}/images/pages/production-workshop.webp`;
  const ogAlt = `Портфолио вывесок и наружной рекламы ${COMPANY_NAP.name} в г. ${COMPANY_NAP.locality}`;

  const baseMeta = constructMetadata({
    title,
    description,
    canonicalUrl: `${SITE_URL}/portfolio`,
    image: ogImage,
    noIndex: categoryParam !== "all",
    keywords: [
      "портфолио вывесок астана",
      "примеры наружной рекламы астана",
      "фото вывесок ADLight",
      "объемные буквы портфолио",
      "световые короба примеры",
      "дизайн код астана вывески фото",
    ],
  });

  return {
    ...baseMeta,
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/portfolio`,
      siteName: COMPANY_NAP.name,
      locale: "ru_RU",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: ogImage,
          alt: ogAlt,
        },
      ],
    },
  };
}

export default async function PortfolioPage({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  const categoryParam = (resolvedSearchParams.category as string) || "all";
  const activeCategory = categoryParam as ProjectCategory | "all";

  const allProjects = await getPublishedPortfolioItems();

  const filteredProjects =
    activeCategory === "all"
      ? allProjects
      : allProjects.filter((project) =>
          project.categories.includes(activeCategory as ProjectCategory)
        );

  const totalProjectsCount = filteredProjects.length;
  const initialSlice = filteredProjects.slice(0, PAGE_SIZE);

  // Теги технологий, реально присутствующие в опубликованных проектах
  const availableTagIds = PORTFOLIO_TAGS.filter((tag) =>
    allProjects.some((p) => p.categories.includes(tag.id))
  ).map((tag) => tag.id);

  // Минимальный DTO для клиентского рендера (ускоряет гидратацию и уменьшает RSC payload)
  const initialCardItems = initialSlice.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    date: p.date,
    image: p.image,
    seoAlt: p.seoAlt,
    categories: p.categories,
    description: p.description,
  }));

  const itemList = buildPortfolioItemListJsonLd({
    title: PORTFOLIO_DICT.gridHeading,
    projects: filteredProjects,
    totalCount: totalProjectsCount,
  });

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/portfolio/#webpage`,
    url: `${SITE_URL}/portfolio`,
    name: `Портфолио ${COMPANY_NAP.name} — ${COMPANY_NAP.locality}`,
    description: PORTFOLIO_DICT.subtitle,
    inLanguage: "ru-RU",
    about: {
      "@id": `${SITE_URL}/#localbusiness`,
    },
    provider: {
      "@id": `${SITE_URL}/#localbusiness`,
    },
    mainEntity: {
      "@type": "ItemList",
      name: itemList.name,
      numberOfItems: itemList.numberOfItems,
      itemListElement: itemList.itemListElement,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      <BreadcrumbSchema
        items={[
          { name: PORTFOLIO_DICT.breadcrumbs.home, item: SITE_URL },
          {
            name: PORTFOLIO_DICT.breadcrumbs.current,
            item: `${SITE_URL}/portfolio`,
          },
        ]}
      />

      <PortfolioClient
        initialProjects={initialCardItems}
        initialCategory={activeCategory}
        totalProjectsCount={totalProjectsCount}
        availableTagIds={availableTagIds}
        pageSize={PAGE_SIZE}
      />
    </>
  );
}
