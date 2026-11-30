// app/services/volume-letters/page.tsx

import { Metadata } from "next";
import { constructMetadata } from "@/lib/seo";
import { getImagesFromFolder } from "@/lib/serverUtils";
import { getHomepageReviewsData } from "@/lib/reviewsDb";
import { buildVolumeLettersHubJsonLd } from "@/lib/volumeLettersSchema";
import {
  VOLUME_LETTERS_CATALOG,
  VOLUME_LETTERS_DICT,
  VOLUME_LETTERS_ADVANTAGES,
} from "@/dictionaries/services/volume-letters";
import { SITE_PRICES_NUMERIC, SITE_URL } from "@/config/site";

// --- ИМПОРТ ЛОКАЛЬНЫХ ПРЕЗЕНТЕРОВ (COLOCATION POLICY) ---
import VolumeLettersHero from "./_components/VolumeLettersHero";
import VolumeLettersPsychology from "./_components/VolumeLettersPsychology";
import VolumeLettersTechCards from "./_components/VolumeLettersTechCards";
import VolumeLettersSteps from "./_components/VolumeLettersSteps";
import VolumeLettersFAQ from "./_components/VolumeLettersFAQ";
import VolumeLettersComparison from "./_components/VolumeLettersComparison";
import VolumeLettersRules from "./_components/VolumeLettersRules";
import VolumeLettersExpertTips from "./_components/VolumeLettersExpertTips";
import VolumeLettersCareGuide from "./_components/VolumeLettersCareGuide";
import TechCatalogGrid from "./_components/TechCatalogGrid";

// --- ИМПОРТ ГЛОБАЛЬНЫХ КОМПОНЕНТОВ ---
import ClientsMarquee from "@/components/ClientsMarquee";
import CallToAction from "@/components/CallToAction";
import HomeOfferBanner from "@/components/HomeOfferBanner";
import ServicesCarousel from "@/components/ServicesCarousel";
import ReviewsCarousel from "@/components/ReviewsCarousel";
import DesignCodeBlock from "@/components/DesignCodeBlock";
import ImageGallery from "@/components/ImageGallery";
import Button from "@/components/ui/Button";

// ISR кэширование (1 час) — быстрая отдача HTML и актуальные отзывы из БД
export const revalidate = 3600;

export const metadata: Metadata = constructMetadata({
  title: `Объемные буквы в Астане | Световые вывески от ${SITE_PRICES_NUMERIC.letters["non-lit"]} тг/см | ADLight`,
  description:
    "Изготовление световых 3D букв всех видов: цельноклееный акрил Plexiglas, контражур, гибкий неон, Loft ретро-лампы. Собственное производство в Астане, гарантия 1 год по договору, полное соответствие Дизайн-коду.",
  canonicalUrl: `${SITE_URL}/services/volume-letters`,
  keywords: [
    "объемные буквы Астана",
    "световые буквы цена",
    "цельноклееные акриловые буквы",
    "ретро буквы с лампами",
    "изготовление рекламы астана",
    "вывеска заказать астана",
    "наружная реклама астана",
  ],
  image: `${SITE_URL}/og-image.webp`,
});

