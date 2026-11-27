import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Star,
  ExternalLink,
} from "lucide-react";

import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { PORTFOLIO_DICT } from "@/dictionaries/portfolio";
import { MapSourceIcon } from "@/components/ui/MapSourceIcon";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";

interface CaseNarrativeProps {
  project: PublicPortfolioProject;
  pageUrl: string;
  primaryServiceHref: string;
  primaryServiceLabel: string;
}

export function CaseNarrative({
  project,
  pageUrl,
  primaryServiceHref,
  primaryServiceLabel,
}: CaseNarrativeProps) {
  const storySteps = [
    project.challenge
      ? {
          title: PORTFOLIO_DICT.caseDetails.challengeTitle,
          text: project.challenge,
          highlighted: false,
        }
      : null,
    project.process
      ? {
          title: PORTFOLIO_DICT.caseDetails.processTitle,
          text: project.process,
          highlighted: false,
        }
      : null,
    project.solution
      ? {
          title: PORTFOLIO_DICT.caseDetails.solutionTitle,
          text: project.solution,
          highlighted: true,
        }
      : null,
  ].filter((step): step is NonNullable<typeof step> => Boolean(step));

  return (
    <div className="lg:col-span-8 space-y-12">
      {storySteps.map((step, idx) => (
        <div key={step.title} className="group">
          <div className="flex items-center gap-4 mb-5">
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-orange-500/10 transition-transform duration-300 group-hover:scale-105"
            >
              0{idx + 1}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">
              {step.title}
            </h2>
          </div>

          {step.highlighted ? (
            <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs hover:border-orange-500/20 transition duration-300">
              <p className="text-slate-700 text-base sm:text-lg leading-relaxed font-semibold">
                {step.text}
              </p>
            </div>
          ) : (
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed pl-5 sm:pl-6 border-l-3 border-orange-500/30 font-medium">
              {step.text}
            </p>
          )}
        </div>
      ))}

      {/* Что вошло в работу под ключ */}
      <div className="rounded-3xl border border-slate-200/80 bg-slate-50/70 p-6 sm:p-8">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-5">
          {PORTFOLIO_DICT.caseDetails.turnkey.title}
        </h2>
        <ul className="grid sm:grid-cols-2 gap-4">
          {PORTFOLIO_DICT.caseDetails.turnkey.items.map((item) => (
            <li
              key={item.title}
              className="flex items-start gap-3 rounded-2xl bg-white border border-slate-200/70 p-4"
            >
              <CheckCircle2
                aria-hidden="true"
                className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
              />
              <div>
                <p className="text-sm font-black text-slate-900">{item.title}</p>
                <p className="text-xs font-medium text-slate-600 mt-0.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Отзыв заказчика по этому проекту (если привязан в БД) */}
      {project.reviews && project.reviews.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            {PORTFOLIO_DICT.caseDetails.reviewSection.title}
          </h2>
          <div className="space-y-4">
            {project.reviews.map((review) => (
              <figure
                key={review.id}
                className="rounded-3xl border border-emerald-200/80 bg-emerald-50/40 p-6 sm:p-8 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    className="flex items-center gap-1 text-amber-500"
                    aria-label={`Оценка ${review.rating} из 5`}
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        aria-hidden="true"
                        className={`w-4 h-4 ${
                          idx < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-extrabold text-slate-700">
                    <MapSourceIcon source={review.source} className="w-3.5 h-3.5" />
                    {review.source}
                  </span>
                </div>

                <blockquote>
                  <p className="text-slate-800 text-base leading-relaxed font-medium">
                    «{review.text}»
                  </p>
                </blockquote>

                <figcaption className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-200/60 text-xs">
                  <div>
                    <span className="font-black text-slate-900">
                      {review.authorName}
                    </span>
                    {review.authorRole && (
                      <span className="text-slate-600 font-semibold">
                        {" "}
                        • {review.authorRole}
                      </span>
                    )}
                  </div>
                  {review.sourceUrl && (
                    <a
                      href={review.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-extrabold text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      <span>
                        {PORTFOLIO_DICT.caseDetails.reviewSection.sourceLinkLabel}
                      </span>
                      <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                    </a>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* Двойной CTA блок: конверсия + вес странице услуги */}
      <div className="pt-2">
        <div className="p-7 sm:p-8 rounded-3xl bg-slate-900 text-white shadow-xl shadow-slate-900/10 space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-orange-600 rounded-2xl text-white shadow-lg shadow-orange-600/20 shrink-0">
              <Calculator aria-hidden="true" className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h3 className="font-black text-xl sm:text-2xl mb-1">
                {PORTFOLIO_DICT.caseDetails.cta.title}
              </h3>
              <p className="text-slate-300 text-sm font-semibold">
                {PORTFOLIO_DICT.caseDetails.cta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <TrackedWhatsAppButton
              label={PORTFOLIO_DICT.caseDetails.cta.whatsappButton}
              message={`Здравствуйте! Понравился кейс «${project.title}» (${pageUrl}), хочу рассчитать стоимость.`}
              source={`Кейс CTA: ${project.title}`}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white text-sm font-black transition-all cursor-pointer"
            />
            <Link
              href={primaryServiceHref}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-bold transition-colors text-center"
            >
              <span>
                {PORTFOLIO_DICT.caseDetails.cta.serviceButtonPrefix}{" "}
                {primaryServiceLabel}
              </span>
              <ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
