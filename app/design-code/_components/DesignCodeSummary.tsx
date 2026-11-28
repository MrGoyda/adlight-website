// app/design-code/_components/DesignCodeSummary.tsx
// Server Component — быстрая выжимка (TL;DR), ключевые даты, цели и оглавление

import { CalendarClock, CheckCircle2, Target, Users } from "lucide-react";
import FadeIn from "@/components/ui/FadeIn";
import {
  DESIGN_CODE_KEY_FACTS,
  DESIGN_CODE_PURPOSES_AND_SCOPE,
  DESIGN_CODE_SECTIONS_UI,
} from "@/dictionaries/design-code";

const ui = DESIGN_CODE_SECTIONS_UI.summary;

export default function DesignCodeSummary() {
  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="py-16 lg:py-20 bg-white border-b border-slate-100 scroll-mt-36"
    >
      <div className="container mx-auto px-4 space-y-12">

        {/* КЛЮЧЕВЫЕ ДАТЫ, TL;DR И НОРМАТИВЫ (AI Citation & Speakable Block) */}
        <FadeIn direction="up">
          <div
            id="key-facts"
            className="rounded-3xl border border-orange-200/60 bg-gradient-to-br from-orange-50/60 via-white to-slate-50 p-6 sm:p-8 lg:p-10 shadow-[0_12px_40px_rgba(0,0,0,0.02)]"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100/80 text-orange-700 text-xs font-bold uppercase tracking-wider">
                    <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                    {ui.badge}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {ui.updatedLabel}{" "}
                    <time dateTime={ui.updatedIso} className="text-slate-800 font-bold">
                      {ui.updatedDateText}
                    </time>
                  </span>
                </div>
                <h2
                  id="overview-heading"
                  className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight"
                >
                  {ui.title}
                </h2>
              </div>
              <div
                id="transition-period"
                className="shrink-0 px-4 py-3 rounded-2xl bg-slate-950 text-white text-xs sm:text-sm font-bold"
              >
                {ui.transitionLabel}{" "}
                <time dateTime={ui.transitionIso}>{ui.transitionDateText}</time>
              </div>
            </div>

            <p
              id="summary-tldr"
              className="p-4 sm:p-5 rounded-2xl bg-white/90 border border-orange-200/50 text-sm text-slate-700 leading-relaxed mb-6"
            >
              <strong className="text-slate-950">{ui.tldrPrefix}</strong> {ui.tldrText}
            </p>

            <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DESIGN_CODE_KEY_FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="p-5 rounded-2xl bg-white border border-slate-200/70 flex flex-col justify-between"
                >
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                      {fact.label}
                    </dt>
                    <dd className="text-base font-black text-slate-950 leading-snug mb-2">
                      {fact.isoDate ? (
                        <time dateTime={fact.isoDate}>{fact.value}</time>
                      ) : (
                        fact.value
                      )}
                    </dd>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{fact.note}</p>
                </div>
              ))}
            </dl>
          </div>
        </FadeIn>

        {/* ЗАЧЕМ ВВЕЛИ И КОГО КАСАЕТСЯ */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <FadeIn direction="up" delay={100} className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200/60 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200/40 flex items-center justify-center text-orange-600">
                  <Target className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-slate-950 tracking-tight">
                  {DESIGN_CODE_PURPOSES_AND_SCOPE.purposesTitle}
                </h3>
              </div>
              <ul className="grid sm:grid-cols-2 gap-4 list-none">
                {DESIGN_CODE_PURPOSES_AND_SCOPE.purposes.map((item) => (
                  <li
                    key={item.title}
                    className="p-4 rounded-2xl bg-white border border-slate-200/60"
                  >
                    <h4 className="text-sm font-bold text-slate-950 mb-1.5">{item.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn direction="up" delay={150} className="lg:col-span-5">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(0,0,0,0.02)] h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-700">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-slate-950 tracking-tight">
                  {DESIGN_CODE_PURPOSES_AND_SCOPE.scopeTitle}
                </h3>
              </div>
              <ul className="space-y-4 list-none">
                {DESIGN_CODE_PURPOSES_AND_SCOPE.scopeItems.map((text) => (
                  <li key={text} className="flex items-start gap-3 text-sm text-slate-600 leading-relaxed">
                    <CheckCircle2
                      className="w-5 h-5 text-orange-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
