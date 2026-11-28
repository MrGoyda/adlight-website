// app/design-code/_components/DesignCodeAuthorities.tsx
// Server Component — Кто за что отвечает (Субъект, Центр урбанистики, Управление архитектуры)

import { Building2, ExternalLink, MapPin, MessageSquare, Phone, ShieldCheck, UserCheck } from "lucide-react";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeader from "./SectionHeader";
import { DESIGN_CODE_AUTHORITIES, DESIGN_CODE_SECTIONS_UI } from "@/dictionaries/design-code";

const Icons = [UserCheck, Building2, ShieldCheck];
const ui = DESIGN_CODE_SECTIONS_UI.authorities;

export default function DesignCodeAuthorities() {
  return (
    <section
      id="authorities"
      aria-labelledby="authorities-heading"
      className="py-20 bg-slate-50 border-b border-slate-200/60 scroll-mt-20"
    >
      <div className="container mx-auto px-4">
        <SectionHeader
          badge={ui.badge}
          title={ui.title}
          titleId="authorities-heading"
          subtitle={ui.subtitle}
        />

        <ul className="grid lg:grid-cols-3 gap-6 list-none">
          {DESIGN_CODE_AUTHORITIES.map((party, idx) => {
            const Icon = Icons[idx] ?? Building2;
            return (
              <FadeIn key={party.name} direction="up" delay={idx * 80} as="li" className="h-full">
                <article className="p-7 rounded-3xl bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(0,0,0,0.02)] h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {party.role}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200/40 text-orange-700 text-xs font-bold">
                        {party.badge}
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5 mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-800 shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-slate-950 tracking-tight leading-snug">
                          {party.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {party.description}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-2.5 mt-5 pt-5 border-t border-slate-100 list-none">
                      {party.responsibilities.map((resp) => (
                        <li key={resp} className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {party.contacts && (
                    <div className="mt-6 pt-5 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                      {party.contacts.address && (
                        <p className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" aria-hidden="true" />
                          <span>{party.contacts.address}</span>
                        </p>
                      )}
                      {party.contacts.phone && (
                        <p className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-orange-500 shrink-0" aria-hidden="true" />
                          <a
                            href={`tel:${party.contacts.phone.replace(/[^\d+]/g, "")}`}
                            className="font-semibold text-slate-800 hover:text-orange-600"
                          >
                            {party.contacts.phone}
                          </a>
                        </p>
                      )}
                      {party.contacts.whatsapp && (
                        <p className="flex items-center gap-2">
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                          <span>WhatsApp: </span>
                          <a
                            href={`https://wa.me/${party.contacts.whatsapp.replace(/[^\d]/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-slate-800 hover:text-orange-600"
                          >
                            {party.contacts.whatsapp}
                          </a>
                        </p>
                      )}
                      {party.contacts.portal && (
                        <p className="font-semibold text-slate-700">
                          {ui.portalPrefix} {party.contacts.portal}
                        </p>
                      )}
                      {party.contacts.website && (
                        <a
                          href={party.contacts.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 pt-1 text-orange-600 hover:text-orange-700 font-bold"
                        >
                          {ui.officialSiteLabel}
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </article>
              </FadeIn>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
