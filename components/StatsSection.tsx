import { HOME_STATS, HOME_STATS_DICT } from "@/dictionaries/home";

export default function StatsSection() {
  return (
    <section
      aria-labelledby="stats-heading"
      className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFB] border-y border-slate-200/80 relative overflow-hidden"
    >
      <h2 id="stats-heading" className="sr-only">
        {HOME_STATS_DICT.heading}
      </h2>

      <div className="container mx-auto px-4 relative z-10">
        {/* На мобильных: плавная горизонтальная карусель с отступами px-4; на md/lg: сетка с 1px разделителями */}
        <div className="overflow-x-auto md:overflow-visible hide-scrollbar -mx-4 md:mx-0 pb-2 md:pb-0">
          <dl className="flex md:grid md:grid-cols-2 lg:grid-cols-4 px-4 md:px-0 w-max md:w-full gap-3 md:gap-px md:bg-slate-200 md:border md:border-slate-200 md:rounded-2xl md:overflow-hidden md:shadow-xl md:shadow-slate-200/30">
            {HOME_STATS.map((stat, index) => (
              <div
                key={stat.label}
                className="group w-[78vw] max-w-[290px] shrink-0 rounded-2xl border border-slate-200 shadow-sm md:w-auto md:max-w-none md:shrink md:rounded-none md:border-0 md:shadow-none bg-white p-6 sm:p-8 hover:bg-slate-50/50 transition-colors duration-300 flex flex-col justify-start min-h-[190px] md:min-h-[210px]"
              >
                {/* Декоративный порядковый номер скрыт от скринридеров и ботов */}
                <div className="flex justify-end mb-4 md:mb-5" aria-hidden="true">
                  <span className="text-[10px] font-mono text-slate-400 group-hover:text-slate-500 transition-colors">
                    0{index + 1}
                  </span>
                </div>

                <dt className="space-y-2">
                  <span className="block text-3xl lg:text-4xl font-black text-slate-950 tracking-tight group-hover:scale-[1.02] transition-transform duration-300 origin-left">
                    {stat.value}
                  </span>
                  <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                    {stat.label}
                  </span>
                </dt>

                <dd className="text-sm text-slate-500 leading-relaxed pt-3 border-t border-slate-100 mt-4 font-medium">
                  {stat.desc}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
