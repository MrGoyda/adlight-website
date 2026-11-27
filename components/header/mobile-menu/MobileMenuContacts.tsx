"use client";

import React from "react";
import Link from "next/link";
import { Calculator, ChevronRight, MapPin, Phone, Mail, Clock } from "lucide-react";
import { SITE_CONTACTS, SITE_LINKS } from "@/config/site";
import { COMMON_HEADER_DICT } from "@/dictionaries/common";

interface MobileMenuContactsProps {
  onLinkClick: () => void;
}

export default function MobileMenuContacts({ onLinkClick }: MobileMenuContactsProps) {
  const m = COMMON_HEADER_DICT.mobileMenu;

  return (
    <>
      {/* Прайс и расчёт */}
      <div className="space-y-2.5">
        <p className="pl-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
          {m.toolsTitle}
        </p>
        <Link
          href={SITE_LINKS.calculator}
          className="flex items-center justify-between rounded-2xl border border-orange-200/60 bg-orange-50 p-3.5 text-orange-700 transition-colors duration-200 hover:bg-orange-100/60 active:scale-[0.98]"
          onClick={onLinkClick}
        >
          <span className="flex items-center gap-3 text-sm font-extrabold">
            <Calculator aria-hidden="true" className="h-5 w-5" />
            {m.pricingLinkLabel}
          </span>
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>

      {/* Контактные данные из единого источника */}
      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-left">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
          {m.contactsTitle}
        </p>
        <div className="space-y-2.5 text-xs font-semibold text-slate-700">
          <div className="flex items-start gap-2.5">
            <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
            <div>
              <span className="block font-extrabold text-slate-900">{m.workshopLabel}</span>
              <span>{SITE_CONTACTS.address}</span>
              <span className="mt-0.5 block text-slate-600">
                {m.officeLabel} {SITE_CONTACTS.officeAddress}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-orange-500" />
            <div>
              <span className="block font-extrabold text-slate-900">{m.phoneLabel}</span>
              <a
                href={`tel:${SITE_CONTACTS.phoneRaw}`}
                className="transition-colors hover:text-orange-600"
              >
                {SITE_CONTACTS.phone}
              </a>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-orange-500" />
            <div>
              <span className="block font-extrabold text-slate-900">{m.emailLabel}</span>
              <a
                href={`mailto:${SITE_CONTACTS.email}`}
                className="transition-colors hover:text-orange-600"
              >
                {SITE_CONTACTS.email}
              </a>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
            <div className="w-full">
              <span className="mb-1 block font-extrabold text-slate-900">{m.hoursLabel}</span>
              <ul className="space-y-0.5 text-[11px] text-slate-600">
                {SITE_CONTACTS.workingHoursSchedule.map((row) => (
                  <li key={row.days} className="flex justify-between gap-2">
                    <span>{row.days}:</span>
                    <span className="font-bold text-slate-800">
                      {row.hours}
                      {row.note ? ` (${row.note.toLowerCase()})` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
