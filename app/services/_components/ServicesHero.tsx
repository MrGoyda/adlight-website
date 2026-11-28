// app/services/_components/ServicesHero.tsx

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SITE_CONTACTS, SITE_FACTS, SITE_LINKS } from "@/config/site";
import { CATALOG_SERVICES } from "@/dictionaries/services/catalog-services";
import { SERVICES_CATALOG_UI } from "@/dictionaries/services/catalog-ui";
import ServicesConsultationButton from "./ServicesConsultationButton";
import ServicesHeroShowcase from "./ServicesHeroShowcase";

const SHOWCASE_SLIDE_LINKS: string[][] = [
  [
    SITE_LINKS.services.volumeLetters,
    SITE_LINKS.services.neon,
    SITE_LINKS.designCode,
  ],
  [
    SITE_LINKS.services.lightboxes,
    SITE_LINKS.services.interior,
    SITE_LINKS.services.facadeDecoration,
  ],
  [
    SITE_LINKS.services.exhibitionStands,
    SITE_LINKS.services.brandingCars,
    SITE_LINKS.services.signboardRepair,
  ],
];

export default function ServicesHero() {
  const t = SERVICES_CATALOG_UI.hero;
  const allItems = CATALOG_SERVICES.flatMap((group) => group.items);
  const slides = SHOWCASE_SLIDE_LINKS.map((groupLinks) =>
    groupLinks
      .map((href) => allItems.find((item) => item.link === href))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
  ).filter((slide) => slide.length > 0);

  return (
    <section className="relative pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20 overflow-hidden border-b border-slate-200/70 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(226,232,240,0.65),rgba(248,250,252,0.5)_45%,rgba(255,255,255,1)_100%)]">
      <div className="container mx-auto px-4 relative z-10">
        {/* BREADCRUMBS */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 select-none">
            <li>
              <Link
                href={SITE_LINKS.home}
                className="hover:text-slate-900 transition-colors font-medium"
              >
                {SERVICES_CATALOG_UI.breadcrumbs.home}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </li>
            <li>
              <span aria-current="page" className="text-slate-700 font-semibold">
                {SERVICES_CATALOG_UI.breadcrumbs.services}
              </span>
            </li>
          </ol>
        </nav>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Левая колонка */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 text-left">
            <div className="inline-flex">
              <span className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-xs font-black uppercase tracking-wider text-orange-600 select-none">
                {t.badge}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl xl:text-[56px] font-black text-slate-950 leading-[1.08] tracking-tight">
              {t.titlePart1}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                {t.titleAccent}
              </span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-lg max-w-xl leading-relaxed font-medium">
              {t.subtitle}
            </p>

            {/* Навигация по категориям без лишних иконок */}
            <nav aria-label="Категории услуг" className="flex flex-wrap gap-2 pt-1">
              {CATALOG_SERVICES.map((group) => (
                <a
                  key={group.id}
                  href={`#${group.id}`}
                  className="px-4 py-2 rounded-full bg-white border border-slate-200/90 hover:border-orange-500/40 hover:text-orange-600 transition-colors text-slate-800 text-xs font-black uppercase tracking-wider shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                >
                  {group.anchorLabel}
                  <span className="ml-1.5 text-slate-400 font-bold">
                    {group.items.length}
                  </span>
                </a>
              ))}
            </nav>

            {/* Основные целевые действия */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ServicesConsultationButton
                label="Получить консультацию"
                source="Услуги Hero: Консультация"
              />
              <Link
                href={SITE_LINKS.portfolio}
                className="inline-flex items-center px-6 py-3.5 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-slate-800 text-sm font-bold shadow-2xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                Смотреть портфолио
              </Link>
            </div>
          </div>

          {/* Правая колонка — живая мини-витрина популярных услуг с плавной сменой */}
          <div className="lg:col-span-5">
            <ServicesHeroShowcase
              slides={slides}
              workshopAddress={SITE_CONTACTS.address}
              leadTimeDays={SITE_FACTS.minLeadTimeDays}
              warrantyMonths={SITE_FACTS.warrantyMonths}
              totalCount={allItems.length}
              firstGroupId={CATALOG_SERVICES[0].id}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
