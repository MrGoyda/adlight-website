import { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { constructMetadata } from "@/lib/seo";
import { SITE_PRICES, SITE_URL } from "@/config/site";
import { PRICING_CATEGORIES, PRICING_FAQ, PRICING_UI } from "@/dictionaries/public-pricing";
import { buildPricingCatalogJsonLd } from "@/lib/pricingSchema";
import FaqSection from "@/components/FaqSection";
import BreadcrumbSchema from "@/components/services/BreadcrumbSchema";

import PricingCatalogBuilder from "./_components/PricingCatalogBuilder";
import PricingFactorsSection from "./_components/PricingFactorsSection";

export const metadata: Metadata = constructMetadata({
  title: "Цены на вывески и расчёт сметы в Астане | Прайс-лист ADLight",
  description:
    `Актуальный прайс-лист на изготовление наружной рекламы в Астане: объёмные буквы ${SITE_PRICES.volumeLetters}, лайтбоксы ${SITE_PRICES.lightboxes}, неон ${SITE_PRICES.neon} и Дизайн-код. Выберите услуги и получите точную смету за 15 минут.`,
  canonicalUrl: `${SITE_URL}/calculator`,
  keywords: [
    "цены на вывески астана",
    "прайс лист наружная реклама астана",
    "рассчитать стоимость вывески",
    "калькулятор вывески астана",
    "цена объемных букв",
    "стоимость лайтбокса",
  ],
});

export default function CalculatorPage() {
  const offerCatalogJsonLd = buildPricingCatalogJsonLd(PRICING_CATEGORIES);
  const breadcrumbItems = [
    { name: "Главная", item: SITE_URL },
    { name: "Цены и расчёт сметы", item: `${SITE_URL}/calculator` },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <BreadcrumbSchema items={breadcrumbItems} />
      <script
        id="pricing-offercatalog-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(offerCatalogJsonLd),
        }}
      />

      {/* Hero-шапка страницы (SSR) */}
      <header className="border-b border-slate-200 bg-white">
        <div className="container mx-auto max-w-3xl px-4 py-10 text-center md:py-14">
          <nav
            aria-label="Хлебные крошки"
            className="mb-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500"
          >
            <Link href="/" className="transition-colors hover:text-orange-600">
              Главная
            </Link>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
            <span aria-current="page" className="font-bold text-slate-800">
              Цены и расчёт сметы
            </span>
          </nav>

          <span className="mb-3 inline-flex items-center rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-orange-700">
            {PRICING_UI.badge}
          </span>
          <h1 className="mb-3 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
            {PRICING_UI.h1}
          </h1>
          <p className="text-sm font-medium leading-relaxed text-slate-600 md:text-base">
            {PRICING_UI.subtitle}
          </p>

          <ul className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {PRICING_UI.trustChips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700"
              >
                {chip}
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Прайс-таблицы + Сборщик сметы + Факторы цены */}
      <div className="container mx-auto px-4 pb-28 pt-8 lg:pb-12">
        <PricingCatalogBuilder categories={PRICING_CATEGORIES} />
        <PricingFactorsSection />
      </div>

      {/* Единый FAQPage JSON-LD для /calculator */}
      <FaqSection
        faqs={PRICING_FAQ}
        title={PRICING_UI.faqTitle}
        subtitle={PRICING_UI.faqSubtitle}
        pageUrl={`${SITE_URL}/calculator`}
        showCta={false}
      />
    </main>
  );
}
