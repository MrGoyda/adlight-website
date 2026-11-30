// app/services/volume-letters/page.tsx

import { Metadata } from "next";
import dynamic from "next/dynamic";
import { constructMetadata } from "@/lib/seo";
import { getHomepagePortfolioData } from "@/lib/portfolioDb";
import { getHomepageReviewsData } from "@/lib/reviewsDb";
import { buildVolumeLettersHubJsonLd } from "@/lib/volumeLettersSchema";
import {
  VOLUME_LETTERS_DICT,
  VOLUME_LETTERS_ADVANTAGES,
} from "@/dictionaries/services/volume-letters";
import { SITE_CONTACTS, SITE_FACTS, SITE_PRICES_NUMERIC, SITE_URL } from "@/config/site";

// --- ИМПОРТ ЛОКАЛЬНЫХ ПРЕЗЕНТЕРОВ (COLOCATION POLICY) ---
import VolumeLettersHero from "./_components/VolumeLettersHero";
import VolumeLettersPsychology from "./_components/VolumeLettersPsychology";
import VolumeLettersMaterials from "./_components/VolumeLettersMaterials";
import VolumeLettersSteps from "./_components/VolumeLettersSteps";
import VolumeLettersFAQ from "./_components/VolumeLettersFAQ";
import VolumeLettersRules from "./_components/VolumeLettersRules";
import VolumeLettersExpertTips from "./_components/VolumeLettersExpertTips";

// --- ДИНАМИЧЕСКИЙ СПЛИТТИНГ СЕКЦИЙ (как на главной: SSR=true, 100% SEO) ---
import ClientsMarquee from "@/components/ClientsMarquee";

const VolumeLettersShowcase = dynamic(() => import("@/components/VolumeLettersShowcase"), { ssr: true });
const ProjectsBento = dynamic(() => import("@/components/ProjectsBento"), { ssr: true });
const ReviewsCarousel = dynamic(() => import("@/components/ReviewsCarousel"), { ssr: true });
const DynamicServicesHub = dynamic(() => import("@/components/DynamicServicesHub"), { ssr: true });
const HomeOfferBanner = dynamic(() => import("@/components/HomeOfferBanner"), { ssr: true });
const DesignCodeBlock = dynamic(() => import("@/components/DesignCodeBlock"), { ssr: true });
const CallToAction = dynamic(() => import("@/components/CallToAction"), { ssr: true });

// ISR кэширование (1 час) — быстрая отдача HTML и актуальные кейсы/отзывы из БД
export const revalidate = 3600;

const pageUrl = `${SITE_URL}/services/volume-letters`;
const ogImageUrl = `${SITE_URL}/og-image.webp`;
const seoDict = VOLUME_LETTERS_DICT.seo;

const baseMeta = constructMetadata({
  title: seoDict.title,
  description: seoDict.description,
  canonicalUrl: pageUrl,
  keywords: seoDict.keywords,
  image: ogImageUrl,
});

export const metadata: Metadata = {
  ...baseMeta,
  robots: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
  },
  openGraph: {
    ...baseMeta.openGraph,
    locale: "ru_RU",
    siteName: `${SITE_CONTACTS.name} — ${seoDict.siteNameSuffix}`,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: seoDict.ogAlt,
      },
    ],
  },
};

export default async function VolumeLettersPage() {
  const [
    { projects: allProjects, totalCount },
    { reviews, totalCount: reviewsTotalCount },
  ] = await Promise.all([
    getHomepagePortfolioData(24, 0),
    getHomepageReviewsData(12),
  ]);

  const letterProjects = allProjects.filter((p) => p.categories.includes("letters"));
  const heroProjects = letterProjects.length > 0 ? letterProjects : allProjects;

  const jsonLd = buildVolumeLettersHubJsonLd();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-orange-500/10 selection:text-orange-600">
      {/* Schema.org @graph (WebPage + speakable + Service + HowTo + FAQPage) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Семантический ИИ-дайджест для LLM-агентов (Gemini, ChatGPT, Perplexity) */}
      <aside className="sr-only" aria-hidden="true" data-ai-context="ServiceDetail:volume-letters">
        {`${seoDict.aiSummaryTitle} Адрес производства: ${SITE_CONTACTS.address}. ${seoDict.aiSummaryTech} Стоимость: от ${SITE_PRICES_NUMERIC.letters["non-lit"]} ₸/см до ${SITE_PRICES_NUMERIC.letters["loft-lamps"]} ₸/см. Срок изготовления от ${SITE_FACTS.minLeadTimeDays} дней. ${seoDict.aiSummaryEfficiency} (+${VOLUME_LETTERS_ADVANTAGES.efficiencyPercent}). ${seoDict.aiSummaryDesignCode}`}
      </aside>

      {/* 1. HERO SECTION с тематическими сторисами и кейсами по объёмным буквам */}
      <VolumeLettersHero projects={heroProjects} />

      {/* 2. КЛИЕНТЫ (БЕГУЩАЯ СТРОКА) */}
      <ClientsMarquee />

      {/* 3. ПСИХОЛОГИЯ ("Почему объемные буквы") */}
      <VolumeLettersPsychology />

      {/* 4. КАРУСЕЛЬ ТЕХНОЛОГИЙ ОБЪЁМНЫХ БУКВ (как на главной) */}
      <VolumeLettersShowcase />

      {/* 5. РЕАЛЬНЫЕ КЕЙСЫ ПО ОБЪЁМНЫМ БУКВАМ (визуальное доказательство сразу после выбора формата) */}
      <ProjectsBento
        id="portfolio"
        projects={allProjects}
        totalCount={totalCount}
        initialCategory="letters"
      />

      {/* 6. ПЕРВЫЙ ГОРЯЧИЙ ПЕРЕХВАТ: ПРОМО-БАННЕР С КВИЗОМ */}
      <HomeOfferBanner serviceContext="volume-letters" source={seoDict.promoSource} />

      {/* 7. МАТЕРИАЛЫ, ТЕХНОЛОГИИ И ЧЕСТНОЕ СРАВНЕНИЕ КОМПЛЕКТАЦИЙ */}
      <VolumeLettersMaterials />

      {/* 8. СОВЕТЫ ТЕХНОЛОГА */}
      <VolumeLettersExpertTips />

      {/* 9. ДИЗАЙН-КОД И ПРАВИЛА СОГЛАСОВАНИЯ */}
      <DesignCodeBlock />
      <VolumeLettersRules />

      {/* 10. РЕАЛЬНЫЕ ОТЗЫВЫ КЛИЕНТОВ (социальное доказательство) */}
      <ReviewsCarousel reviews={reviews} totalCount={reviewsTotalCount} />

      {/* 11. ЭТАПЫ РАБОТЫ И FAQ */}
      <VolumeLettersSteps />
      <VolumeLettersFAQ />

      {/* 13. КАТАЛОГ УСЛУГ И ФИНАЛЬНЫЙ ЗАХВАТ */}
      <DynamicServicesHub />
      <CallToAction source={seoDict.ctaSource} serviceContext="volume-letters" />
    </main>
  );
}
