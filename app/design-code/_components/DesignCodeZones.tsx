// app/design-code/_components/DesignCodeZones.tsx
// Server Component — Разделы Б, В (Фасады, НТО) и Г (Зонирование Астаны)

import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers, MapPinned } from "lucide-react";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeader from "./SectionHeader";
import {
  DESIGN_CODE_OBJECT_GROUPS,
  DESIGN_CODE_SECTIONS_UI,
  DESIGN_CODE_ZONES,
} from "@/dictionaries/design-code";

const ui = DESIGN_CODE_SECTIONS_UI.zones;

export default function DesignCodeZones() {
  return (
    <section
      id="zones"
      aria-labelledby="zones-heading"
      className="py-20 bg-slate-50 border-t border-slate-200/60 scroll-mt-20"
    >
      <div className="container mx-auto px-4 space-y-20">
        <div>
          <SectionHeader
            badge={ui.objectsBadge}
            badgeIcon={<Layers className="w-3.5 h-3.5" aria-hidden="true" />}
            title={ui.objectsTitle}
            subtitle={ui.objectsSubtitle}
          />

          <div className="grid lg:grid-cols-2 gap-8">
            {DESIGN_CODE_OBJECT_GROUPS.map((group, idx) => (
              <FadeIn key={group.id} direction="up" delay={idx * 100}>
                <article className="p-7 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(0,0,0,0.02)] h-full">
                  <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4">
                    {group.badge}
                  </span>
                  <h3 className="text-2xl font-black text-slate-950 tracking-tight mb-2">
                    {group.title}
                  </h3>
                  <p className="text-sm text-slate-500 mb-6 leading-relaxed">{group.subtitle}</p>
                  <ul className="space-y-4 list-none">
                    {group.items.map((item) => (
                      <li key={item.title} className="flex items-start gap-3">
                        <CheckCircle2
                          className="w-5 h-5 text-orange-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="text-sm text-slate-600 leading-relaxed">
                          <strong className="text-slate-900">{item.title}:</strong> {item.desc}
                        </div>
                      </li>
                    ))}
                  </ul>
                  {group.links && group.links.length > 0 && (
                    <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap gap-2.5">
                      {group.links.map((link) => (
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
                </article>
              </FadeIn>
            ))}
          </div>
        </div>

        <div>
          <SectionHeader
            badge={ui.zonesBadge}
            badgeIcon={<MapPinned className="w-3.5 h-3.5" aria-hidden="true" />}
            title={ui.zonesTitle}
            titleId="zones-heading"
            subtitle={ui.zonesSubtitle}
          />

          <ul className="grid lg:grid-cols-3 gap-6 list-none">
            {DESIGN_CODE_ZONES.map((zone, idx) => (
              <FadeIn key={zone.id} direction="up" delay={idx * 80} as="li" className="h-full">
                <article className="p-7 rounded-3xl bg-white border border-slate-200/80 h-full flex flex-col justify-between">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold mb-4">
                      {zone.badge}
                    </span>
                    <h3 className="text-xl font-black text-slate-950 tracking-tight mb-2">
                      {zone.title}
                    </h3>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-5">
                      {zone.areas}
                    </p>
                    <ul className="space-y-3 list-none">
                      {zone.rules.map((rule) => (
                        <li
                          key={rule}
                          className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-bold text-slate-800">
                    <span>
                      {ui.regimePrefix} <span className="text-orange-600">{zone.strictness}</span>
                    </span>
                    {zone.link && (
                      <Link
                        href={zone.link.href}
                        className="inline-flex items-center gap-1 text-orange-600 hover:text-orange-700"
                      >
                        <span>{zone.link.label}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </article>
              </FadeIn>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
