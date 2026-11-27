import { SITE_CONTACTS, SITE_URL } from "@/config/site";
import { HOME_PILLARS, HOME_STANDARDS_DICT } from "@/dictionaries/home";

/**
 * Генерирует Schema.org ItemList JSON-LD для стандартов качества и надёжности ADLight.
 */
export function buildStandardsJsonLd(sectionId = "standards") {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${HOME_STANDARDS_DICT.titleLead}${HOME_STANDARDS_DICT.titleAccent}`,
    description: HOME_STANDARDS_DICT.subtitle,
    url: `${SITE_URL}/#${sectionId}`,
    itemListElement: HOME_PILLARS.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Thing",
        name: item.title,
        description: item.desc,
        url: `${SITE_URL}${item.buttonHref}`,
        mainEntityOfPage: `${SITE_URL}/#${sectionId}`,
        additionalType: "https://schema.org/WarrantyPromise",
        provider: {
          "@type": "Organization",
          name: SITE_CONTACTS.name,
        },
      },
    })),
  };
}
