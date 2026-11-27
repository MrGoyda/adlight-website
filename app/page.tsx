import type { Metadata } from "next";
import dynamic from "next/dynamic";
import PortfolioHighlightsHero from "@/components/PortfolioHighlightsHero";
import HeroCtaButtons from "@/components/sections/Hero/HeroCtaButtons";
import HomePainsSection from "@/components/HomePainsSection";

// --- ДИНАМИЧЕСКИЙ КОД-СПЛИТТИНГ СЕКЦИЙ НИЖЕ СГИБА (SSR=true: 100% SEO, 0% стартового JS) ---
const VolumeLettersShowcase = dynamic(() => import("@/components/VolumeLettersShowcase"), { ssr: true });
const HomeOfferBanner = dynamic(() => import("@/components/HomeOfferBanner"), { ssr: true });
const ClientsMarquee = dynamic(() => import("@/components/ClientsMarquee"), { ssr: true });
const StatsSection = dynamic(() => import("@/components/StatsSection"), { ssr: true });
const DynamicServicesHub = dynamic(() => import("@/components/DynamicServicesHub"), { ssr: true });
const DesignCodeBlock = dynamic(() => import("@/components/DesignCodeBlock"), { ssr: true });
const ProjectsBento = dynamic(() => import("@/components/ProjectsBento"), { ssr: true });
const ProductionSection = dynamic(() => import("@/components/ProductionSection"), { ssr: true });
const FaqSection = dynamic(() => import("@/components/FaqSection"), { ssr: true });
const ReviewsCarousel = dynamic(() => import("@/components/ReviewsCarousel"), { ssr: true });
const ContactsSection = dynamic(() => import("@/components/ContactsSection"), { ssr: true });
const CallToAction = dynamic(() => import("@/components/CallToAction"), { ssr: true });


// --- СЕРВЕРНАЯ УТИЛИТА ---
import { getHomepagePortfolioData } from "@/lib/portfolioDb";
import { getHomepageReviewsData } from "@/lib/reviewsDb";

// --- СЛОВАРИ ---
import { SITE_CONTACTS, SITE_FACTS, SITE_URL } from "@/config/site";
import { HOME_HERO_DICT, PORTFOLIO_BENTO_DICT } from "@/dictionaries/portfolio-stories";

const homeOgImage = `${SITE_URL}/og-image.webp`;

