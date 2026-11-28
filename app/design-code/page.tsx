// app/design-code/page.tsx

import { Metadata } from "next";
import dynamic from "next/dynamic";
import { buildDesignCodePageJsonLd } from "@/lib/designCodePageSchema";
import { getHomepagePortfolioData } from "@/lib/portfolioDb";
import { getHomepageReviewsData } from "@/lib/reviewsDb";
import { DESIGN_CODE_SECTIONS_UI } from "@/dictionaries/design-code";

// --- ИМПОРТ КОМПОНЕНТОВ (динамический сплиттинг ниже сгиба с ssr: true) ---
import DesignCodeHero from "./_components/DesignCodeHero";
import DesignCodeStickyNav from "./_components/DesignCodeStickyNav";
import DesignCodeSummary from "./_components/DesignCodeSummary";
import DesignCodeAuthorities from "./_components/DesignCodeAuthorities";
import DesignCodeWays from "./_components/DesignCodeWays";
import DesignCodeRules from "./_components/DesignCodeRules";
import DesignCodeBans from "./_components/DesignCodeBans";
import DesignCodeZones from "./_components/DesignCodeZones";
import DesignCodeAlgorithm from "./_components/DesignCodeAlgorithm";
import DesignCodeFees from "./_components/DesignCodeFees";
import DesignCodeFAQ from "./_components/DesignCodeFAQ";

const VolumeLettersShowcase = dynamic(() => import("@/components/VolumeLettersShowcase"), { ssr: true });
const ProjectsBento = dynamic(() => import("@/components/ProjectsBento"), { ssr: true });
const ReviewsCarousel = dynamic(() => import("@/components/ReviewsCarousel"), { ssr: true });
const HomeOfferBanner = dynamic(() => import("@/components/HomeOfferBanner"), { ssr: true });
const DesignCodeTabs = dynamic(() => import("@/components/DesignCodeTabs"), { ssr: true });
const CallToAction = dynamic(() => import("@/components/CallToAction"), { ssr: true });

// ISR кэширование (1 час) — быстрая отдача с Edge CDN и актуальные кейсы/отзывы
export const revalidate = 3600;

