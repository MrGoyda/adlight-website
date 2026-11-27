import { SITE_CONTACTS, SITE_URL } from "@/config/site";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { getPortfolioCategoryLabel } from "@/lib/portfolioUtils";

interface BuildPortfolioSchemaParams {
  title: string;
  projects: PublicPortfolioProject[];
  totalCount?: number;
}

/**
 * Генерирует валидный JSON-LD ItemList для витрины портфолио (Summary Page Pattern).
 */
export function buildPortfolioItemListJsonLd({
  title,
  projects,
  totalCount,
}: BuildPortfolioSchemaParams) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    numberOfItems: totalCount ?? projects.length,
    itemListElement: projects.map((project, idx) => {
      const absImg = project.image.startsWith("http")
        ? project.image
        : `${SITE_URL}${project.image}`;
      const priceNum = project.priceExact || project.priceFrom;
      const itemUrl = `${SITE_URL}/portfolio/${project.slug}`;

      return {
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "CreativeWork",
          name: project.title,
          description: project.description,
          image: absImg,
          dateCreated: project.date,
          datePublished: project.date,
          url: itemUrl,
          genre: getPortfolioCategoryLabel(project.categories[0]),
          locationCreated: {
            "@type": "Place",
            name: project.location || SITE_CONTACTS.locality,
          },
          creator: {
            "@type": "Organization",
            "@id": `${SITE_URL}/#localbusiness`,
            name: SITE_CONTACTS.name,
            url: SITE_URL,
          },
          ...(project.showPrice && priceNum && priceNum > 0
            ? {
                offers: {
                  "@type": "Offer",
                  price: priceNum,
                  priceCurrency: "KZT",
                  availability: "https://schema.org/InStock",
                  url: itemUrl,
                },
              }
            : {}),
        },
      };
    }),
  };
}
