import React from "react";
import { Metadata } from "next";
import { COMPANY_NAP } from "@/dictionaries/common";
import { CONTACTS_DICT } from "@/dictionaries/contacts";
import { SITE_FACTS, SITE_URL } from "@/config/site";
import { buildLocalBusinessJsonLd } from "@/lib/contactsSchema";
import { constructMetadata } from "@/lib/seo";

const contactsTitle = `Контакты ${COMPANY_NAP.name} | Наружная реклама в г. ${COMPANY_NAP.locality}`;
const contactsDescription = `Контакты компании ${COMPANY_NAP.name} в г. ${COMPANY_NAP.locality}. Цех: ${COMPANY_NAP.address}, офис продаж: ${COMPANY_NAP.officeAddress}. Телефон: ${COMPANY_NAP.phone}. Реквизиты: ${COMPANY_NAP.owner}.`;
const contactsOgImage = `${SITE_URL}/images/pages/contacts-preview.png`;
const contactsOgAlt = `Контакты ${COMPANY_NAP.name} в Астане — цех и офис продаж`;

const baseContactsMeta = constructMetadata({
  title: contactsTitle,
  description: contactsDescription,
  canonicalUrl: `${SITE_URL}/contacts`,
  image: contactsOgImage,
  keywords: [
    "контакты adlight",
    "адрес цеха рекламы астана",
    "телефон вывески астана",
    "ИП Гойденко",
    "где заказать вывеску астана",
    "производство рекламы аспара 7",
    "офис adlight култобе 11",
    "сарыаркинский район вывески",
  ],
});

export const metadata: Metadata = {
  ...baseContactsMeta,
  openGraph: {
    title: contactsTitle,
    description: contactsDescription,
    url: `${SITE_URL}/contacts`,
    siteName: COMPANY_NAP.name,
    locale: "ru_RU",
    type: "website",
    images: [
      {
        url: contactsOgImage,
        width: 1200,
        height: 630,
        alt: contactsOgAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: contactsTitle,
    description: contactsDescription,
    images: [
      {
        url: contactsOgImage,
        alt: contactsOgAlt,
      },
    ],
  },
};

export default function ContactsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const baseBusiness = buildLocalBusinessJsonLd();

  const businessSchema = {
    ...baseBusiness,
    alternateName: "Рекламно-производственная компания ADLight",
    legalName: COMPANY_NAP.owner,
    taxID: COMPANY_NAP.iin,
    foundingDate: String(SITE_FACTS.foundedYear),
    image: [
      `${SITE_URL}/adlight-logo-full.webp`,
      `${SITE_URL}/images/pages/contacts-preview.png`,
    ],
    email: COMPANY_NAP.emailPersonal,
    url: `${SITE_URL}/contacts`,
    hasMap: [COMPANY_NAP.maps.googleSearch, COMPANY_NAP.maps.gisWorkshop],
    priceRange: "₸₸",
    currenciesAccepted: "KZT",
    paymentAccepted: "Cash, Credit Card, Bank Transfer",
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: COMPANY_NAP.phoneRaw,
        email: COMPANY_NAP.emailPersonal,
        contactType: "sales",
        areaServed: "KZ",
        availableLanguage: ["Russian", "Kazakh"],
      },
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        url: COMPANY_NAP.socials.whatsapp,
        areaServed: "KZ",
        availableLanguage: ["Russian", "Kazakh"],
      },
    ],
    department: [
      {
        "@type": "LocalBusiness",
        name: "ADLight — Производственный цех",
        telephone: COMPANY_NAP.phoneRaw,
        hasMap: COMPANY_NAP.maps.gisWorkshop,
        address: {
          "@type": "PostalAddress",
          streetAddress: "ул. Аспара 7",
          addressLocality: COMPANY_NAP.locality,
          addressRegion: "Сарыаркинский район",
          postalCode: "010000",
          addressCountry: "KZ",
        },
      },
      {
        "@type": "LocalBusiness",
        name: "ADLight — Офис продаж",
        telephone: COMPANY_NAP.phoneRaw,
        hasMap: COMPANY_NAP.maps.gisOffice,
        address: {
          "@type": "PostalAddress",
          streetAddress: "пер. Култобе, 11",
          addressLocality: COMPANY_NAP.locality,
          postalCode: "010000",
          addressCountry: "KZ",
        },
      },
    ],
    sameAs: [
      COMPANY_NAP.socials.instagram,
      COMPANY_NAP.socials.whatsapp,
      COMPANY_NAP.socials.telegram,
    ],
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Казахстан",
    },
  };

  const contactPageSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${SITE_URL}/contacts/#webpage`,
    url: `${SITE_URL}/contacts`,
    name: `Контакты ${COMPANY_NAP.name} — Астана`,
    inLanguage: "ru-RU",
    mainEntity: {
      "@id": `${SITE_URL}/#localbusiness`,
    },
  };

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Главная",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Контакты",
        item: `${SITE_URL}/contacts`,
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CONTACTS_DICT.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {children}
    </>
  );
}
