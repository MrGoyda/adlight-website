"use client";

import { useState } from "react";
import Link from "next/link";

import ContactsBento from "./ContactsBento";
import ContactsDepartments from "./ContactsDepartments";
import ContactsFaq from "./ContactsFaq";
import ContactsRequisites from "./ContactsRequisites";
import ContactsSection from "@/components/ContactsSection";
import CallToAction from "@/components/CallToAction";

import { COMPANY_NAP } from "@/dictionaries/common";
import { CONTACTS_DICT, CONTACTS_SECTION_DICT } from "@/dictionaries/contacts";
import { copyToClipboard } from "@/lib/clipboard";
import { triggerHaptic } from "@/lib/haptics";

export default function ContactsClient() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const requisitesText = [
    `${CONTACTS_DICT.requisites.ownerLabel} ${COMPANY_NAP.owner}`,
    `${CONTACTS_DICT.requisites.iinLabel} ${COMPANY_NAP.iin}`,
    `${CONTACTS_DICT.requisites.taxRegimeLabel} ${COMPANY_NAP.taxRegime}`,
    `${CONTACTS_DICT.requisites.iikLabel} ${COMPANY_NAP.iik} (${COMPANY_NAP.bankName})`,
    `${CONTACTS_DICT.requisites.bikLabel} ${COMPANY_NAP.bik}`,
    `${CONTACTS_DICT.requisites.legalAddressLabel} ${COMPANY_NAP.legalAddress}`,
  ].join("\n");

  const handleCopy = async (text: string, id: string) => {
    triggerHaptic("light");
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div>
      {/* 2. БЕНТО-СЕТКА ОСНОВНЫХ КОНТАКТОВ */}
      <ContactsBento copiedId={copiedId} copyToClipboard={handleCopy} />

      {/* 2.5. ПОПУЛЯРНЫЕ УСЛУГИ */}
      <section className="pb-16 pt-0">
        <div className="container mx-auto px-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
            <span className="text-xs font-black text-slate-900 uppercase tracking-widest shrink-0">
              {CONTACTS_DICT.popularServices.title}
            </span>
            <div className="flex flex-wrap gap-3 justify-center md:justify-end">
              {CONTACTS_DICT.popularServices.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-4 py-2 bg-slate-100 hover:bg-orange-50 text-slate-800 hover:text-orange-700 text-sm font-bold rounded-xl transition-all border border-slate-200 hover:border-orange-200"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. НАШИ ОТДЕЛЫ */}
      <ContactsDepartments />

      {/* 4. ЕДИНАЯ ИНТЕРАКТИВНАЯ КАРТА */}
      <ContactsSection
        dictionary={CONTACTS_SECTION_DICT}
        showContactDetails={false}
      />

      {/* 4.5. FAQ РАЗДЕЛ */}
      <ContactsFaq
        activeFaq={activeFaq}
        setActiveFaq={setActiveFaq}
        triggerHaptic={() => triggerHaptic("light")}
      />

      {/* 5. РЕКВИЗИТЫ КОМПАНИИ */}
      <ContactsRequisites
        copiedId={copiedId}
        copyToClipboard={handleCopy}
        requisitesText={requisitesText}
      />

      {/* 6. Call To Action */}
      <CallToAction
        source={CONTACTS_DICT.cta.source}
        title={CONTACTS_DICT.cta.title}
        subtitle={CONTACTS_DICT.cta.subtitle}
        buttonText={CONTACTS_DICT.cta.buttonText}
      />
    </div>
  );
}
