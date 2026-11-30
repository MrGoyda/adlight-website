// app/services/volume-letters/_components/VolumeLettersMaterials.tsx
// Server Component — объединённый SEO/AI-блок: материалы, технологии, покраска и честное сравнение комплектаций

import {
  Box,
  Cog,
  Compass,
  Component,
  Cpu,
  Printer,
  SprayCan,
  Wrench,
} from "lucide-react";
import { VOLUME_LETTERS_MATERIALS } from "@/dictionaries/services/volume-letters";
import { cn } from "@/lib/utils";

const IconMap = {
  Box,
  Component,
  Cpu,
  Printer,
  SprayCan,
  Cog,
};

export default function VolumeLettersMaterials() {
  const data = VOLUME_LETTERS_MATERIALS;

  return (
    <section
      id="materials"
      aria-labelledby="materials-heading"
      className="py-20 lg:py-24 bg-white border-t border-slate-200/80"
    >
      <div className="container mx-auto px-4 space-y-14 min-w-0">
        {/* Заголовок и честная выжимка для людей и AI-цитирования */}
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 text-xs font-bold text-orange-600 bg-orange-50 border border-orange-200/60 rounded-full uppercase tracking-wider">
            <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
            {data.badge}
          </span>
          <h2
            id="materials-heading"
            className="text-3xl md:text-4xl font-extrabold text-slate-950 tracking-tight"
          >
            {data.title}
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-medium">
            {data.subtitle}
          </p>
        </div>

        {/* Выделенная цитата-резюме для AI Overviews и быстрой оценки заказчиком */}
        <p
          id="materials-summary"
          className="max-w-4xl mx-auto p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-sm sm:text-base text-slate-700 leading-relaxed text-center font-medium"
        >
          {data.aiSummary}
        </p>

        {/* 6 карточек материалов и технологий (горизонтальная snap-карусель на мобилке, сетка на sm+) */}
        <ul className="flex overflow-x-auto -mx-4 px-4 pb-2 gap-4 snap-x snap-mandatory hide-scrollbar sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible list-none">
          {data.cards.map((card) => {
            const Icon = IconMap[card.iconName] ?? Box;
            return (
              <li
                key={card.title}
                className="w-[82vw] max-w-[330px] shrink-0 snap-center sm:w-auto sm:max-w-none p-6 rounded-3xl bg-slate-50/70 border border-slate-200/80 flex flex-col gap-3.5"
              >
                <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-slate-950 tracking-tight leading-snug">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </li>
            );
          })}
        </ul>

        {/* Честное сравнение комплектаций (HTML Table + Schema.org/Table) */}
        <div className="max-w-5xl mx-auto space-y-6 min-w-0">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h3 className="text-2xl font-extrabold text-slate-950 tracking-tight">
              {data.tableTitle}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {data.tableSubtitle}
            </p>
          </div>

          {/* Десктопная таблица */}
          <div
            className="hidden md:block overflow-hidden bg-white border border-slate-200 shadow-sm rounded-3xl"
            role="region"
            aria-label={data.tableTitle}
          >
            <table
              className="w-full text-left border-collapse"
              itemScope
              itemType="https://schema.org/Table"
            >
              <caption itemProp="name" className="sr-only">
                {data.tableTitle}
              </caption>
              <thead>
                <tr className="bg-slate-950 text-white">
                  {data.tableHeaders.map((header) => (
                    <th
                      key={header}
                      scope="col"
                      className="px-6 py-4 text-xs font-bold uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.tableRows.map((row, idx) => (
                  <tr
                    key={row.node}
                    className={cn(
                      "transition-colors hover:bg-orange-50/30",
                      idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"
                    )}
                  >
                    <td className="px-6 py-4 text-slate-950 font-bold text-sm whitespace-nowrap">
                      {row.node}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80 font-medium">
                        {row.standard}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 border border-orange-200/60 font-semibold">
                        {row.premium}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-xs sm:text-sm leading-relaxed">
                      {row.benefit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Мобильная горизонтальная snap-карусель для таблицы */}
          <div className="flex overflow-x-auto -mx-4 px-4 pb-2 gap-4 snap-x snap-mandatory md:hidden hide-scrollbar">
            {data.tableRows.map((row) => (
              <div
                key={row.node}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm w-[82vw] max-w-[320px] snap-center flex flex-col shrink-0 justify-between"
              >
                <div>
                  <div className="text-slate-950 font-bold text-base mb-3.5 border-b border-slate-100 pb-2">
                    {row.node}
                  </div>
                  <div className="flex flex-col gap-3 mb-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider">
                        {data.mobileStandardLabel}
                      </span>
                      <span className="text-slate-700 font-semibold bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs self-start leading-relaxed">
                        {row.standard}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider">
                        {data.mobilePremiumLabel}
                      </span>
                      <span className="text-orange-700 font-bold bg-orange-50 px-2.5 py-1.5 rounded-lg border border-orange-100 text-xs self-start leading-relaxed">
                        {row.premium}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-slate-500 text-xs leading-relaxed border-t border-slate-100 pt-3 flex gap-2 items-start">
                  <Compass className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{row.benefit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
