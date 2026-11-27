import { z } from "zod";
import { SITE_CONTACTS, SITE_URL } from "@/config/site";

export const PriceItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().nonnegative(),
  maxPrice: z.number().nonnegative().optional(),
  priceFormatted: z.string().min(1),
  unit: z.string().min(1),
  leadTime: z.string().min(1),
  badge: z.string().optional(),
  href: z.string().optional(),
});

export const PriceCategorySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  accent: z.enum(["orange", "blue", "violet", "emerald"]),
  items: z.array(PriceItemSchema).min(1),
});

export const PricingFactorSchema = z.object({
  title: z.string().min(1),
  desc: z.string().min(1),
});

export type PriceItem = z.infer<typeof PriceItemSchema>;
export type PriceCategory = z.infer<typeof PriceCategorySchema>;
export type PricingFactor = z.infer<typeof PricingFactorSchema>;

export function buildPricingCatalogJsonLd(categories: PriceCategory[]) {
  const allItems = categories.flatMap((category) =>
    category.items.map((item) => ({
      "@type": "Offer",
      name: item.name,
      description: item.description,
      url: item.href ? `${SITE_URL}${item.href}` : `${SITE_URL}/calculator#${category.id}`,
      ...(item.price > 0
        ? {
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              minPrice: item.price,
              ...(item.maxPrice ? { maxPrice: item.maxPrice } : {}),
              priceCurrency: "KZT",
              unitText: item.unit,
            },
          }
        : {
            priceSpecification: {
              "@type": "PriceSpecification",
              description: `Индивидуальный расчёт: ${item.priceFormatted} (${item.unit})`,
            },
          }),
      itemOffered: {
        "@type": "Service",
        name: item.name,
        serviceType: category.title,
        provider: {
          "@type": "LocalBusiness",
          "@id": `${SITE_URL}/#localbusiness`,
          name: SITE_CONTACTS.name,
          url: SITE_URL,
        },
        areaServed: {
          "@type": "City",
          name: SITE_CONTACTS.locality,
        },
      },
    }))
  );

  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    "@id": `${SITE_URL}/calculator#catalog`,
    name: "Прайс-лист на изготовление наружной рекламы ADLight в Астане",
    url: `${SITE_URL}/calculator`,
    provider: {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#localbusiness`,
      name: SITE_CONTACTS.name,
      url: SITE_URL,
    },
    numberOfItems: allItems.length,
    itemListElement: allItems,
  };
}
