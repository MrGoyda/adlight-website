// app/services/volume-letters/_components/VolumeLettersHero.tsx
// Server Component — левая колонка рендерится на сервере, справа кейсы через PortfolioHighlightsHero

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import PortfolioHighlightsHero from "@/components/PortfolioHighlightsHero";
import HeroCtaButtons from "@/components/sections/Hero/HeroCtaButtons";
import {
  VOLUME_LETTERS_DICT,
  VOLUME_LETTERS_HIGHLIGHTS,
} from "@/dictionaries/services/volume-letters";

interface VolumeLettersHeroProps {
  projects: PublicPortfolioProject[];
}

export default function VolumeLettersHero({ projects }: VolumeLettersHeroProps) {
  const heroData = VOLUME_LETTERS_DICT.hero;

  return (
    <section
      id="hero"
      aria-labelledby="volume-letters-hero-heading"
      className="relative py-8 sm:py-12 lg:py-16 overflow-hidden border-b border-slate-200/70 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(226,232,240,0.65),rgba(248,250,252,0.5)_45%,rgba(255,255,255,1)_100%)]"
    >
      <PortfolioHighlightsHero
        projects={projects}
        highlightDefinitions={VOLUME_LETTERS_HIGHLIGHTS}
        highlightsTitle={heroData.highlightsTitle}
      >
        <div className="space-y-5 sm:space-y-6 text-left">
          {/* Хлебные крошки */}
          <nav aria-label="Хлебные крошки">
            <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium list-none">
              <li>
                <Link href="/" className="hover:text-slate-900 transition-colors">
                  {VOLUME_LETTERS_DICT.breadcrumbs.home}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </li>
              <li>
                <Link href="/services" className="hover:text-slate-900 transition-colors">
                  {VOLUME_LETTERS_DICT.breadcrumbs.services}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </li>
              <li>
                <span aria-current="page" className="text-orange-600 font-semibold">
                  {heroData.title}
                </span>
              </li>
            </ol>
          </nav>

          {/* Бейдж */}
          <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-xs font-bold uppercase tracking-wider text-orange-600">
            {heroData.badge}
          </div>

          {/* Заголовок H1 */}
          <h1
            id="volume-letters-hero-heading"
            className="text-3xl sm:text-5xl xl:text-[54px] font-black text-slate-950 leading-[1.08] tracking-tight"
          >
            {heroData.title}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
              {heroData.titleAccent}
            </span>
          </h1>

          {/* Описание */}
          <p
            id="hero-summary"
            className="text-slate-600 text-sm sm:text-lg max-w-xl leading-relaxed font-medium"
          >
            {heroData.description}
          </p>

          {/* Две основные кнопки CTA: Заявка + WhatsApp (как на главной) */}
          <HeroCtaButtons
            justifyStart
            consultationLabel={heroData.btnRequest}
            consultationSource={heroData.consultationSource}
            consultationTitle={heroData.modalTitle}
            consultationSubtitle={heroData.modalSubtitle}
            consultationButtonText={heroData.modalButton}
            whatsappLabel={heroData.whatsappLabel}
            whatsappMessage={heroData.whatsappMessage}
            whatsappSource={heroData.whatsappSource}
          />
        </div>
      </PortfolioHighlightsHero>
    </section>
  );
}
