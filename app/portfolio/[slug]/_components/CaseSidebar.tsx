import Link from "next/link";
import { Info, Layers, Hammer, Zap, ShieldCheck, Tag } from "lucide-react";

import { SITE_LINKS } from "@/config/site";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import {
  PORTFOLIO_CATEGORY_SERVICE_MAP,
  PORTFOLIO_DICT,
} from "@/dictionaries/portfolio";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";

interface CaseSidebarProps {
  project: PublicPortfolioProject;
  primaryServiceHref: string;
  primaryServiceLabel: string;
}

export function CaseSidebar({
  project,
  primaryServiceHref,
  primaryServiceLabel,
}: CaseSidebarProps) {
  const hasInteriorOrStands =
    project.categories.includes("interior") ||
    project.categories.includes("stands");
  const hasFacadeCategory = project.categories.some(
    (cat) => PORTFOLIO_CATEGORY_SERVICE_MAP[cat]?.isFacade
  );
  const contextCard =
    hasFacadeCategory && !hasInteriorOrStands
      ? PORTFOLIO_DICT.caseDetails.contextCard.facadeDesignCode
      : project.categories.includes("stands")
      ? PORTFOLIO_DICT.caseDetails.contextCard.stands
      : PORTFOLIO_DICT.caseDetails.contextCard.interior;

  const specRows = [
    {
      label: PORTFOLIO_DICT.caseDetails.specs.face,
      value: project.techSpecs.face,
      icon: Layers,
      accent: false,
    },
    {
      label: PORTFOLIO_DICT.caseDetails.specs.body,
      value: project.techSpecs.body,
      icon: Hammer,
      accent: false,
    },
    {
      label: PORTFOLIO_DICT.caseDetails.specs.light,
      value: project.techSpecs.light,
      icon: Zap,
      accent: false,
    },
    {
      label: PORTFOLIO_DICT.caseDetails.specs.warranty,
      value:
        project.techSpecs.warranty ||
        PORTFOLIO_DICT.caseDetails.specs.defaultWarranty,
      icon: ShieldCheck,
      accent: true,
    },
  ];

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-32 space-y-6">
      <div className="bg-white border border-slate-200 shadow-md shadow-slate-100/60 rounded-4xl p-7 sm:p-8">
        <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
          <Info aria-hidden="true" className="w-5 h-5 text-orange-600" />
          {PORTFOLIO_DICT.caseDetails.specs.title}
        </h2>

        <dl className="space-y-5">
          <div className="flex gap-4 items-start">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shrink-0">
              <Tag aria-hidden="true" className="w-5 h-5" />
            </div>
            <div>
              <dt className="text-[10px] text-slate-500 uppercase font-black tracking-wider mb-0.5">
                {PORTFOLIO_DICT.caseDetails.specs.serviceLabel}
              </dt>
              <dd className="text-sm font-extrabold leading-snug">
                <Link
                  href={primaryServiceHref}
                  className="text-orange-600 hover:text-orange-700 hover:underline transition-colors"
                >
                  {primaryServiceLabel} →
                </Link>
              </dd>
            </div>
          </div>

          {specRows.map((row) => {
            const Icon = row.icon;
            return (
              <div key={row.label} className="flex gap-4 items-start">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    row.accent
                      ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                      : "bg-slate-50 border-slate-100 text-slate-400"
                  }`}
                >
                  <Icon aria-hidden="true" className="w-5 h-5" />
                </div>
                <div>
                  <dt
                    className={`text-[10px] uppercase font-black tracking-wider mb-0.5 ${
                      row.accent ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {row.label}
                  </dt>
                  <dd
                    className={`text-sm leading-snug ${
                      row.accent
                        ? "text-emerald-700 font-black"
                        : "text-slate-800 font-extrabold"
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <Link
            href={SITE_LINKS.calculator}
            className="text-xs font-extrabold text-slate-700 hover:text-orange-600 transition-colors"
          >
            {PORTFOLIO_DICT.caseDetails.specs.pricingLinkLabel}
          </Link>
        </div>
      </div>

      {/* Адаптивный блок ценности (Дизайн-код для фасадов / Интерьер / Стенды) */}
      <div className="bg-orange-50/70 border border-orange-200/70 rounded-3xl p-6 space-y-2">
        <span className="inline-block text-[10px] font-black uppercase tracking-wider text-orange-700">
          {contextCard.badge}
        </span>
        <h3 className="text-base font-black text-slate-900 leading-snug">
          {contextCard.title}
        </h3>
        <p className="text-xs font-medium text-slate-700 leading-relaxed">
          {contextCard.desc}
        </p>
        <Link
          href={contextCard.href}
          className="inline-block pt-1 text-xs font-extrabold text-orange-700 hover:text-orange-800 hover:underline"
        >
          {contextCard.linkLabel}
        </Link>
      </div>

      <div className="bg-white border border-slate-200/80 shadow-xs rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-sm text-orange-600 font-extrabold shrink-0">
            AD
          </div>
          <div className="text-left">
            <p className="text-slate-900 font-black text-sm mb-1">
              {PORTFOLIO_DICT.caseDetails.questions.title}
            </p>
            <TrackedWhatsAppButton
              label={PORTFOLIO_DICT.caseDetails.questions.whatsapp}
              message={`Здравствуйте! Смотрю кейс «${project.title}» в портфолио, хочу уточнить детали и стоимость.`}
              source={`Кейс Сайдбар: ${project.title}`}
              className="text-emerald-700 text-xs font-bold hover:underline cursor-pointer"
            />
          </div>
        </div>
        <p className="text-[11px] font-bold text-slate-500 border-t border-slate-100 pt-3">
          {PORTFOLIO_DICT.caseDetails.trustBadge}
        </p>
      </div>
    </aside>
  );
}
