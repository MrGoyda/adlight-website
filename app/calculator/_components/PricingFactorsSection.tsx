import { PRICING_FACTORS, PRICING_UI } from "@/dictionaries/public-pricing";

export default function PricingFactorsSection() {
  return (
    <section
      aria-labelledby="pricing-factors-heading"
      className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10"
    >
      <div className="mb-8 max-w-2xl space-y-2">
        <h2
          id="pricing-factors-heading"
          className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl"
        >
          {PRICING_UI.factorsTitle}
        </h2>
        <p className="text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
          {PRICING_UI.factorsSubtitle}
        </p>
      </div>

      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PRICING_FACTORS.map((factor, idx) => (
          <li
            key={factor.title}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5"
          >
            <span
              aria-hidden="true"
              className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100 text-xs font-black text-orange-700"
            >
              0{idx + 1}
            </span>
            <h3 className="text-sm font-extrabold leading-snug text-slate-900 sm:text-base">
              {factor.title}
            </h3>
            <p className="mt-2 text-xs font-medium leading-relaxed text-slate-600 sm:text-sm">
              {factor.desc}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
