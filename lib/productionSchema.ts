import { SITE_CONTACTS, SITE_URL } from "@/config/site";
import { PRODUCTION_SECTION_DICT } from "@/dictionaries/production";

/**
 * Генерирует Schema.org LocalBusiness JSON-LD для производственного цеха ADLight в Астане.
 */
export function buildProductionJsonLd(sectionId = "production") {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `${SITE_CONTACTS.name} — Производственный цех`,
    description: PRODUCTION_SECTION_DICT.subtitle,
    url: `${SITE_URL}/#${sectionId}`,
    telephone: SITE_CONTACTS.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONTACTS.address,
      addressLocality: SITE_CONTACTS.locality,
      addressCountry: "KZ",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE_CONTACTS.coordinates.latitude,
      longitude: SITE_CONTACTS.coordinates.longitude,
    },
    knowsAbout: [
      ...PRODUCTION_SECTION_DICT.passport.equipment,
      "Изготовление объёмных букв",
      "Производство световых вывесок и лайтбоксов",
      "Согласование наружной рекламы в Астане",
    ],
  };
}
