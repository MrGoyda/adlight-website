import React from "react";
import {
  Factory,
  Settings,
  BadgePercent,
  Clock,
  CheckCircle2,
  MapPin,
  ArrowRight,
} from "lucide-react";
import {
  PRODUCTION_DETAILS,
  PRODUCTION_SECTION_DICT,
} from "@/dictionaries/production";
import { buildProductionJsonLd } from "@/lib/productionSchema";
import Button from "@/components/ui/Button";
import ProductionPassportCard from "@/components/production/ProductionPassportCard";

const ICON_COMPONENTS: Record<string, React.ComponentType<{ className?: string }>> = {
  BadgePercent,
  Clock,
  CheckCircle2,
  MapPin,
  Settings,
  Factory,
};

export default function ProductionSection() {
  const productionJsonLd = buildProductionJsonLd("production");

  return (
    <section
      id="production"
      aria-labelledby="production-heading"
      className="py-12 lg:py-16 bg-white relative overflow-hidden border-b border-slate-200/70"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productionJsonLd) }}
      />

      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[560px] h-[560px] bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.035)_0%,transparent_70%)] rounded-full pointer-events-none"
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Левая колонка: преимущества собственного цеха */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/60 text-orange-600 text-[11px] font-black uppercase tracking-wider">
                <Factory aria-hidden="true" className="w-3.5 h-3.5" />
                {PRODUCTION_SECTION_DICT.badge}
              </div>

              <h2
                id="production-heading"
                className="text-2xl sm:text-4xl lg:text-[42px] font-black text-slate-950 tracking-tight leading-[1.1]"
              >
                {PRODUCTION_SECTION_DICT.titleLead}
                <br />
                {PRODUCTION_SECTION_DICT.titleSubLead}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                  {PRODUCTION_SECTION_DICT.titleAccent}
                </span>
              </h2>

              <p className="text-slate-600 text-sm sm:text-base lg:text-lg leading-relaxed font-medium max-w-2xl">
                {PRODUCTION_SECTION_DICT.subtitle}
              </p>
            </div>

            <ul className="grid sm:grid-cols-2 gap-4">
              {PRODUCTION_DETAILS.map((item) => {
                const IconComponent = ICON_COMPONENTS[item.iconName] || Settings;

                return (
                  <li key={item.title}>
                    <article className="h-full p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.01)] hover:shadow-md hover:border-slate-300 transition duration-300 group">
                      <div
                        aria-hidden="true"
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3.5 lg:group-hover:scale-105 transition-transform ${item.color}`}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <h3 className="text-slate-950 font-extrabold text-sm mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 text-xs font-medium leading-relaxed">
                        {item.desc}
                      </p>
                    </article>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <Button
                href={PRODUCTION_SECTION_DICT.actions.calcHref}
                variant="solid"
                className="w-full sm:w-auto"
                rightIcon={
                  <ArrowRight
                    aria-hidden="true"
                    className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                  />
                }
              >
                {PRODUCTION_SECTION_DICT.actions.calcLabel}
              </Button>

              <Button
                href={PRODUCTION_SECTION_DICT.actions.aboutHref}
                variant="lightOutline"
                className="w-full sm:w-auto"
              >
                {PRODUCTION_SECTION_DICT.actions.aboutLabel}
              </Button>
            </div>
          </div>

          {/* Правая колонка: паспорт производства */}
          <ProductionPassportCard />
        </div>
      </div>
    </section>
  );
}