// 1. METADATA — Полная SEO/OG/AI оптимизация
export const metadata: Metadata = {
  title: "Дизайн-код Астаны 2026–2027 | Постановление № 510-2987, правила и согласование",
  description:
    "Подробная памятка по Дизайн-коду Астаны (Постановление № 510-2987) и Правилам администрирования от 17.11.2026. Переходный период до 01.01.2027, Центр урбанистики, Astana Type, сроки, штрафы КоАП РК и ставки МРП.",
  keywords: [
    "дизайн код астана 2026",
    "дизайн код астана 2027",
    "постановление 510-2987 дизайн код астана",
    "правила администрирования дизайн кода астана",
    "центр урбанистики астана согласование вывески",
    "переходный период дизайн код 1 января 2027",
    "astana type шрифт вывески",
    "паспорт фасада астана",
    "согласование вывески elicense egov астана",
    "штраф за вывеску ст 505 455 коап рк",
    "плата за наружную рекламу ст 655 нк рк",
    "закон о языках вывеска казахстан",
    "требования к витринам 30 процентов астана",
  ],
  alternates: {
    canonical: "https://adlight.kz/design-code",
  },
  robots: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
  },
  openGraph: {
    title: "Дизайн-код Астаны 2026–2027: памятка, сроки и алгоритм согласования",
    description:
      "Постановление № 510-2987 и Правила администрирования с 17 ноября 2026 года. Переходный период до 1 января 2027 года, требования к вывескам и фасадам, контакты Центра урбанистики и ставки МРП.",
    url: "https://adlight.kz/design-code",
    siteName: "ADLight — Наружная реклама в Астане",
    type: "article",
    publishedTime: "2026-01-01",
    modifiedTime: "2026-11-28",
    authors: ["ADLight"],
    locale: "ru_RU",
    images: [
      {
        url: "/images/pages/design-code-hero.jpg",
        width: 1200,
        height: 630,
        alt: "Памятка по Дизайн-коду Астаны 2026–2027 — ADLight",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Дизайн-код Астаны 2026–2027 | Памятка и правила",
    description:
      "Постановление № 510-2987, переходный период до 01.01.2027, алгоритм согласования через Центр урбанистики и elicense.kz.",
    images: ["/images/pages/design-code-hero.jpg"],
  },
};

export default async function DesignCodePage() {
  const jsonLd = buildDesignCodePageJsonLd();
  const [
    { projects: allProjects, totalCount },
    { reviews, totalCount: reviewsTotalCount },
  ] = await Promise.all([
    getHomepagePortfolioData(24, 0),
    getHomepageReviewsData(12),
  ]);

  return (
    <main
      itemScope
      itemType="https://schema.org/WebPage"
      className="min-h-screen bg-white font-sans selection:bg-orange-500/30 overflow-x-clip"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. HERO SECTION */}
      <DesignCodeHero />

      {/* 1.5. ЛИПКАЯ НАВИГАЦИЯ ПО РАЗДЕЛАМ ПАМЯТКИ */}
      <DesignCodeStickyNav />

      {/* 2. КРАТКАЯ ВЫЖИМКА, ДАТЫ И ЦЕЛИ (AI / Speakable) */}
      <DesignCodeSummary />

      {/* 3. КТО ЗА ЧТО ОТВЕЧАЕТ И КУДА ОБРАЩАТЬСЯ */}
      <DesignCodeAuthorities />

      {/* 4. ТРИ ПУТИ СОГЛАСОВАНИЯ НАЗВАНИЯ (ЗАКОН О ЯЗЫКАХ) */}
      <DesignCodeWays />

      {/* 5. ТЕХНИЧЕСКИЕ ТРЕБОВАНИЯ К ВЫВЕСКАМ */}
      <DesignCodeRules />

      {/* 5.5. ВИТРИНА РАЗРЕШЁННЫХ ОБЪЁМНЫХ БУКВ (с главной — перелинковка на услуги) */}
      <VolumeLettersShowcase
        titleLead={DESIGN_CODE_SECTIONS_UI.volumeLetters.titleLead}
        titleAccent={DESIGN_CODE_SECTIONS_UI.volumeLetters.titleAccent}
        titleTail={DESIGN_CODE_SECTIONS_UI.volumeLetters.titleTail}
        subtitle={DESIGN_CODE_SECTIONS_UI.volumeLetters.subtitle}
      />

      {/* 6. СТОП-ЛИСТ / КАТЕГОРИЧЕСКИЕ ЗАПРЕТЫ */}
      <DesignCodeBans />

      {/* 7. ФАСАДЫ, НТО, ТЕРРАСЫ И ЗОНИРОВАНИЕ ГОРОДА */}
      <DesignCodeZones />

      {/* 7.5. РЕАЛИЗОВАННЫЕ КЕЙСЫ В АСТАНЕ (с главной — социальное доказательство) */}
      <ProjectsBento
        id="portfolio"
        projects={allProjects}
        totalCount={totalCount}
        titleLead={DESIGN_CODE_SECTIONS_UI.projects.titleLead}
        titleAccent={DESIGN_CODE_SECTIONS_UI.projects.titleAccent}
        titleTail={DESIGN_CODE_SECTIONS_UI.projects.titleTail}
        subtitle={DESIGN_CODE_SECTIONS_UI.projects.subtitle}
      />

      {/* 8. ПОШАГОВЫЙ АЛГОРИТМ, ТАБЛИЦА СРОКОВ, ШТРАФЫ КОАП И ЧЕК-ЛИСТ */}
      <DesignCodeAlgorithm />

      {/* 8.5. ОТЗЫВЫ КЛИЕНТОВ ADLIGHT (с главной — E-E-A-T и доверие) */}
      <ReviewsCarousel reviews={reviews} totalCount={reviewsTotalCount} />

      {/* 9. ПЛАТА ЗА РАЗМЕЩЕНИЕ РЕКЛАМЫ (Ст. 653–656 НК РК) */}
      <DesignCodeFees />

      {/* 10. ПРОМО-БАННЕР С КВИЗОМ */}
      <HomeOfferBanner serviceContext="general" source="Дизайн-код: Промо" />

      {/* 11. КАТАЛОГ ФОРМАТОВ КОНСТРУКЦИЙ (с перелинковкой на услуги) */}
      <DesignCodeTabs />

      {/* 12. ЧАСТЫЕ ВОПРОСЫ И ОФИЦИАЛЬНЫЕ ИСТОЧНИКИ */}
      <DesignCodeFAQ />

      {/* 13. ЛИД-МАГНИТ */}
      <CallToAction
        source={DESIGN_CODE_SECTIONS_UI.cta.source}
        title={DESIGN_CODE_SECTIONS_UI.cta.title}
        subtitle={DESIGN_CODE_SECTIONS_UI.cta.subtitle}
        buttonText={DESIGN_CODE_SECTIONS_UI.cta.buttonText}
      />
    </main>
  );
}
