// app/services/volume-letters/_components/VolumeLettersPsychology.tsx

import Image from "next/image";
import { Award, Eye, ShieldCheck, Zap } from "lucide-react";
import { getCdnUrl } from "@/lib/serverUtils";
import { VOLUME_LETTERS_ADVANTAGES, VOLUME_LETTERS_DICT } from "@/dictionaries/services/volume-letters";

const IconMap = {
  Eye,
  Award,
  ShieldCheck,
  Zap,
};

export default function VolumeLettersPsychology() {
  const data = VOLUME_LETTERS_ADVANTAGES;

  return (
    <section
      id="psychology"
      aria-labelledby="psychology-heading"
      className="py-20 lg:py-24 bg-slate-50 border-t border-slate-200/80"
    >
      <div className="container mx-auto px-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-12 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 blur-[80px] rounded-full pointer-events-none" />

          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
            <div className="lg:col-span-7 space-y-6 min-w-0">
              <div>
                <span className="inline-block px-3.5 py-1 mb-4 text-xs font-bold text-orange-600 bg-orange-50 border border-orange-200/60 rounded-full uppercase tracking-wider">
                  {data.badge}
                </span>
                <h2
                  id="psychology-heading"
                  className="text-3xl md:text-4xl font-extrabold text-slate-950 mb-4 tracking-tight"
                >
                  {data.title}
                </h2>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-medium">
                  {data.subtitle}
                </p>
              </div>

              <ul className="flex overflow-x-auto -mx-6 px-6 pb-2 gap-3.5 snap-x snap-mandatory hide-scrollbar sm:grid sm:grid-cols-2 sm:gap-4 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible list-none">
                {data.reasons.map((reason) => {
                  const Icon = IconMap[reason.iconName] ?? Eye;
                  return (
                    <li
                      key={reason.title}
                      className="w-[78vw] max-w-[300px] shrink-0 snap-center sm:w-auto sm:max-w-none p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex items-start gap-3.5"
                    >
                      <div className="p-2.5 bg-orange-50 rounded-xl text-orange-600 border border-orange-100 shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-slate-900 font-bold text-sm sm:text-base mb-1 leading-snug">
                          {reason.title}
                        </h3>
                        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                          {reason.desc}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="lg:col-span-5 min-w-0 bg-slate-50/90 p-6 sm:p-8 rounded-3xl border border-slate-200/80 text-center relative shadow-sm space-y-5">
              <div>
                <div className="text-xs text-slate-500 uppercase tracking-widest mb-2 font-bold">
                  {VOLUME_LETTERS_DICT.psychology.badge}
                </div>
                <div className="text-6xl sm:text-7xl font-black text-slate-950 mb-2 tracking-tighter">
                  +{data.efficiencyPercent}
                </div>
                <p className="text-slate-600 text-sm sm:text-base font-semibold leading-relaxed max-w-xs mx-auto">
                  {data.efficiencyText}
                </p>
              </div>

              <dl className="grid grid-cols-3 gap-2.5 pt-5 border-t border-slate-200/80">
                {data.metrics.map((m) => (
                  <div key={m.label} className="p-3 rounded-2xl bg-white border border-slate-200/60">
                    <dt className="text-[11px] font-medium text-slate-500 leading-tight mb-1">
                      {m.label}
                    </dt>
                    <dd className="text-sm sm:text-base font-black text-orange-600">{m.value}</dd>
                  </div>
                ))}
              </dl>

              <figure className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-900">
                <Image
                  src={getCdnUrl(data.showcaseImage.src)}
                  alt={data.showcaseImage.alt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent px-4 py-3 text-left text-xs font-bold text-white">
                  {data.showcaseImage.caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
