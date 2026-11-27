"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import {
  Instagram,
  Send,
  MapPin,
  Phone,
  Mail,
  Clock,
} from "lucide-react";

import { CATALOG_SERVICES } from "@/dictionaries/services/catalog-services";
import { COMMON_FOOTER_DICT } from "@/dictionaries/common";
import { SITE_CONTACTS, SITE_LINKS } from "@/config/site";
import Button from "@/components/ui/Button";
import { MapRouteButtons } from "@/components/contacts/MapRouteButtons";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { trackClientConversion } from "@/lib/clientAnalytics";

const CalculatePriceModal = dynamic(
  () => import("@/components/CalculatePriceModal/index"),
  { ssr: false }
);

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);

  const isServicePage = pathname?.startsWith("/services/");

  const facadeAndInteriorItems = [
    ...(CATALOG_SERVICES.find((c) => c.id === "facade")?.items || []),
    ...(CATALOG_SERVICES.find((c) => c.id === "interior")?.items || []),
  ];

  const outdoorAndServiceItems = [
    ...(CATALOG_SERVICES.find((c) => c.id === "scale")?.items || []),
    ...(CATALOG_SERVICES.find((c) => c.id === "service")?.items || []),
  ];

  const handleWhatsappClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const { getTrackedWhatsappUrl } = await import("@/lib/clickTracker");
    const url = await getTrackedWhatsappUrl(
      SITE_CONTACTS.phoneRaw.replace("+", ""),
      COMMON_FOOTER_DICT.whatsappMessage,
      "Footer"
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-slate-50 pb-8 pt-16 font-sans text-slate-600 [contain:layout_paint] [content-visibility:auto] [contain-intrinsic-size:auto_640px] lg:pt-20">
      {/* Лёгкое радиальное свечение без тяжёлого GPU blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(249,115,22,0.04)_0%,transparent_45%)]"
      />

      <div className="container relative z-10 mx-auto px-4">
        <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* КОЛОНКА 1: О КОМПАНИИ И РЕКВИЗИТЫ */}
          <div className="space-y-5">
            <Link
              href="/"
              className="relative mb-3 block h-10 w-36 transition-transform active:scale-[0.98] md:h-12 md:w-44"
              aria-label="На главную"
            >
              <Image
                src="/adlight-logo-full.webp"
                alt={COMMON_FOOTER_DICT.logoAlt}
                fill
                className="object-contain object-left"
                sizes="(max-width: 768px) 144px, 176px"
              />
            </Link>

            <p className="text-sm font-semibold leading-relaxed text-slate-600">
              {COMMON_FOOTER_DICT.aboutText}
            </p>

            {/* Реквизиты */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-xs leading-relaxed text-slate-600 shadow-xs">
              <p className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500">
                {COMMON_FOOTER_DICT.requisitesTitle}
              </p>
              <p className="font-extrabold text-slate-900">{SITE_CONTACTS.owner}</p>
              <p className="mt-1">ИИН: {SITE_CONTACTS.iin}</p>
              <p className="mt-0.5">{SITE_CONTACTS.registrationCert}</p>
              <p className="mt-0.5">Банк: {SITE_CONTACTS.bank}</p>
              <p className="mt-0.5">ИИК: {SITE_CONTACTS.iik}</p>
              <p className="mt-0.5">БИК: {SITE_CONTACTS.bik}</p>
              <p className="mt-0.5 font-semibold text-slate-700">
                Налоговый режим: {SITE_CONTACTS.taxRegime}
              </p>
            </div>

            <div className="flex gap-3">
              <a
                href={SITE_CONTACTS.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackClientConversion("click_instagram", {
                    page_location:
                      typeof window !== "undefined" ? window.location.href : "",
                    form_name: "Footer Instagram",
                  })
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors duration-200 hover:border-transparent hover:bg-pink-600 hover:text-white"
                aria-label="Instagram ADLight"
              >
                <Instagram aria-hidden="true" className="h-5 w-5" />
              </a>
              <a
                href={SITE_CONTACTS.socials.telegram}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackClientConversion("click_telegram", {
                    page_location:
                      typeof window !== "undefined" ? window.location.href : "",
                    form_name: "Footer Telegram",
                  })
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors duration-200 hover:border-transparent hover:bg-blue-500 hover:text-white"
                aria-label="Telegram ADLight"
              >
                <Send aria-hidden="true" className="ml-0.5 h-5 w-5" />
              </a>
              <a
                href={SITE_CONTACTS.socials.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsappClick}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors duration-200 hover:border-transparent hover:bg-[#25D366] hover:text-white"
                aria-label="WhatsApp ADLight"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* КОЛОНКА 2: БУКВЫ И ИНТЕРЬЕР */}
          <nav aria-label={COMMON_FOOTER_DICT.columns.lettersAndInterior}>
            <h2 className="mb-6 border-b border-slate-200 pb-3 text-[11px] font-extrabold uppercase tracking-widest text-slate-900">
              {COMMON_FOOTER_DICT.columns.lettersAndInterior}
            </h2>
            <ul className="space-y-3.5 text-sm font-semibold">
              {facadeAndInteriorItems.map((item) => (
                <li key={item.link}>
                  <Link
                    href={item.link}
                    className="text-slate-600 transition-colors hover:text-orange-600"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* КОЛОНКА 3: НАРУЖНАЯ РЕКЛАМА И УСЛУГИ */}
          <nav aria-label={COMMON_FOOTER_DICT.columns.outdoorAndServices}>
            <h2 className="mb-6 border-b border-slate-200 pb-3 text-[11px] font-extrabold uppercase tracking-widest text-slate-900">
              {COMMON_FOOTER_DICT.columns.outdoorAndServices}
            </h2>
            <ul className="space-y-3.5 text-sm font-semibold">
              {outdoorAndServiceItems.map((item) => (
                <li key={item.link}>
                  <Link
                    href={item.link}
                    className="text-slate-600 transition-colors hover:text-orange-600"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* КОЛОНКА 4: КОНТАКТЫ */}
          <div className="space-y-5">
            <h2 className="mb-5 border-b border-slate-200 pb-3 text-[11px] font-extrabold uppercase tracking-widest text-slate-900">
              {COMMON_FOOTER_DICT.columns.contacts}
            </h2>

            <address className="not-italic space-y-4 text-sm font-semibold">
              <div className="flex items-start gap-3.5">
                <MapPin aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
                <div className="leading-relaxed text-slate-700">
                  <span className="mb-1 block text-base font-extrabold text-slate-900">
                    г. {SITE_CONTACTS.locality}
                  </span>
                  <span className="block text-slate-700">
                    Цех: {SITE_CONTACTS.address.replace(`, г. ${SITE_CONTACTS.locality}`, "")}
                  </span>
                  <span className="mt-0.5 block text-slate-600">
                    Офис: {SITE_CONTACTS.officeAddress.replace(`, г. ${SITE_CONTACTS.locality}`, "")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <Phone aria-hidden="true" className="h-5 w-5 shrink-0 text-orange-500" />
                <a
                  href={`tel:${SITE_CONTACTS.phoneRaw}`}
                  onClick={async () => {
                    const { handleTrackedClick } = await import("@/lib/clickTracker");
                    handleTrackedClick({ type: "phone", source: "Footer" });
                  }}
                  className="text-base font-extrabold text-slate-900 transition-colors hover:text-orange-600"
                >
                  {SITE_CONTACTS.phone}
                </a>
              </div>

              <div className="flex items-center gap-3.5">
                <Mail aria-hidden="true" className="h-5 w-5 shrink-0 text-orange-500" />
                <a
                  href={`mailto:${SITE_CONTACTS.email}`}
                  className="font-semibold text-slate-700 transition-colors hover:text-orange-600"
                >
                  {SITE_CONTACTS.email}
                </a>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
                <div>
                  <span className="block text-sm font-extrabold text-slate-800">
                    {SITE_CONTACTS.workingHours}
                  </span>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    {COMMON_FOOTER_DICT.onlineOrdersNote}
                  </p>
                </div>
              </div>
            </address>

            {/* Карты */}
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {COMMON_FOOTER_DICT.routesTitle}
              </p>
              <MapRouteButtons variant="footer" />
            </div>

            <div className="pt-1">
              {isServicePage ? (
                <Button
                  onClick={() => setIsPriceModalOpen(true)}
                  variant="solid"
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 py-3 text-center hover:from-orange-500 hover:to-red-500 active:scale-[0.98]"
                >
                  Рассчитать стоимость
                </Button>
              ) : (
                <Button
                  href={SITE_LINKS.calculator}
                  variant="solid"
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 py-3 text-center hover:from-orange-500 hover:to-red-500 active:scale-[0.98]"
                >
                  Прайс и расчёт сметы
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* БЫСТРАЯ ПЕРЕЛИНКОВКА НА ОСНОВНЫЕ РАЗДЕЛЫ */}
        <nav
          aria-label={COMMON_FOOTER_DICT.columns.mainSectionsAria}
          className="mb-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-slate-200/80 pt-6 text-xs font-bold text-slate-600 md:justify-start"
        >
          {COMMON_FOOTER_DICT.mainLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-orange-600"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* НИЖНЯЯ ЧАСТЬ: КОПИРАЙТ */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs font-semibold text-slate-500 md:flex-row">
          <p suppressHydrationWarning>
            © 2017–{currentYear} {SITE_CONTACTS.name}. {COMMON_FOOTER_DICT.copyrightSuffix}
          </p>
          <div className="flex gap-6">
            <Link
              href={SITE_LINKS.privacy}
              className="transition-colors hover:text-slate-800"
            >
              {COMMON_FOOTER_DICT.privacyLabel}
            </Link>
            <Link
              href={SITE_LINKS.offer}
              className="transition-colors hover:text-slate-800"
            >
              {COMMON_FOOTER_DICT.offerLabel}
            </Link>
          </div>
        </div>
      </div>

      {isPriceModalOpen && (
        <CalculatePriceModal
          isOpen={isPriceModalOpen}
          onClose={() => setIsPriceModalOpen(false)}
          source="Футер сайта"
        />
      )}
    </footer>
  );
}
