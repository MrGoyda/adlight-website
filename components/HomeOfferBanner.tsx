"use client";

import React, { useMemo } from "react";
import { BadgePercent } from "lucide-react";
import { buildHomeOfferJsonLd } from "@/lib/offerSchema";
import {
  CTA_CONFIGS,
  HOME_OFFER_DICT,
  getQuizContextKey,
} from "@/dictionaries/quiz-configs";
import OfferBenefitsList from "@/components/offer/OfferBenefitsList";
import OfferActionPanel from "@/components/offer/OfferActionPanel";

interface HomeOfferBannerProps {
  id?: string;
  title?: React.ReactNode;
  description?: string;
  source?: string;
  discountValue?: string;
  serviceContext?: string;
}

export default function HomeOfferBanner({
  id = "offer",
  title,
  description,
  source = HOME_OFFER_DICT.consultSource,
  discountValue = "-10%",
  serviceContext,
}: HomeOfferBannerProps) {
  const configKey = getQuizContextKey(serviceContext);
  const ctaConfig = CTA_CONFIGS[configKey] || CTA_CONFIGS["general"];
  const displayDescription =
    description ||
    (serviceContext ? ctaConfig.bannerSubtitle : HOME_OFFER_DICT.subtitle);

  const schemaTitle =
    typeof title === "string"
      ? title
      : serviceContext
      ? ctaConfig.bannerTitle
      : `${HOME_OFFER_DICT.titleLead}${discountValue}${HOME_OFFER_DICT.titleTail}`;

  const offerJsonLd = useMemo(
    () =>
      buildHomeOfferJsonLd({
        name: schemaTitle,
        description: displayDescription,
        discountValue,
        sectionId: id,
      }),
    [schemaTitle, displayDescription, discountValue, id]
  );

  return (
    <section
      id={id}
      aria-labelledby="home-offer-heading"
      className="relative py-12 lg:py-16 overflow-hidden border-b border-slate-200/70 bg-slate-50/80"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offerJsonLd) }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="relative rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-10 lg:p-12 overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.05)]">
          {/* Лёгкие радиальные блики без тяжёлого CSS blur */}
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-72 h-72 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.08)_0%,transparent_70%)] rounded-full pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-24 w-72 h-72 bg-[radial-gradient(circle_at_center,rgba(37,211,102,0.06)_0%,transparent_70%)] rounded-full pointer-events-none"
          />

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/70 text-orange-600 text-[11px] font-black uppercase tracking-wider w-fit">
                <BadgePercent aria-hidden="true" className="w-3.5 h-3.5" />
                <span>
                  {HOME_OFFER_DICT.badgePrefix} {discountValue}{" "}
                  {HOME_OFFER_DICT.badgeSuffix}
                </span>
              </div>

              <h2
                id="home-offer-heading"
                className="text-2xl sm:text-4xl lg:text-[40px] font-black text-slate-950 leading-[1.1] tracking-tight"
              >
                {title ? (
                  title
                ) : serviceContext ? (
                  ctaConfig.bannerTitle
                ) : (
                  <>
                    {HOME_OFFER_DICT.titleLead}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                      {discountValue}
                    </span>
                    {HOME_OFFER_DICT.titleTail}
                  </>
                )}
              </h2>

              <p className="text-slate-600 text-sm sm:text-base lg:text-[17px] leading-relaxed font-medium max-w-2xl">
                {displayDescription}
              </p>

              <OfferBenefitsList
                benefits={HOME_OFFER_DICT.benefits}
                discountValue={discountValue}
              />
            </div>

            <OfferActionPanel source={source} discountValue={discountValue} />
          </div>
        </div>
      </div>
    </section>
  );
}
