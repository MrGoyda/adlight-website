"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Calculator, MessageSquare } from "lucide-react";
import { HOME_FAQ, HOME_FAQ_DICT } from "@/dictionaries/home";
import { buildFaqJsonLd, type FaqDictionary, type FaqItem } from "@/lib/faqSchema";
import { FaqAccordionItem } from "@/components/faq/FaqAccordionItem";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";

interface FaqSectionProps {
  faqs?: FaqItem[];
  badge?: string;
  title?: string;
  subtitle?: string;
  dictionary?: FaqDictionary;
  defaultOpenIndex?: number | null;
  showCta?: boolean;
  schemaId?: string;
  pageUrl?: string;
}

export default function FaqSection({
  faqs = HOME_FAQ,
  badge = HOME_FAQ_DICT.badge,
  title = HOME_FAQ_DICT.title,
  subtitle = HOME_FAQ_DICT.subtitle,
  dictionary = HOME_FAQ_DICT,
  defaultOpenIndex = 0,
  showCta = true,
  schemaId,
  pageUrl,
}: FaqSectionProps) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const matched = faqs.findIndex((item) => item.id === hash);
      if (matched !== -1) {
        setOpenIndex(matched);
      }
    };

    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [faqs]);

  const toggleFaq = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  const faqJsonLd = buildFaqJsonLd(faqs, { id: schemaId, url: pageUrl });

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative overflow-hidden border-t border-slate-200/70 bg-slate-50 py-12 [contain:layout_paint] [content-visibility:auto] [contain-intrinsic-size:auto_760px] lg:py-16"
    >
      <script
        id="faq-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 h-[460px] w-[460px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.03)_0%,transparent_70%)]"
      />

      <div className="container relative z-10 mx-auto max-w-4xl px-4">
        <div className="mb-10 space-y-3 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-black uppercase tracking-wider text-slate-600">
            <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 text-orange-500" />
            <span>{badge}</span>
          </div>
          <h2
            id="faq-heading"
            className="text-2xl font-black leading-[1.1] tracking-tight text-slate-950 sm:text-4xl lg:text-[42px]"
          >
            {title}
          </h2>
          <p className="mx-auto max-w-xl text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
            {subtitle}
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((item, index) => (
            <FaqAccordionItem
              key={item.id ?? item.q}
              item={item}
              itemId={`${baseId}-${item.id ?? index}`}
              isOpen={openIndex === index}
              onToggle={() => toggleFaq(index)}
            />
          ))}
        </div>

        {showCta && (
          <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] sm:flex-row sm:items-center md:p-7">
            <div className="space-y-1">
              <p className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                {dictionary.ctaTitle}
              </p>
              <p className="text-sm font-medium leading-relaxed text-slate-600">
                {dictionary.ctaDesc}
              </p>
            </div>

            <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row">
              <Link
                href={dictionary.ctaPrimaryHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <Calculator aria-hidden="true" className="h-4 w-4 text-orange-500" />
                <span>{dictionary.ctaPrimaryLabel}</span>
              </Link>

              <TrackedWhatsAppButton
                label={dictionary.ctaSecondaryLabel}
                message={dictionary.whatsappText}
                source="faq_section"
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white shadow-sm shadow-orange-600/20 transition-colors hover:bg-orange-700 disabled:opacity-60"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
