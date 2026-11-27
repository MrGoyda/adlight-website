import type { CatalogServiceGroup } from "@/dictionaries/services/catalog-services";
import { SITE_CONTACTS, SITE_URL } from "@/config/site";

/**
 * Извлекает числовое значение цены из строки ("от 550 ₸/см" -> 550).
 * Возвращает 0 для договорных цен.
 */
export function parseNumericPrice(priceLabel: string): number {
  const digits = priceLabel.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

/**
 * Генерирует Schema.org OfferCatalog JSON-LD для списка категорий услуг.
 */
export function buildOfferCatalogJsonLd(
  groups: CatalogServiceGroup[],
  catalogName: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: catalogName,
    itemListElement: groups.map((group) => ({
      "@type": "OfferCatalog",
      name: group.category,
      description: group.seoSubtitle,
      itemListElement: group.items.map((item) => {
        const priceNum = parseNumericPrice(item.price);
        return {
          "@type": "Offer",
          url: `${SITE_URL}${item.link}`,
          ...(priceNum > 0 ? { price: priceNum, priceCurrency: "KZT" } : {}),
          availability: "https://schema.org/InStock",
          itemOffered: {
            "@type": "Service",
            name: item.title,
            description: item.description,
            serviceType: group.category,
            areaServed: {
              "@type": "City",
              name: SITE_CONTACTS.locality,
            },
            provider: {
              "@type": "LocalBusiness",
              name: SITE_CONTACTS.name,
              telephone: SITE_CONTACTS.phoneRaw,
            },
          },
        };
      }),
    })),
  };
}
