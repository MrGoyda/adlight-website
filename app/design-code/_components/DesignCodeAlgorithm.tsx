// app/design-code/_components/DesignCodeAlgorithm.tsx
// Server Component — Пошаговый алгоритм согласования, сводная таблица сроков, штрафы и чек-лист

import { AlertTriangle, CheckSquare, ClipboardCheck, FileCheck2 } from "lucide-react";
import { cn } from "@/lib/utils";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeader from "./SectionHeader";
import {
  DESIGN_CODE_ALGORITHM_STEPS,
  DESIGN_CODE_CHECKLIST,
  DESIGN_CODE_DEADLINES_TABLE,
  DESIGN_CODE_PENALTIES,
  DESIGN_CODE_SECTIONS_UI,
} from "@/dictionaries/design-code";

const ui = DESIGN_CODE_SECTIONS_UI.algorithm;

export default function DesignCodeAlgorithm() {
  return (
    <section
      id="algorithm"
      aria-labelledby="algorithm-heading"
      className="py-20 bg-white border-t border-slate-100 scroll-mt-20"
    >
      <div className="container mx-auto px-4 space-y-16 lg:space-y-20">
        {/* ПОШАГОВЫЙ АЛГОРИТМ СОГЛАСОВАНИЯ */}
        <div>
          <SectionHeader
            badge={ui.badge}
            badgeIcon={<FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />}
            title={ui.title}
            titleId="algorithm-heading"
            subtitle={ui.subtitle}
          />

          <ol className="space-y-5 max-w-4xl mx-auto list-none">
            {DESIGN_CODE_ALGORITHM_STEPS.map((item, idx) => (
              <FadeIn key={item.step} direction="up" delay={idx * 60} as="li">
                <article className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/80 hover:border-orange-200 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-4">
                      <span className="w-11 h-11 rounded-2xl bg-slate-950 text-white font-black text-sm flex items-center justify-center shrink-0">
                        {item.step}
                      </span>
                      <h3 className="text-xl font-black text-slate-950 tracking-tight">
                        {item.title}
                      </h3>
                    </div>
                    <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-orange-50 border border-orange-200/50 text-orange-700 text-xs font-bold">
                      {item.term}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 font-medium mb-4 leading-relaxed">
                    {item.desc}
                  </p>
                  <ul className="space-y-2 list-none">
                    {item.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </FadeIn>
            ))}
          </ol>
        </div>

        {/* СВОДНАЯ ТАБЛИЦА СРОКОВ РАССМОТРЕНИЯ (Featured Snippets / AI Citation) */}
        <FadeIn direction="up">
          <div id="deadlines-table" className="max-w-5xl mx-auto scroll-mt-24">
            <h3 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight mb-5 text-center">
              {ui.deadlinesTitle}
            </h3>
            <div
              className="overflow-x-auto rounded-2xl border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
              role="region"
              aria-label={ui.deadlinesTitle}
            >
              <table
                className="w-full text-sm border-collapse min-w-[640px]"
                itemScope
                itemType="https://schema.org/Table"
              >
                <caption itemProp="name" className="sr-only">{ui.deadlinesTitle}</caption>
                <thead>
                  <tr className="bg-slate-950 text-white">
                    <th scope="col" className="text-left px-5 py-3.5 font-semibold text-xs uppercase tracking-wider">
                      {ui.deadlinesCols.objectType}
                    </th>
                    <th scope="col" className="text-left px-5 py-3.5 font-semibold text-xs uppercase tracking-wider">
                      {ui.deadlinesCols.where}
                    </th>
                    <th scope="col" className="text-left px-5 py-3.5 font-semibold text-xs uppercase tracking-wider whitespace-nowrap">
                      {ui.deadlinesCols.term}
                    </th>
                    <th scope="col" className="text-left px-5 py-3.5 font-semibold text-xs uppercase tracking-wider">
                      {ui.deadlinesCols.note}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {DESIGN_CODE_DEADLINES_TABLE.map((row, idx) => (
                    <tr
                      key={row.objectType}
                      className={cn(
                        "border-t border-slate-100",
                        idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                      )}
                    >
                      <td className="px-5 py-3.5 font-bold text-slate-900">{row.objectType}</td>
                      <td className="px-5 py-3.5 text-slate-600">{row.whereToSubmit}</td>
                      <td className="px-5 py-3.5 font-bold text-orange-600 whitespace-nowrap">
                        {row.reviewTerm}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 leading-relaxed">
                        {row.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </FadeIn>

        {/* ОТВЕТСТВЕННОСТЬ И ШТРАФЫ + БЫСТРЫЙ ЧЕК-ЛИСТ */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <FadeIn direction="up" className="lg:col-span-6">
            <div
              id="penalties"
              className="p-7 sm:p-8 rounded-3xl bg-red-50/40 border border-red-200/60 scroll-mt-24 h-full"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-black text-slate-950 tracking-tight">
                  {DESIGN_CODE_PENALTIES.title}
                </h3>
              </div>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                {DESIGN_CODE_PENALTIES.subtitle}
              </p>
              <ul className="space-y-4 list-none">
                {DESIGN_CODE_PENALTIES.items.map((item) => (
                  <li key={item.title} className="p-4 rounded-2xl bg-white border border-red-100">
                    <h4 className="text-sm font-bold text-slate-950 mb-1">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn direction="up" delay={100} className="lg:col-span-6">
            <div
              id="checklist"
              className="p-7 sm:p-8 rounded-3xl bg-slate-950 text-white scroll-mt-24 h-full"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 id="checklist-heading" className="text-2xl font-black tracking-tight">
                  {ui.checklistTitle}
                </h3>
              </div>
              <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                {ui.checklistSubtitle}
              </p>
              <ol className="space-y-3.5 list-none">
                {DESIGN_CODE_CHECKLIST.map((point, idx) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-slate-100 leading-relaxed">
                    <CheckSquare
                      className="w-5 h-5 text-orange-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-orange-300 mr-1.5">{idx + 1}.</strong>
                      {point}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
