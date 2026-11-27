"use client";

import Link from "next/link";
import Image from "next/image";
import { Instagram, ArrowUpRight, Sparkles, Video, CheckCircle2 } from "lucide-react";
import { COMPANY_NAP } from "@/dictionaries/common";
import { trackClientConversion } from "@/lib/clientAnalytics";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";

export default function InstagramShowcaseSection({
  reelsProjects = [],
}: {
  reelsProjects?: PublicPortfolioProject[];
}) {
  const highlights = reelsProjects.slice(0, 3);

  return (
    <section className="py-16 lg:py-20 bg-white border-t border-slate-200/60 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="rounded-[32px] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-8 sm:p-12 lg:p-14 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-pink-600/20 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-orange-500/20 blur-[100px] rounded-full pointer-events-none" />

          <div className="grid lg:grid-cols-12 gap-10 items-center relative z-10">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-pink-300 text-xs font-black uppercase tracking-wider">
                <Instagram className="w-3.5 h-3.5" /> Живой бэкстейдж ADLight
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-[1.08] tracking-tight">
                Смотрите наши монтажи{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-orange-400 to-amber-300">
                  в Instagram Reels
                </span>
              </h2>

              <p className="text-slate-300 text-base sm:text-lg font-medium leading-relaxed max-w-xl">
                Показываем реальные процессы из цеха в Астане: сборку букв из жидкого акрила, ночные тесты яркости, разборы дизайн-кода и живые бюджеты проектов.
              </p>

              <ul className="space-y-2.5 text-sm text-slate-200 font-semibold">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
                  Ночные видеоотчёты с объектов без фильтров и рендера
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
                  Разборы ошибок предпринимателей при согласовании вывесок
                </li>
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`${COMPANY_NAP.socials.instagram}?utm_source=adlight_site&utm_medium=home_section`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackClientConversion("click_instagram", {
                      page_location: typeof window !== "undefined" ? window.location.href : "",
                      form_name: "Home Instagram Showcase",
                    })
                  }
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 to-orange-500 hover:from-pink-500 hover:to-orange-400 text-white text-sm font-black uppercase tracking-wider shadow-lg shadow-pink-600/20 transition-all"
                >
                  <Instagram className="w-4 h-4" />
                  Перейти в Instagram
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-bold transition-all"
                >
                  <Sparkles className="w-4 h-4 text-orange-400" />
                  Смотреть сметы в портфолио
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {highlights.length > 0 ? (
                highlights.map((proj) => (
                  <Link
                    key={proj.id}
                    href={proj.instagramUrl || `/portfolio/${proj.slug}`}
                    target={proj.instagramUrl ? "_blank" : undefined}
                    rel={proj.instagramUrl ? "noopener noreferrer" : undefined}
                    className="group relative aspect-[9/14] rounded-2xl overflow-hidden border border-white/15 bg-slate-800 block"
                  >
                    <Image
                      src={proj.image}
                      alt={proj.seoAlt || proj.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 220px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur text-white text-[10px] font-bold flex items-center gap-1">
                      <Video className="w-3 h-3 text-pink-400" /> Reels
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="text-xs font-black text-white line-clamp-1 group-hover:text-orange-300 transition-colors">
                        {proj.title}
                      </div>
                      <div className="text-[10px] text-slate-300 mt-0.5 line-clamp-1">
                        {proj.completionTime || "Астана"}
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                [
                  { label: "Сборка в цеху", sub: "Жидкий акрил и ЧПУ" },
                  { label: "Ночной монтаж", sub: "Тест яркости LED" },
                  { label: "Дизайн-код", sub: "Согласование фасада" },
                ].map((card, i) => (
                  <a
                    key={i}
                    href={`${COMPANY_NAP.socials.instagram}?utm_source=adlight_site&utm_medium=home_card_${i + 1}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative aspect-[9/14] rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-b from-slate-800 to-slate-900 p-5 flex flex-col justify-between hover:border-pink-400/50 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-600 to-orange-500 flex items-center justify-center text-white">
                      <Instagram className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-black text-white group-hover:text-orange-300 transition-colors">
                        {card.label}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">{card.sub}</div>
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
