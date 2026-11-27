import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Calculator,
  Clock,
  ChevronRight,
  Instagram,
  Banknote,
} from "lucide-react";

import { SITE_LINKS } from "@/config/site";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { formatPortfolioPrice, getPortfolioCategoryLabel } from "@/lib/portfolioUtils";
import {
  PORTFOLIO_CATEGORY_SERVICE_MAP,
  PORTFOLIO_DICT,
} from "@/dictionaries/portfolio";
import VideoModalWrapper from "@/components/VideoModalWrapper";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";
import InstagramVisitorOffer from "../../_components/InstagramVisitorOffer";

interface CaseHeroProps {
  project: PublicPortfolioProject;
  pageUrl: string;
}

function formatCaseDate(isoDate: string, fallbackYear: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return `${fallbackYear} ${PORTFOLIO_DICT.caseDetails.yearSuffix}`;
  }
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function CaseHero({ project, pageUrl }: CaseHeroProps) {
  const formattedPrice = formatPortfolioPrice(project);

  return (
    <section className="relative py-8 sm:py-10 lg:py-12 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] opacity-40 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50/10 via-white/80 to-slate-50/50 pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <InstagramVisitorOffer projectTitle={project.title} />

        {/* Хлебные крошки */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-slate-500 text-xs font-semibold mb-5"
        >
          <Link href="/" className="hover:text-slate-900 transition">
            {PORTFOLIO_DICT.breadcrumbs.home}
          </Link>
          <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 text-slate-400" />
          <Link href="/portfolio" className="hover:text-slate-900 transition">
            {PORTFOLIO_DICT.breadcrumbs.current}
          </Link>
          <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 text-slate-400" />
          <span
            aria-current="page"
            className="text-orange-600 font-extrabold truncate max-w-[240px]"
          >
            {project.title}
          </span>
        </nav>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Левая колонка */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex flex-wrap gap-2 mb-4">
              {project.categories.map((catId) => {
                const catMeta = PORTFOLIO_CATEGORY_SERVICE_MAP[catId];
                const catLabel = getPortfolioCategoryLabel(catId, catId);
                const catHref = catMeta?.href || SITE_LINKS.services.root;
                return (
                  <Link
                    key={catId}
                    href={catHref}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 hover:border-orange-300 hover:text-orange-600 text-slate-600 text-xs font-black uppercase tracking-wider shadow-2xs transition-colors"
                  >
                    {catLabel}
                  </Link>
                );
              })}
            </div>

            <h1 className="text-3xl sm:text-5xl xl:text-[52px] font-black text-slate-950 mb-5 leading-[1.08] tracking-tight">
              {project.title}
            </h1>

            <div className="flex flex-wrap gap-y-3 gap-x-6 text-slate-600 text-sm font-bold mb-6 border-b border-slate-200/60 pb-5">
              {project.location && (
                <div className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="w-4 h-4 text-orange-600" />
                  <span className="text-slate-700">{project.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar aria-hidden="true" className="w-4 h-4 text-orange-600" />
                <time dateTime={project.date} className="text-slate-700">
                  {formatCaseDate(project.date, project.year)}
                </time>
              </div>
              {project.completionTime && (
                <div className="flex items-center gap-2">
                  <Clock aria-hidden="true" className="w-4 h-4 text-orange-600" />
                  <span className="text-slate-700">{project.completionTime}</span>
                </div>
              )}
              {formattedPrice && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-orange-50 border border-orange-200/70 text-orange-700">
                  <Banknote aria-hidden="true" className="w-4 h-4 text-orange-600" />
                  <span className="font-black">{formattedPrice}</span>
                </div>
              )}
            </div>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium mb-6">
              {project.description}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <TrackedWhatsAppButton
                label={PORTFOLIO_DICT.caseDetails.heroWhatsappCta}
                message={`Здравствуйте! Смотрю кейс «${project.title}» (${pageUrl}), хочу узнать стоимость похожего проекта.`}
                source={`Кейс Hero: ${project.title}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold shadow-md shadow-emerald-950/10 transition-colors cursor-pointer"
              />

              <Link
                href={SITE_LINKS.calculator}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-extrabold shadow-xs transition-colors"
              >
                <Calculator aria-hidden="true" className="w-4 h-4 text-orange-600" />
                <span>{PORTFOLIO_DICT.caseDetails.heroCalculatorCta}</span>
              </Link>

              {project.videoUrl && <VideoModalWrapper videoUrl={project.videoUrl} />}

              {project.instagramUrl && (
                <a
                  href={project.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-3 pl-2 pr-5 py-1.5 bg-gradient-to-r from-pink-50 to-orange-50 hover:from-pink-100 hover:to-orange-100 border border-pink-200/80 text-slate-800 rounded-full shadow-xs transition-all"
                >
                  <div className="w-9 h-9 bg-gradient-to-tr from-pink-600 to-orange-500 rounded-full flex items-center justify-center shadow-md shadow-pink-500/15 group-hover:scale-105 transition-transform">
                    <Instagram aria-hidden="true" className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-extrabold text-xs sm:text-sm tracking-wide">
                    {project.instagramCtaText ||
                      PORTFOLIO_DICT.caseDetails.instagramFallbackCta}
                  </span>
                </a>
              )}
            </div>
          </div>

          {/* Правая колонка: Фото */}
          <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-square rounded-4xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xl shadow-slate-200/40 group">
            <Image
              src={project.image}
              alt={project.seoAlt || project.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
}
