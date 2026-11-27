import { SITE_CONTACTS, SITE_URL } from "@/config/site";

interface BuildHomeOfferJsonLdParams {
  name: string;
  description: string;
  discountValue: string;
  sectionId?: string;
}

/**
 * Генерирует Schema.org Offer JSON-LD для спецпредложения на главной и посадочных страницах.
 */
export function buildHomeOfferJsonLd({
  name,
  description,
  discountValue,
  sectionId = "offer",
}: BuildHomeOfferJsonLdParams) {
  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    name,
    description: `${description} Скидка ${discountValue} от цены собственного цеха ADLight.`,
    url: `${SITE_URL}/#${sectionId}`,
    availability: "https://schema.org/InStock",
    priceCurrency: "KZT",
    seller: {
      "@type": "Organization",
      name: SITE_CONTACTS.name,
      url: SITE_URL,
      telephone: SITE_CONTACTS.phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: SITE_CONTACTS.address,
        addressLocality: SITE_CONTACTS.locality,
        addressCountry: "KZ",
      },
    },
    areaServed: {
      "@type": "City",
      name: SITE_CONTACTS.locality,
    },
    itemOffered: {
      "@type": "Service",
      name: "Изготовление и монтаж наружной рекламы под ключ в Астане",
      provider: {
        "@type": "Organization",
        name: SITE_CONTACTS.name,
      },
    },
  };
}
