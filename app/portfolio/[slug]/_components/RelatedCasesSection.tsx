import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";

import { SITE_CONTACTS, SITE_LINKS } from "@/config/site";
import type { RelatedPortfolioCard } from "@/lib/portfolioDb";
import {
  formatPortfolioPrice,
  getPortfolioCategoryLabel,
  getPrimaryCategoryId,
} from "@/lib/portfolioUtils";
import { PORTFOLIO_DICT } from "@/dictionaries/portfolio";

interface RelatedCasesSectionProps {
  projects: RelatedPortfolioCard[];
}

export function RelatedCasesSection({ projects }: RelatedCasesSectionProps) {
  if (projects.length === 0) return null;

  return (
    <section
      aria-labelledby="related-cases-heading"
      className="py-14 lg:py-20 bg-slate-50 border-t border-slate-200/80"
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-10">
          <div className="text-left">
            <h2
              id="related-cases-heading"
              className="text-2xl sm:text-3xl font-black text-slate-900 mb-2"
            >
              {PORTFOLIO_DICT.caseDetails.related.title}
            </h2>
            <p className="text-slate-600 font-semibold">
              {PORTFOLIO_DICT.caseDetails.related.subtitle}
            </p>
          </div>
          <Link
            href={SITE_LINKS.portfolio}
            className="hidden md:flex items-center gap-2 text-orange-600 font-black hover:text-orange-700 transition"
          >
            {PORTFOLIO_DICT.caseDetails.related.button}{" "}
            <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </Link>
        </div>

        <ul className="grid md:grid-cols-3 gap-8">
          {projects.map((p) => {
            const primaryCatId = getPrimaryCategoryId(p.categories);
            const primaryCatLabel = getPortfolioCategoryLabel(primaryCatId);
            const priceText = formatPortfolioPrice(p);
            const locationText = p.location || SITE_CONTACTS.locality;

            return (
              <li key={p.id}>
                <Link
                  href={`/portfolio/${p.slug}`}
                  aria-label={`${p.title} — ${primaryCatLabel}${priceText ? `, ${priceText}` : ""}, ${locationText}. Смотреть кейс`}
                  className="group relative flex flex-col gap-4 cursor-pointer rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-4"
                >
                  <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs group-hover:shadow-md group-hover:border-orange-500/20 transition-all duration-300">
                    <Image
                      src={p.image}
                      alt={p.seoAlt || p.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-950/25 via-transparent to-transparent pointer-events-none" />

                    <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-white/95 border border-slate-200/80 text-[10px] font-black uppercase tracking-wider text-slate-700 shadow-xs truncate">
                        {primaryCatLabel}
                      </span>
                      {priceText && (
                        <span className="px-2.5 py-1 rounded-lg bg-orange-600 text-white text-[11px] font-black shadow-xs shrink-0">
                          {priceText}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="px-2 text-left space-y-1.5">
                    <h3 className="text-xl font-black text-slate-900 group-hover:text-orange-600 transition-colors leading-tight line-clamp-1">
                      {p.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-bold">
                      <span className="inline-flex items-center gap-1 min-w-0">
                        <MapPin
                          aria-hidden="true"
                          className="w-3.5 h-3.5 text-orange-600 shrink-0"
                        />
                        <span className="truncate">{locationText}</span>
                      </span>
                      {p.completionTime && (
                        <span className="inline-flex items-center gap-1 shrink-0 text-slate-600">
                          <Clock
                            aria-hidden="true"
                            className="w-3.5 h-3.5 text-slate-400 shrink-0"
                          />
                          {p.completionTime}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 text-center md:hidden">
          <Link
            href={SITE_LINKS.portfolio}
            className="inline-flex items-center gap-2 text-white font-black bg-gradient-to-r from-orange-600 to-red-600 px-6 py-3.5 rounded-xl shadow-md"
          >
            {PORTFOLIO_DICT.caseDetails.related.button}{" "}
            <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
