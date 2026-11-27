import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import { SITE_CONTACTS, SITE_LINKS } from "@/config/site";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { getPortfolioCategoryLabel } from "@/lib/portfolioUtils";
import { PORTFOLIO_DICT } from "@/dictionaries/portfolio";

interface RelatedCasesSectionProps {
  projects: PublicPortfolioProject[];
}

export function RelatedCasesSection({ projects }: RelatedCasesSectionProps) {
  if (projects.length === 0) return null;

  return (
    <section className="py-14 lg:py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-10">
          <div className="text-left">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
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
            const firstCatLabel = getPortfolioCategoryLabel(p.categories[0]);
            return (
              <li key={p.id}>
                <Link
                  href={`/portfolio/${p.slug}`}
                  className="group relative flex flex-col gap-4 cursor-pointer"
                >
                  <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs group-hover:shadow-md group-hover:border-orange-500/20 transition-all duration-300">
                    <Image
                      src={p.image}
                      alt={p.seoAlt || p.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent opacity-85 group-hover:opacity-75 transition duration-500 pointer-events-none" />

                    <div className="absolute top-4 left-4 z-10 flex gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-white/95 border border-slate-200/80 text-[10px] font-black uppercase tracking-wider text-slate-700 shadow-xs">
                        {firstCatLabel}
                      </span>
                    </div>
                  </div>

                  <div className="px-2 text-left">
                    <h3 className="text-xl font-black text-slate-900 group-hover:text-orange-600 transition-colors leading-tight line-clamp-1 mb-1">
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 font-bold">
                      <MapPin
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-orange-600"
                      />
                      {p.location || SITE_CONTACTS.locality}
                    </p>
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
