// app/services/_components/ServicesStandards.tsx

import Link from "next/link";
import { SITE_CONTACTS, SITE_FACTS, SITE_LINKS } from "@/config/site";
import { COMMON_STEPS } from "@/dictionaries/common";

const PRODUCTION_METRICS = [
  {
    value: `с ${SITE_FACTS.foundedYear} г.`,
    label: "Опыт на рынке",
    detail: `Работаем в ${SITE_CONTACTS.locality}`,
  },
  {
    value: SITE_CONTACTS.address,
    label: "Собственный ЧПУ-цех",
    detail: "Производство без посредников",
  },
  {
    value: `от ${SITE_FACTS.minLeadTimeDays} дней`,
    label: "Срок изготовления",
    detail: "Фиксируется в договоре",
  },
  {
    value: `до ${SITE_FACTS.warrantyMonths} мес.`,
    label: "Официальная гарантия",
    detail: "На конструкцию и электрику",
  },
];

export default function ServicesStandards() {
  return (
    <section
      aria-labelledby="services-standards-heading"
      className="py-14 lg:py-20 bg-white border-t border-slate-200/70"
    >
      <div className="container mx-auto px-4 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider">
              Производство под ключ
            </span>
            <h2
              id="services-standards-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight"
            >
              Как мы изготавливаем и монтируем вывески в {SITE_CONTACTS.locality}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-medium">
              Весь цикл — от бесплатного замера и 3D-макета до ЧПУ-сборки, согласования и монтажа — выполняем силами собственного цеха.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0 text-xs font-black">
            <Link
              href={SITE_LINKS.designCode}
              className="px-4 py-2.5 rounded-full bg-slate-50 border border-slate-200 hover:border-orange-500/40 hover:text-orange-600 text-slate-800 transition-colors"
            >
              Согласование по Дизайн-коду
            </Link>
            <Link
              href={SITE_LINKS.portfolio}
              className="px-4 py-2.5 rounded-full bg-slate-50 border border-slate-200 hover:border-orange-500/40 hover:text-orange-600 text-slate-800 transition-colors"
            >
              Портфолио работ
            </Link>
          </div>
        </div>

        {/* 4 ключевых факта (на мобилке горизонтальный snap-скролл) */}
        <ul className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-pl-4 -mx-4 px-4 pb-2 sm:mx-0 sm:px-0 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {PRODUCTION_METRICS.map((metric) => (
            <li
              key={metric.label}
              className="shrink-0 w-[72vw] max-w-[280px] sm:w-auto sm:max-w-none snap-start sm:snap-align-none rounded-2xl bg-slate-50/80 border border-slate-200/80 p-5 space-y-1.5"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {metric.label}
              </p>
              <p className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                {metric.value}
              </p>
              <p className="text-xs text-slate-600 font-medium">
                {metric.detail}
              </p>
            </li>
          ))}
        </ul>

        {/* 5 этапов работы из единого словаря COMMON_STEPS (на мобилке горизонтальный snap-скролл) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">
              Этапы работы по заказу
            </h3>
            <span
              aria-hidden="true"
              className="sm:hidden text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0"
            >
              Листайте →
            </span>
          </div>
          <ol className="flex sm:grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-pl-4 -mx-4 px-4 pb-2 sm:mx-0 sm:px-0 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {COMMON_STEPS.map((item) => (
              <li
                key={item.step}
                className="shrink-0 w-[68vw] max-w-[260px] sm:w-auto sm:max-w-none snap-start sm:snap-align-none rounded-2xl bg-white border border-slate-200/80 p-5 space-y-2 shadow-2xs"
              >
                <span className="inline-block text-xs font-black text-orange-600">
                  {item.step}
                </span>
                <p className="text-base font-black text-slate-950">
                  {item.title}
                </p>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
