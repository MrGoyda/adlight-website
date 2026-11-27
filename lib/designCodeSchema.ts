import { SITE_CONTACTS, SITE_URL } from "@/config/site";
import { DESIGN_CODE_BLOCK_DICT } from "@/dictionaries/common";

/**
 * Генерирует Schema.org Service + HowTo JSON-LD для секции согласования вывесок в Астане.
 */
export function buildDesignCodeJsonLd({
  title,
  description,
  sectionId = "design-code",
}: {
  title: string;
  description: string;
  sectionId?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: title,
        description,
        url: `${SITE_URL}/#${sectionId}`,
        provider: {
          "@type": "Organization",
          name: SITE_CONTACTS.name,
          url: SITE_URL,
          telephone: SITE_CONTACTS.phone,
        },
        areaServed: {
          "@type": "City",
          name: SITE_CONTACTS.locality,
        },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "KZT",
          availability: "https://schema.org/InStock",
          description: "Бесплатно при заказе изготовления вывески в ADLight.",
        },
      },
      {
        "@type": "HowTo",
        name: "Как согласовать вывеску в Астане по Дизайн-коду (3 инстанции)",
        description:
          "Пошаговый порядок официального согласования эскизного проекта вывески с получением 3 печатей в Астане.",
        step: DESIGN_CODE_BLOCK_DICT.checklist.map((item, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: item.title,
          text: item.description,
        })),
      },
    ],
  };
}