export const metadata: Metadata = {
  title: {
    absolute: HOME_HERO_DICT.metadata.title,
  },
  description: HOME_HERO_DICT.metadata.description,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: HOME_HERO_DICT.metadata.title,
    description: HOME_HERO_DICT.metadata.description,
    url: SITE_URL,
    siteName: SITE_CONTACTS.name,
    locale: "ru_RU",
    type: "website",
    images: [
      {
        url: homeOgImage,
        width: 1200,
        height: 630,
        alt: HOME_HERO_DICT.metadata.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_HERO_DICT.metadata.title,
    description: HOME_HERO_DICT.metadata.description,
    images: [
      {
        url: homeOgImage,
        alt: HOME_HERO_DICT.metadata.title,
      },
    ],
  },
};

// --- НАСТРОЙКА КЭШИРОВАНИЯ ---
// ISR кэширование (1 час) для мгновенной отдачи HTML с Edge CDN
export const revalidate = 3600;

export default async function Home() {
  const [
    { projects: allProjects, totalCount },
    { reviews, totalCount: reviewsTotalCount },
  ] = await Promise.all([
    getHomepagePortfolioData(24, 0),
    getHomepageReviewsData(12),
  ]);

  return (
    // Заменили <div> на <main> для лучшего понимания роботами структуры
    <main className="min-h-screen bg-white font-sans">
      {/* Семантический ИИ-дайджест для LLM-агентов (Gemini, ChatGPT, Perplexity) */}
      <aside className="sr-only" data-ai-context="HomeSummary">
        {`${SITE_CONTACTS.name} — производственное агентство наружной и интерьерной рекламы полного цикла в г. ${SITE_CONTACTS.locality} (${SITE_CONTACTS.country}), работающее с ${SITE_FACTS.foundedYear} года. Производственный цех с ЧПУ-станками расположен по адресу: ${SITE_CONTACTS.address}; офис приёма заказов — ${SITE_CONTACTS.officeAddress}. Изготавливаем: объёмные световые буквы (цельноклееный акрил, контражур, нержавеющая сталь), световые короба (лайтбоксы), вывески из гибкого LED-неона, интерьерные логотипы, входные группы, крышные установки, рекламные стелы/пилоны, а также брендируем автотранспорт и выполняем срочный ремонт вывесок. Предоставляется бесплатный выезд инженера на замер по Астане, 3D-макет и полное согласование эскизного проекта в 3 инстанциях Астаны (Управление по развитию языков и архивного дела, Центр урбанистики, Управление архитектуры) с получением 3 официальных печатей. Сроки производства от ${SITE_FACTS.minLeadTimeDays} дней, гарантия до ${SITE_FACTS.warrantyMonths} месяцев.`}
      </aside>
      
      {/* 1. HERO SECTION + STORIES HIGHLIGHTS */}
      <section
        aria-labelledby="hero-heading"
        className="relative min-h-[calc(100svh-64px)] sm:min-h-[calc(100svh-80px)] lg:min-h-[calc(100svh-116px)] flex items-center py-6 sm:py-8 lg:py-6 overflow-hidden border-b border-slate-200/70 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(226,232,240,0.65),rgba(248,250,252,0.5)_45%,rgba(255,255,255,1)_100%)]"
      >
        <PortfolioHighlightsHero projects={allProjects}>
          <div className="space-y-5 sm:space-y-6 lg:space-y-7 text-left">
            <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl sm:rounded-full bg-white border border-slate-200 shadow-sm text-[11px] sm:text-xs font-bold text-slate-700 max-w-full">
              <span className="text-orange-500 font-black">{HOME_HERO_DICT.badge.rating}</span>
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              <span>{HOME_HERO_DICT.badge.workshop}</span>
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="text-orange-600 font-black">{HOME_HERO_DICT.badge.projectsCount}</span>
            </div>

            <h1
              id="hero-heading"
              className="text-3xl sm:text-5xl xl:text-[56px] font-black text-slate-950 leading-[1.08] tracking-tight"
            >
              {HOME_HERO_DICT.titleLead}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                {HOME_HERO_DICT.titleAccent}
              </span>
              {HOME_HERO_DICT.titleTail}
            </h1>

            <p className="text-slate-600 text-sm sm:text-lg max-w-xl leading-relaxed font-medium">
              {HOME_HERO_DICT.subtitle}
            </p>

            <HeroCtaButtons justifyStart />
          </div>
        </PortfolioHighlightsHero>
      </section>

      {/* 2. МГНОВЕННОЕ ДОВЕРИЕ: КЛИЕНТЫ И СТАТИСТИКА */}
      <ClientsMarquee />
      <StatsSection />

      {/* 3. ОГРОМНЫЙ СПЕКТР УСЛУГ (ОБЪЕДИНЕННЫЙ ХАБ БЕЗ ДУБЛЕЙ) */}
      <section id="services">
        <DynamicServicesHub />
      </section>

      {/* 4. ПОРТФОЛИО И ТЕХНОЛОГИЯ СВЕЧЕНИЯ */}
      <ProjectsBento
        id="portfolio"
        projects={allProjects}
        totalCount={totalCount}
        titleLead={PORTFOLIO_BENTO_DICT.titleLead}
        titleAccent={PORTFOLIO_BENTO_DICT.titleAccent}
        titleTail={PORTFOLIO_BENTO_DICT.titleTail}
        subtitle={PORTFOLIO_BENTO_DICT.subtitle}
      />
      <VolumeLettersShowcase />

      {/* 5. СПЕЦПРЕДЛОЖЕНИЕ */}
      <HomeOfferBanner />

      {/* 6. ЭКСПЕРТНОЕ SEO/AI-ЯДРО: ДИЗАЙН-КОД, ЦЕХ, СТАНДАРТЫ */}
      <DesignCodeBlock />
      <ProductionSection />
      <HomePainsSection />

      {/* 7. СОЦИАЛЬНОЕ ДОКАЗАТЕЛЬСТВО (ОТЗЫВЫ) И FAQ */}
      <ReviewsCarousel reviews={reviews} totalCount={reviewsTotalCount} />
      <FaqSection />

      {/* 11. КАРТА И КОНТАКТЫ */}
      <ContactsSection />

      {/* 12. CTA */}
      <CallToAction source="Главная страница" />
      
    </main>
  );
}