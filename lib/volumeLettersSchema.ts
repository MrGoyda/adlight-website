import { SITE_CONTACTS, SITE_URL } from "@/config/site";
import type { VolumeLetterTechItem } from "@/dictionaries/services/volume-letters";

/**
 * Генерирует Schema.org OfferCatalog JSON-LD для технологий изготовления объёмных букв.
 */
export function buildVolumeLettersCatalogJsonLd(items: VolumeLetterTechItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Технологии изготовления объёмных букв ADLight в Астане",
    provider: {
      "@type": "Organization",
      name: SITE_CONTACTS.name,
      url: SITE_URL,
    },
    itemListElement: items.map((tech, idx) => {
      const numericPrice = parseInt(tech.price.replace(/\D/g, ""), 10);
      const itemUrl = `${SITE_URL}/services/volume-letters/${tech.slug}`;
      const absNightImg = tech.images.night.startsWith("http")
        ? tech.images.night
        : `${SITE_URL}${tech.images.night}`;

      return {
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Offer",
          url: itemUrl,
          availability: "https://schema.org/InStock",
          seller: {
            "@type": "Organization",
            name: SITE_CONTACTS.name,
          },
          ...(Number.isFinite(numericPrice) && numericPrice > 0
            ? {
                priceSpecification: {
                  "@type": "UnitPriceSpecification",
                  price: numericPrice,
                  priceCurrency: "KZT",
                  unitText: "см высоты",
                },
              }
            : {}),
          itemOffered: {
            "@type": "Service",
            name: tech.title,
            description: tech.description,
            url: itemUrl,
            image: absNightImg,
            areaServed: {
              "@type": "City",
              name: SITE_CONTACTS.locality,
            },
          },
        },
      };
    }),
  };
}
