// app/design-code/_components/DesignCodeFAQ.tsx
// Server Component — FAQ по Дизайн-коду Астаны (синхронизирован с FAQPage JSON-LD) и официальные источники

import { BookOpenCheck, ChevronDown, ExternalLink } from "lucide-react";
import FadeIn from "@/components/ui/FadeIn";
import {
  DESIGN_CODE_FAQ,
  DESIGN_CODE_SECTIONS_UI,
  DESIGN_CODE_SOURCES,
} from "@/dictionaries/design-code";

const ui = DESIGN_CODE_SECTIONS_UI.faq;

export default function DesignCodeFAQ() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 bg-white border-t border-slate-100 scroll-mt-44"
    >
      <div className="container mx-auto px-4 space-y-16">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-48 space-y-4">
            <span className="inline-block px-3.5 py-1 text-xs font-black uppercase tracking-wider text-orange-600 bg-orange-50 border border-orange-200/50 rounded-full">
              {ui.badge}
            </span>
            <h2
              id="faq-heading"
              className="text-3xl md:text-4xl font-black text-slate-950 tracking-tight leading-tight"
            >
              {ui.title}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{ui.subtitle}</p>
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            {DESIGN_CODE_FAQ.map((item, idx) => (
              <details
                key={item.question}
                open={idx === 0}
                className="group bg-slate-50/70 border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-300 open:bg-white open:border-orange-500/25 open:shadow-[0_15px_40px_rgba(15,23,42,0.04)]"
              >
                <summary className="flex items-center justify-between p-5 sm:p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-slate-100/60 transition select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
                  <span className="font-bold text-slate-950 text-base sm:text-lg group-open:text-orange-600 transition-colors pr-4">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full bg-white border border-slate-200/70 flex items-center justify-center text-slate-400 group-open:rotate-180 group-open:text-orange-600 group-open:border-orange-500/30 transition-all duration-300 ml-4 shrink-0"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-4 font-medium">
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* ОФИЦИАЛЬНЫЕ ИСТОЧНИКИ И НОРМАТИВНАЯ БАЗА */}
        <FadeIn direction="up">
          <aside
            id="sources"
            aria-labelledby="sources-heading"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200/70"
          >
            <div className="flex items-center gap-2.5 mb-5">
              <BookOpenCheck className="w-5 h-5 text-orange-600" aria-hidden="true" />
              <h3 id="sources-heading" className="text-lg font-black text-slate-950 tracking-tight">
                {ui.sourcesTitle}
              </h3>
            </div>
            <ul className="grid sm:grid-cols-2 gap-4 list-none">
              {DESIGN_CODE_SOURCES.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200/70 hover:border-orange-300 transition-colors group"
                  >
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                        {source.docType}
                      </span>
                      <span className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
                        {source.title}
                      </span>
                    </div>
                    <ExternalLink
                      className="w-4 h-4 text-slate-400 group-hover:text-orange-600 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </FadeIn>
      </div>
    </section>
  );
}
