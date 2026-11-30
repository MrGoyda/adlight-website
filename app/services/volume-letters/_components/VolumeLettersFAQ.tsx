// app/services/volume-letters/_components/VolumeLettersFAQ.tsx
// Server Component — нативный аккордеон <details>/<summary> с перелинковкой (синхронизирован с FAQPage JSON-LD)

import Link from "next/link";
import { ArrowRight, ChevronDown, HelpCircle } from "lucide-react";
import { VOLUME_LETTERS_DICT } from "@/dictionaries/services/volume-letters";

export default function VolumeLettersFAQ() {
  const faqData = VOLUME_LETTERS_DICT.faq;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-24 bg-slate-50 border-t border-slate-200/80"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 mb-4 text-xs font-bold text-orange-600 bg-orange-50 border border-orange-200 rounded-full uppercase tracking-wider">
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              {faqData.badge}
            </div>
            <h2
              id="faq-heading"
              className="text-3xl md:text-4xl font-extrabold text-slate-950 mb-4 tracking-tight"
            >
              {faqData.title}
            </h2>
            <p className="text-slate-600 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
              {faqData.subtitle}
            </p>
          </div>

          {/* Нативный аккордеон (без JS, без обрезания max-height, 100% в DOM) */}
          <div className="space-y-3.5">
            {faqData.items.map((item, idx) => (
              <details
                key={item.question}
                open={idx === 0}
                className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-300 open:border-orange-500/30 open:shadow-[0_15px_40px_rgba(15,23,42,0.04)]"
              >
                <summary className="flex items-center justify-between p-5 sm:p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-slate-50/60 transition select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
                  <span className="font-bold text-slate-900 text-base sm:text-lg leading-snug group-open:text-orange-600 transition-colors pr-4">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-400 group-open:rotate-180 group-open:text-orange-600 group-open:border-orange-500/30 transition-all duration-300 ml-4 shrink-0"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 border-t border-slate-100 pt-4 text-slate-600 leading-relaxed text-sm sm:text-base space-y-3">
                  <p>{item.answer}</p>
                  {item.links && item.links.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.links.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-50 hover:bg-orange-100/80 text-xs font-bold text-orange-700 transition-colors"
                        >
                          <span>{link.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
