"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { HOME_PILLARS, HOME_STANDARDS_DICT } from "@/dictionaries/home";
import { buildStandardsJsonLd } from "@/lib/standardsSchema";
import { triggerHaptic } from "@/lib/haptics";

export default function HomePainsSection() {
  const [activeId, setActiveId] = useState<number>(HOME_PILLARS[0].id);
  const standardsJsonLd = useMemo(() => buildStandardsJsonLd("standards"), []);

  return (
    <section
      id="standards"
      aria-labelledby="standards-heading"
      className="relative py-12 lg:py-16 overflow-hidden border-b border-slate-200 bg-slate-50"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(standardsJsonLd) }}
      />

      <div className="container mx-auto px-4 relative z-10 space-y-8 lg:space-y-10">
        {/* Шапка секции */}
        <div className="max-w-3xl text-left space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-wider">
            <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5 text-orange-500" />
            {HOME_STANDARDS_DICT.badge}
          </div>
          <h2
            id="standards-heading"
            className="text-2xl sm:text-4xl lg:text-[42px] font-black text-slate-950 tracking-tight leading-[1.1]"
          >
            {HOME_STANDARDS_DICT.titleLead}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
              {HOME_STANDARDS_DICT.titleAccent}
            </span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base lg:text-lg leading-relaxed font-medium">
            {HOME_STANDARDS_DICT.subtitle}
          </p>
        </div>

        {/* 2-колоночный переключатель (весь SEO/AI текст остаётся в SSR DOM) */}
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div
            role="tablist"
            aria-label="Стандарты надёжности ADLight"
            className="lg:col-span-5 flex flex-col gap-3"
          >
            {HOME_PILLARS.map((item, idx) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  id={`standard-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`standard-panel-${item.id}`}
                  onClick={() => {
                    if (isActive) return;
                    triggerHaptic("light");
                    setActiveId(item.id);
                  }}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start gap-3.5 ${
                    isActive
                      ? "bg-white border-orange-500/50 shadow-lg shadow-orange-500/5 ring-1 ring-orange-500/20"
                      : "bg-white/60 hover:bg-white border-slate-200/80"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? "bg-orange-500 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider block ${
                        isActive ? "text-orange-600" : "text-slate-500"
                      }`}
                    >
                      {item.tag}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug block mt-0.5">
                      {item.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {HOME_PILLARS.map((item) => {
              const isActive = item.id === activeId;
              return (
                <article
                  key={item.id}
                  id={`standard-panel-${item.id}`}
                  role="tabpanel"
                  aria-labelledby={`standard-tab-${item.id}`}
                  hidden={!isActive}
                  className={
                    isActive
                      ? "h-full bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col"
                      : "hidden"
                  }
                >
                  <div className="relative h-52 sm:h-64 w-full bg-slate-100">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent"
                    />
                    <span className="absolute bottom-4 left-5 px-3 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-black uppercase tracking-wider">
                      {item.tag}
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <h3 className="text-xl sm:text-2xl font-black text-slate-950 leading-tight">
                        {item.subtitle}
                      </h3>
                      <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-medium">
                        {item.desc}
                      </p>
                    </div>

                    <ul className="grid sm:grid-cols-1 gap-2.5 pt-2 border-t border-slate-100">
                      {item.points.map((pt, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-800"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="w-4 h-4 text-orange-500 shrink-0"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2">
                      <Link
                        href={item.buttonHref}
                        onClick={() => triggerHaptic("light")}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider transition-colors"
                      >
                        {item.buttonText}
                        <ArrowRight aria-hidden="true" className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
