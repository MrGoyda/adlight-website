import { SITE_CONTACTS, SITE_URL } from "@/config/site";
import {
  VOLUME_LETTERS_CATALOG,
  VOLUME_LETTERS_DICT,
  VOLUME_LETTERS_STEPS,
  type VolumeLetterTechItem,
} from "@/dictionaries/services/volume-letters";

/**
 * Генерирует комплексный Schema.org @graph для главной страницы раздела /services/volume-letters:
 * WebPage (speakable + BreadcrumbList), Service (LocalBusiness + UnitPriceSpecification), FAQPage.
 */
export function buildVolumeLettersHubJsonLd() {
  const pageUrl = `${SITE_URL}/services/volume-letters`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": pageUrl,
        url: pageUrl,
        name: "Объемные буквы в Астане | Световые вывески ADLight",
        description:
          "Изготовление световых и несветовых 3D букв в Астане по Дизайн-коду (Постановление № 510-2987): лицевое, контражурное, комбинированное свечение, неон и ретро-лампы.",
        inLanguage: "ru-KZ",
        dateModified: "2026-11-30",
        mainEntity: { "@id": `${pageUrl}#service` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "#hero-summary", "#psychology", "#materials", "#materials-summary", "#rules", "#faq"],
        },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Услуги", item: `${SITE_URL}/services` },
            { "@type": "ListItem", position: 3, name: "Объемные буквы", item: pageUrl },
          ],
        },
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: "Изготовление объемных букв в Астане",
        description:
          "Профессиональное производство всех видов объемных букв из светорассеивающего акрила, плотного ПВХ, алюминиевого профиля и нержавеющей стали с лицевой и контражурной подсветкой.",
        provider: {
          "@type": "LocalBusiness",
          name: SITE_CONTACTS.name,
          url: SITE_URL,
          image: `${SITE_URL}/adlight-logo-full.webp`,
          telephone: SITE_CONTACTS.phone,
          address: {
            "@type": "PostalAddress",
            streetAddress: SITE_CONTACTS.address,
            addressLocality: SITE_CONTACTS.locality,
            addressCountry: "KZ",
          },
          priceRange: "$$",
        },
        areaServed: {
          "@type": "City",
          name: SITE_CONTACTS.locality,
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Виды объемных букв",
          itemListElement: VOLUME_LETTERS_CATALOG.map((item) => {
            const numericPrice = parseInt(item.price.replace(/\D/g, ""), 10);
            return {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: item.title,
                description: item.description,
                url: `${pageUrl}/${item.slug}`,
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
            };
          }),
        },
      },
      {
        "@type": "HowTo",
        "@id": `${pageUrl}#howto`,
        name: "Как заказать объёмные буквы в Астане по Дизайн-коду",
        description:
          "Пошаговый процесс изготовления и согласования световой вывески из объёмных букв в цехе ADLight.",
        totalTime: "P5D",
        step: VOLUME_LETTERS_STEPS.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.title,
          text: s.desc,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: VOLUME_LETTERS_DICT.faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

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
