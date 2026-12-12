"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, Instagram, Send, User, MapPin, ChevronDown, ArrowRight } from "lucide-react";

import Button from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import MobileMenu from "@/components/header/MobileMenu";
import { useModalStore } from "@/lib/store/useModalStore";
import { COMMON_HEADER_DICT, COMMON_NAV_LINKS } from "@/dictionaries/common";
import { CATALOG_SERVICES } from "@/dictionaries/services/catalog-services";
import { SITE_CONTACTS, SITE_LINKS, SITE_URL } from "@/config/site";
import { lockScroll, unlockScroll } from "@/lib/scroll-lock";
import { trackClientConversion } from "@/lib/clientAnalytics";

export default function Header() {
  const pathname = usePathname();
  const isAdminActive = pathname?.startsWith("/admin");
  const [isOpen, setIsOpen] = useState(false);
  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openConsultation } = useModalStore();

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isOpen) {
      lockScroll("mobile-menu");
    } else {
      unlockScroll("mobile-menu");
    }
    return () => {
      unlockScroll("mobile-menu");
    };
  }, [isOpen]);

  useEffect(() => {
    setIsServicesDropdownOpen(false);
  }, [pathname]);

  const handleToggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const handleWhatsappClick = async (
    e: React.MouseEvent<HTMLAnchorElement>,
    source: string
  ) => {
    e.preventDefault();
    const { getTrackedWhatsappUrl } = await import("@/lib/clickTracker");
    const url = await getTrackedWhatsappUrl(
      SITE_CONTACTS.phoneRaw.replace("+", ""),
      COMMON_HEADER_DICT.whatsappMessage,
      source
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const navSchemaItems = [
    ...COMMON_NAV_LINKS.map((item) => ({
      name: item.label,
      url: item.href === "/" ? SITE_URL : `${SITE_URL}${item.href}`,
    })),
    ...CATALOG_SERVICES.flatMap((cat) =>
      cat.items.map((item) => ({
        name: item.title,
        url: `${SITE_URL}${item.link}`,
      }))
    ),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/#site-navigation`,
    itemListElement: navSchemaItems.map((item, idx) => ({
      "@type": "SiteNavigationElement",
      position: idx + 1,
      name: item.name,
      url: item.url,
    })),
  };

  return (
    <>
      <script
        id="site-navigation-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header
        className={`sticky top-0 z-50 w-full border-b bg-white transition-shadow duration-200 ${
          scrolled
            ? "border-slate-200 shadow-lg shadow-slate-900/5"
            : "border-slate-200/60"
        }`}
      >
        <div className="container relative mx-auto flex h-16 items-center justify-between px-4 sm:h-20">
          {/* Логотип */}
          <Link
            href="/"
            className="relative z-[55] flex items-center"
            onClick={() => setIsOpen(false)}
            aria-label={COMMON_HEADER_DICT.logoAriaLabel}
          >
            <div className="relative h-10 w-36 transition-transform active:scale-[0.98] md:h-12 md:w-44">
              <Image
                src="/adlight-logo-full.webp"
                alt={COMMON_HEADER_DICT.logoAlt}
                fill
                className="object-contain object-left"
                sizes="(max-width: 768px) 144px, 176px"
                priority
                loading="eager"
              />
            </div>
          </Link>

          {/* ДЕСКТОПНЫЕ ЭЛЕМЕНТЫ */}
          <div className="relative z-[55] hidden items-center gap-5 xl:gap-7 lg:flex">
            {/* 1. Адрес */}
            <div className="flex items-center gap-2 border-r border-slate-200 pr-5 text-xs font-semibold text-slate-600">
              <div className="rounded-lg border border-slate-200 bg-slate-100 p-2 text-orange-500">
                <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
              </div>
              <div className="text-left leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {COMMON_HEADER_DICT.productionLabel}
                </span>
                <span className="text-slate-800">{SITE_CONTACTS.address}</span>
              </div>
            </div>

            {/* 2. Соцсети */}
            <div className="flex items-center gap-2 border-r border-slate-200 pr-5">
              <a
                href={SITE_CONTACTS.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackClientConversion("click_instagram", {
                    page_location:
                      typeof window !== "undefined" ? window.location.href : "",
                    form_name: "Header Instagram",
                  })
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition-colors duration-200 hover:border-pink-500/30 hover:bg-pink-500/5 hover:text-pink-600"
                aria-label="Instagram ADLight"
              >
                <Instagram aria-hidden="true" className="h-4 w-4" />
              </a>
              <a
                href={SITE_CONTACTS.socials.telegram}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackClientConversion("click_telegram", {
                    page_location:
                      typeof window !== "undefined" ? window.location.href : "",
                    form_name: "Header Telegram",
                  })
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition-colors duration-200 hover:border-blue-500/30 hover:bg-blue-500/5 hover:text-blue-600"
                aria-label="Telegram ADLight"
              >
                <Send aria-hidden="true" className="ml-0.5 h-4 w-4" />
              </a>
              <a
                href={SITE_CONTACTS.socials.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => handleWhatsappClick(e, "Header")}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition-colors duration-200 hover:border-[#25D366]/40 hover:bg-[#25D366]/10 hover:text-[#1ebe5d]"
                aria-label="WhatsApp ADLight"
              >
                <WhatsAppIcon className="h-4 w-4" />
              </a>
            </div>

            {/* 3. Кликабельный телефон и график */}
            <a
              href={`tel:${SITE_CONTACTS.phoneRaw}`}
              onClick={async () => {
                const { handleTrackedClick } = await import("@/lib/clickTracker");
                handleTrackedClick({ type: "phone", source: "Header" });
              }}
              className="group flex items-center gap-2.5 whitespace-nowrap border-r border-slate-200 pr-5 text-sm font-bold text-slate-800 transition-colors duration-200"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-orange-500 transition-colors duration-200 group-hover:border-orange-500/30 group-hover:bg-orange-500/10 group-hover:text-orange-600">
                <Phone aria-hidden="true" className="h-3.5 w-3.5" />
              </div>
              <div className="text-left leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {SITE_CONTACTS.workingHoursShort}
                </span>
                <span className="text-slate-900 transition-colors group-hover:text-orange-600">
                  {SITE_CONTACTS.phone}
                </span>
              </div>
            </a>

            <Button
              onClick={() => openConsultation(COMMON_HEADER_DICT.consultationModal)}
              variant="solid"
              className="whitespace-nowrap px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider"
            >
              {COMMON_HEADER_DICT.consultationCta}
            </Button>

            {/* Вход в CRM */}
            <Button
              href="/admin/leads"
              variant="lightGlass"
              className={`group flex h-9 w-9 items-center justify-center rounded-xl p-0 shadow-sm transition-colors duration-200 hover:shadow-md ${
                isAdminActive
                  ? "border-orange-500/50 bg-orange-50 text-orange-600 shadow-orange-100/50"
                  : "border-slate-200 bg-white text-slate-700 hover:border-orange-500/30 hover:text-orange-500"
              }`}
              title={COMMON_HEADER_DICT.adminTitle}
              aria-label={COMMON_HEADER_DICT.adminTitle}
            >
              <User
                aria-hidden="true"
                className={`h-4 w-4 transition-colors duration-200 ${
                  isAdminActive
                    ? "text-orange-600"
                    : "group-hover:text-orange-500"
                }`}
              />
            </Button>

            {/* Кнопка меню на десктопе */}
            <button
              type="button"
              onClick={handleToggleMenu}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
              className="group flex cursor-pointer select-none items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-800 shadow-sm transition-colors duration-200 hover:border-orange-500/30 hover:text-orange-600 active:scale-95"
            >
              <span className="text-xs font-extrabold uppercase tracking-wider transition-colors group-hover:text-orange-600">
                {COMMON_HEADER_DICT.menuButtonDesktop}
              </span>
              {isOpen ? (
                <X aria-hidden="true" className="h-4 w-4 text-orange-500" />
              ) : (
                <Menu
                  aria-hidden="true"
                  className="h-4 w-4 text-slate-600 transition-colors group-hover:text-orange-500"
                />
              )}
            </button>
          </div>

          {/* МОБИЛЬНЫЕ КНОПКИ БЫСТРОЙ СВЯЗИ */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={SITE_CONTACTS.socials.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => handleWhatsappClick(e, "Header Mobile Quick Icon")}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-green-200/80 bg-green-50 text-[#1ebe5d] shadow-xs transition-colors hover:bg-[#25D366] hover:text-white active:scale-95"
              aria-label="WhatsApp"
              title="Написать в WhatsApp"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>

            <a
              href={SITE_CONTACTS.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackClientConversion("click_instagram", {
                  page_location:
                    typeof window !== "undefined" ? window.location.href : "",
                  form_name: "Header Mobile Quick Instagram",
                })
              }
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-pink-200/80 bg-pink-50 text-pink-600 shadow-xs transition-colors hover:bg-pink-600 hover:text-white active:scale-95"
              aria-label="Instagram"
              title="Наш Instagram"
            >
              <Instagram aria-hidden="true" className="h-4 w-4" />
            </a>

            <a
              href={`tel:${SITE_CONTACTS.phoneRaw}`}
              onClick={async () => {
                const { handleTrackedClick } = await import("@/lib/clickTracker");
                handleTrackedClick({
                  type: "phone",
                  source: "Header Mobile Quick Phone",
                });
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200/80 bg-orange-50 text-orange-600 shadow-xs transition-colors hover:bg-orange-500 hover:text-white active:scale-95"
              aria-label="Позвонить"
              title="Позвонить"
            >
              <Phone aria-hidden="true" className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={handleToggleMenu}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
              className="group ml-1 flex cursor-pointer select-none items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 shadow-sm transition-colors duration-200 hover:border-orange-500/30 hover:text-orange-600 active:scale-95 sm:px-5 sm:py-2.5"
            >
              <span className="hidden text-xs font-extrabold uppercase tracking-wider transition-colors group-hover:text-orange-600 sm:inline">
                {COMMON_HEADER_DICT.menuButtonMobile}
              </span>
              {isOpen ? (
                <X aria-hidden="true" className="h-4 w-4 text-orange-500" />
              ) : (
                <Menu
                  aria-hidden="true"
                  className="h-4 w-4 text-slate-600 transition-colors group-hover:text-orange-500"
                />
              )}
            </button>
          </div>
        </div>

        {/* Вторая полоса навигации на десктопе */}
        <nav
          className="hidden border-t border-slate-200/60 bg-slate-50/75 lg:block"
          aria-label="Навигация по разделам"
        >
          <div className="container relative mx-auto flex h-9 items-center justify-center gap-8 px-4">
            {COMMON_NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname?.startsWith(`${item.href}/`);

              if (item.href === SITE_LINKS.services.root) {
                return (
                  <div
                    key={item.href}
                    className="group relative flex h-full items-center"
                    onMouseEnter={() => setIsServicesDropdownOpen(true)}
                    onMouseLeave={() => setIsServicesDropdownOpen(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setIsServicesDropdownOpen(false);
                    }}
                  >
                    <Link
                      href={item.href}
                      aria-haspopup="true"
                      aria-expanded={isServicesDropdownOpen}
                      className={`relative inline-flex h-full items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-wider transition-colors ${
                        isActive
                          ? "text-orange-600"
                          : "text-slate-600 hover:text-slate-950"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-3 w-3 transition-transform duration-200 ${
                          isServicesDropdownOpen ? "rotate-180 text-orange-600" : "group-hover:rotate-180"
                        }`}
                      />
                      {isActive && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-orange-500" />
                      )}
                    </Link>

                    {/* SSR-выпадающее меню услуг для быстрой навигации и индексации */}
                    <div
                      className={`absolute left-1/2 top-full z-50 w-[860px] -translate-x-1/2 pt-1.5 transition-all duration-200 ${
                        isServicesDropdownOpen
                          ? "visible translate-y-0 opacity-100 pointer-events-auto"
                          : "invisible -translate-y-1 opacity-0 pointer-events-none group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-focus-within:pointer-events-auto"
                      }`}
                    >
                      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-900/10">
                        <div className="grid grid-cols-4 gap-5">
                          {CATALOG_SERVICES.map((group) => (
                            <div key={group.id} className="space-y-2.5">
                              <p className="border-b border-slate-100 pb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                                {group.category}
                              </p>
                              <ul className="space-y-1">
                                {group.items.map((service) => (
                                  <li key={service.link}>
                                    <Link
                                      href={service.link}
                                      onClick={() => setIsServicesDropdownOpen(false)}
                                      className="block rounded-lg px-2 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
                                    >
                                      {service.title}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <Link
                            href={SITE_LINKS.services.volumeLetters}
                            onClick={() => setIsServicesDropdownOpen(false)}
                            className="text-xs font-extrabold text-slate-700 transition-colors hover:text-orange-600"
                          >
                            12 технологий объёмных букв →
                          </Link>
                          <Link
                            href={SITE_LINKS.services.root}
                            onClick={() => setIsServicesDropdownOpen(false)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-extrabold text-orange-600 transition-colors hover:bg-orange-100"
                          >
                            <span>Все услуги и цены</span>
                            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative inline-flex h-full items-center whitespace-nowrap text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    isActive
                      ? "text-orange-600"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-orange-500" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <MobileMenu isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
