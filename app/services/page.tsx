// app/services/page.tsx

import { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { CATALOG_SERVICES } from "@/dictionaries/services/catalog-services";
import { SERVICES_CATALOG_UI } from "@/dictionaries/services/catalog-ui";
import { SITE_CONTACTS, SITE_LINKS, SITE_URL } from "@/config/site";
import ServicesHero from "./_components/ServicesHero";
import ServicesGrid from "./_components/ServicesGrid";
import ServicesStandards from "./_components/ServicesStandards";
import ServicesFAQ from "./_components/ServicesFAQ";
import BreadcrumbSchema from "@/components/services/BreadcrumbSchema";
import CallToAction from "@/components/CallToAction";
import HomeOfferBanner from "@/components/HomeOfferBanner";

const PAGE_URL = `${SITE_URL}${SITE_LINKS.services.root}`;
const baseMeta = constructMetadata({
  title: SERVICES_CATALOG_UI.seo.title,
  description: SERVICES_CATALOG_UI.seo.description,
  canonicalUrl: PAGE_URL,
  image: SERVICES_CATALOG_UI.hero.image,
  keywords: SERVICES_CATALOG_UI.seo.keywords,
});

// 1. ДИНАМИЧЕСКИЕ МЕТАДАННЫЕ (GEO/SEO API)
export const metadata: Metadata = {
  ...baseMeta,
  openGraph: {
    ...baseMeta.openGraph,
    locale: "ru_RU",
    siteName: SITE_CONTACTS.name,
    images: [
      {
        url: SERVICES_CATALOG_UI.hero.image,
        width: 1200,
        height: 630,
        alt: SERVICES_CATALOG_UI.hero.heroAlt,
      },
    ],
  },
};

export default function ServicesPage() {
  // 2. ГЕНЕРАЦИЯ SCHEMA (CollectionPage + ItemList + FAQPage) для ИИ и Поисковиков
  const allServices = CATALOG_SERVICES.flatMap((cat) => cat.items);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: SERVICES_CATALOG_UI.seo.title,
        description: SERVICES_CATALOG_UI.seo.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${PAGE_URL}/#catalog` },
      },
      {
        "@type": "ItemList",
        "@id": `${PAGE_URL}/#catalog`,
        name: SERVICES_CATALOG_UI.schema.name,
        description: SERVICES_CATALOG_UI.schema.description,
        url: PAGE_URL,
        numberOfItems: allServices.length,
        itemListElement: allServices.map((item, index) => {
          const parsedMinPrice = Number.parseInt(
            item.price.replace(/\D/g, ""),
            10
          );
          const hasNumericPrice =
            Number.isFinite(parsedMinPrice) && parsedMinPrice > 0;

          return {
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Service",
              name: item.title,
              description: item.description,
              url: `${SITE_URL}${item.link}`,
              image: item.image.startsWith("http")
                ? item.image
                : `${SITE_URL}${item.image.startsWith("/") ? "" : "/"}${item.image}`,
              areaServed: {
                "@type": "City",
                name: SITE_CONTACTS.locality,
              },
              provider: { "@id": `${SITE_URL}/#organization` },
              ...(hasNumericPrice
                ? {
                    offers: {
                      "@type": "Offer",
                      priceCurrency: "KZT",
                      priceSpecification: {
                        "@type": "PriceSpecification",
                        minPrice: parsedMinPrice,
                        priceCurrency: "KZT",
                      },
                    },
                  }
                : {}),
            },
          };
        }),
      },
      {
        "@type": "FAQPage",
        "@id": `${PAGE_URL}/#faq`,
        mainEntity: SERVICES_CATALOG_UI.faq.items.map((item) => ({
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

  return (
    <main className="min-h-screen bg-white font-sans selection:bg-orange-500/30 overflow-x-clip">
      <BreadcrumbSchema
        items={[
          {
            name: SERVICES_CATALOG_UI.breadcrumbs.home,
            item: SITE_LINKS.home,
          },
          {
            name: SERVICES_CATALOG_UI.breadcrumbs.services,
            item: SITE_LINKS.services.root,
          },
        ]}
      />

      {/* Внедряем JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. HERO SECTION */}
      <ServicesHero />

      {/* 2. КАТАЛОГ (GRID) */}
      <ServicesGrid />

      {/* 2.5. ПРОМО-БАННЕР С КВИЗОМ */}
      <HomeOfferBanner
        serviceContext="general"
        source="Каталог услуг: Промо"
      />

      {/* 3. СТАНДАРТЫ, МАТЕРИАЛЫ И ДИЗАЙН-КОД (SEO/AI блок) */}
      <ServicesStandards />

      {/* 4. ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ (FAQ) */}
      <ServicesFAQ />

      {/* 4. КОМПЛЕКСНОЕ ПРЕДЛОЖЕНИЕ (CTA) */}
      <CallToAction
        source={SERVICES_CATALOG_UI.cta.source}
        title={SERVICES_CATALOG_UI.cta.title}
        subtitle={SERVICES_CATALOG_UI.cta.subtitle}
        buttonText={SERVICES_CATALOG_UI.cta.buttonText}
      />
    </main>
  );
}