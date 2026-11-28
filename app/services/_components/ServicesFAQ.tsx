// app/services/_components/ServicesFAQ.tsx

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { SERVICES_CATALOG_UI } from "@/dictionaries/services/catalog-ui";
import ServicesConsultationButton from "./ServicesConsultationButton";

export default function ServicesFAQ() {
  const faq = SERVICES_CATALOG_UI.faq;

  return (
    <section
      aria-labelledby="services-faq-heading"
      className="py-16 lg:py-20 bg-slate-50 border-t border-slate-200/70"
    >
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 text-left space-y-4">
            <div className="inline-flex">
              <span className="px-3.5 py-1 text-xs font-black uppercase tracking-wider text-orange-600 bg-orange-50 border border-orange-200/50 rounded-full">
                F.A.Q.
              </span>
            </div>
            <h2
              id="services-faq-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight leading-[1.1]"
            >
              {faq.title}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
              {faq.subtitle}
            </p>
            <div className="pt-2">
              <ServicesConsultationButton
                label="Получить консультацию"
                source="Услуги FAQ: Консультация"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            {faq.items.map((item) => (
              <details
                key={item.question}
                className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-300 open:border-orange-500/25 open:shadow-[0_15px_40px_rgba(15,23,42,0.04)]"
              >
                <summary className="flex items-center justify-between p-5 sm:p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-slate-50/50 transition select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
                  <span className="font-black text-slate-900 text-base sm:text-lg group-open:text-orange-600 transition-colors duration-300 pr-4">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-400 group-open:rotate-180 group-open:text-orange-600 group-open:border-orange-500/30 transition-all duration-300 ml-4 shrink-0"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-4 font-medium space-y-3">
                  <p>{item.answer}</p>
                  {item.link && (
                    <Link
                      href={item.link.href}
                      className="inline-block text-xs font-black text-orange-600 hover:text-orange-700 underline underline-offset-4"
                    >
                      {item.link.label} →
                    </Link>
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