export default async function VolumeLettersPage() {
  // СБОР ГАЛЕРЕИ ФОТОГРАФИЙ
  const allSlugs = VOLUME_LETTERS_CATALOG.map((i) => i.slug);
  let allGalleryImages: string[] = [];

  allSlugs.forEach((slug) => {
    const images = getImagesFromFolder(slug);
    if (images.length > 0) {
      allGalleryImages = [...allGalleryImages, ...images.slice(0, 3)];
    }
  });

  const seed = allGalleryImages.length;
  let heroImages = [...allGalleryImages]
    .map((img, idx) => ({ img, sortKey: Math.sin(seed + idx) }))
    .sort((a, b) => a.sortKey - b.sortKey)
    .map((item) => item.img)
    .slice(0, 15);
  if (heroImages.length === 0) {
    heroImages = VOLUME_LETTERS_CATALOG.map((item) => item.images.night);
  }

  const { reviews, totalCount: reviewsTotalCount } = await getHomepageReviewsData(12);
  const jsonLd = buildVolumeLettersHubJsonLd();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-orange-500/10 selection:text-orange-600">
      {/* Вставляем Schema.org микроразметку */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Скрытый семантический ИИ-дайджест для LLM-агентов (Gemini, ChatGPT, Perplexity) */}
      <aside className="sr-only" aria-hidden="true" data-ai-context="ServiceDetail:volume-letters">
        Услуга: Объемные буквы в Астане.
        Описание: Изготовление световых и несветовых 3D букв по всем технологиям (световое лицо, контражур, полное свечение, жидкий акрил, ретро-лампы, неон, пиксели, дерево).
        Стоимость: от {SITE_PRICES_NUMERIC.letters["non-lit"]} тг/см за несветовые до {SITE_PRICES_NUMERIC.letters["loft-lamps"]} тг/см за ретро-лампы.
        Преимущества: Увеличение внимания прохожих на {VOLUME_LETTERS_ADVANTAGES.efficiencyPercent} по сравнению с плоскими коробами.
        Дизайн-код Акимата Астаны (Постановление № 510-2987): отдельные объёмные буквы без сплошной подложки, высота по этажности (1–2 этажа до 0,80 м, оптимально 30–50 см), размещение в единой оси на высоте 2,5–4,5 м, запрет мерцания и перекрытия окон.
      </aside>

      {/* 1. HERO SECTION */}
      <VolumeLettersHero heroImages={heroImages} />

      {/* 2. КЛИЕНТЫ (БЕГУЩАЯ СТРОКА) */}
      <ClientsMarquee />

      {/* 3. ПСИХОЛОГИЯ ("Почему объемные буквы") */}
      <VolumeLettersPsychology />

      {/* 4. КАТАЛОГ ТЕХНОЛОГИЙ */}
      <TechCatalogGrid />

      {/* 4.1 СОВЕТЫ ГЛАВНОГО ТЕХНОЛОГА */}
      <VolumeLettersExpertTips />

      {/* 5. ИНЖЕНЕРНАЯ ЧАСТЬ ("Качество не на словах") */}
      <VolumeLettersTechCards />

      {/* 5.1 ТАБЛИЦА СРАВНЕНИЯ КОМПЛЕКТАЦИЙ */}
      <VolumeLettersComparison />

      {/* 6. КАЛЬКУЛЯТОР БЛОК */}
      <section className="py-24 bg-slate-50 border-t border-slate-200/80">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto bg-gradient-to-r from-orange-600 to-red-600 rounded-3xl p-8 md:p-12 relative overflow-hidden text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff25_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
            <div className="relative z-10 md:max-w-xl">
              <h2 className="text-3xl font-extrabold text-white mb-4 tracking-tight">
                {VOLUME_LETTERS_DICT.calculator.title}
              </h2>
              <p className="text-white/95 text-base leading-relaxed">
                {VOLUME_LETTERS_DICT.calculator.description}
              </p>
            </div>
            <div className="relative z-10 shrink-0">
              <Button href="/calculator" variant="lightOutline" size="lg">
                {VOLUME_LETTERS_DICT.calculator.buttonText}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 6.5. ПРОМО-БАННЕР С КВИЗОМ */}
      <HomeOfferBanner serviceContext="volume-letters" source="Хаб объемных букв: Промо" />

      {/* 7. ДИЗАЙН-КОД БЛОК АКИМАТА */}
      <DesignCodeBlock />

      {/* 7.1 ДИЗАЙН-КОД ЧЕК-ЛИСТ (РАЗРЕШЕНО/ЗАПРЕЩЕНО) */}
      <VolumeLettersRules />

      {/* 8. ЭТАПЫ РАБОТЫ */}
      <VolumeLettersSteps />

      {/* 9. ГАЛЕРЕЯ РАБОТ */}
      <section className="py-24 bg-slate-50 border-t border-slate-200/80">
        <div className="container mx-auto px-4 mb-12 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
            {VOLUME_LETTERS_DICT.gallery.title}
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
            {VOLUME_LETTERS_DICT.gallery.subtitle}
          </p>
        </div>
        <div className="container mx-auto px-4">
          <ImageGallery
            images={allGalleryImages}
            projectTitle="Изготовление объемных букв в Астане"
          />
        </div>
      </section>

      {/* 9.1 КЛИМАТИЧЕСКАЯ ЭКСПЛУАТАЦИЯ (УХОД) */}
      <VolumeLettersCareGuide />

      {/* 10. FAQ SECTION */}
      <VolumeLettersFAQ />

      {/* 11. ОТЗЫВЫ, ДРУГИЕ УСЛУГИ, CTA */}
      <ReviewsCarousel reviews={reviews} totalCount={reviewsTotalCount} />
      <ServicesCarousel
        title={VOLUME_LETTERS_DICT.carousel.title}
        subtitle={VOLUME_LETTERS_DICT.carousel.subtitle}
        hiddenLink="/services/volume-letters"
      />
      <CallToAction source="Страница: Объемные буквы (Hub)" serviceContext="volume-letters" />
    </main>
  );
}
