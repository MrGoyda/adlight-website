// app/services/_components/ServicesGrid.tsx

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATALOG_SERVICES } from "@/dictionaries/services/catalog-services";
import { SERVICES_CATALOG_UI } from "@/dictionaries/services/catalog-ui";

export default function ServicesGrid() {
  return (
    <div className="container mx-auto px-4 py-14 lg:py-20 bg-white">
      {CATALOG_SERVICES.map((group, idx) => (
        <section
          key={group.id}
          id={group.id}
          aria-labelledby={`cat-${group.id}`}
          className="mb-16 lg:mb-20 last:mb-0 scroll-mt-28"
        >
          {/* Category Header без лишних иконок + видимый SEO-подзаголовок */}
          <div className="mb-6 sm:mb-8 border-b border-slate-200/70 pb-5 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-black tracking-wider">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h2
                  id={`cat-${group.id}`}
                  className="text-2xl md:text-3xl font-black text-slate-950 tracking-tight"
                >
                  {group.category}
                </h2>
              </div>
              <span
                aria-hidden="true"
                className="sm:hidden text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0"
              >
                Листайте →
              </span>
            </div>
            <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed font-medium">
              {group.seoSubtitle}
            </p>
          </div>

          {/* Cards Grid: на мобилке удобный snap-скролл от края до края, на >=sm сетка */}
          <ul className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-pl-4 -mx-4 px-4 pb-3 sm:mx-0 sm:px-0 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {group.items.map((item) => (
              <li
                key={item.link}
                className="group relative flex flex-col min-w-0 shrink-0 w-[78vw] max-w-[320px] sm:w-auto sm:max-w-none snap-start sm:snap-align-none rounded-3xl bg-white border border-slate-200/80 hover:border-orange-500/30 shadow-xs hover:shadow-xl hover:shadow-slate-200/60 hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-200 overflow-hidden"
              >
                <Link
                  href={item.link}
                  aria-label={`${item.title} — ${item.price}. Перейти к услуге`}
                  className="flex flex-col flex-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-inset rounded-3xl"
                >
                  {/* Image wrapper во всю ширину карточки */}
                  <div className="relative w-full aspect-[16/10] shrink-0 bg-slate-100 overflow-hidden">
                    <Image
                      src={item.image}
                      fill
                      sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      alt={
                        item.imageAlt ||
                        SERVICES_CATALOG_UI.grid.serviceAltTemplate.replace(
                          "{title}",
                          item.title
                        )
                      }
                      loading={idx === 0 ? undefined : "lazy"}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent pointer-events-none"
                    />

                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-white text-slate-950 text-xs font-black shadow-xs">
                      {item.price}
                    </span>

                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 text-slate-900 flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-[transform,opacity] duration-200 shadow-sm"
                    >
                      <ArrowUpRight className="w-4 h-4 text-orange-600" />
                    </span>
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-600 border border-slate-200/50 select-none"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <h3 className="text-lg sm:text-xl font-black text-slate-950 group-hover:text-orange-600 transition-colors tracking-tight leading-snug mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-bold uppercase tracking-wider text-orange-600 group-hover:text-orange-700 transition-colors">
                      <span>{SERVICES_CATALOG_UI.grid.moreBtn}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
