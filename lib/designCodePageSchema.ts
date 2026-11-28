// lib/designCodePageSchema.ts

import { SITE_CONTACTS, SITE_URL } from "@/config/site";
import {
  DESIGN_CODE_ALGORITHM_STEPS,
  DESIGN_CODE_FAQ,
  DESIGN_CODE_SOURCES,
  DESIGN_CODE_TABS_DATA,
  DESIGN_CODE_TABS_LIST,
  DESIGN_CODE_WAYS,
} from "@/dictionaries/design-code";

/**
 * Формирует комплексный Schema.org @graph для страницы /design-code:
 * WebPage (speakable), Article (с цитированием официальных НПА),
 * 2x HowTo (согласование и расчёт МРП), FAQPage, ItemList и Service.
 */
export function buildDesignCodePageJsonLd() {
  const pageUrl = `${SITE_URL}/design-code`;
  const heroImageUrl = `${SITE_URL}/images/pages/design-code-hero.jpg`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": pageUrl,
        url: pageUrl,
        name: "Дизайн-код Астаны 2026–2027 | Постановление № 510-2987, правила и согласование",
        description:
          "Подробная памятка по Дизайн-коду г. Астаны (Постановление акимата от 25.08.2026 № 510-2987) и Правилам администрирования от 17.11.2026. Переходный период до 01.01.2027, требования, сроки и ставки МРП.",
        inLanguage: "ru-KZ",
        datePublished: "2026-01-01",
        dateModified: "2026-11-28",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: [
            "h1",
            "#overview-heading",
            "#summary-tldr",
            "#key-facts",
            "#authorities-heading",
            "#algorithm-heading",
            "#deadlines-table",
            "#penalties",
            "#checklist-heading",
            "#fees-heading",
            "#faq-heading",
          ],
        },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Дизайн-код Астаны", item: pageUrl },
          ],
        },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: heroImageUrl,
          width: 1200,
          height: 630,
        },
      },
      {
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        url: pageUrl,
        headline: "Дизайн-код Астаны 2026–2027: правила вывесок, фасадов и алгоритм согласования",
        description:
          "Официальный разбор Постановления акимата г. Астаны от 25.08.2026 № 510-2987 и Правил администрирования (с 17.11.2026): сроки, Центр урбанистики, Astana Type, запреты, штрафы по КоАП РК и ставки НК РК.",
        inLanguage: "ru-KZ",
        datePublished: "2026-01-01",
        dateModified: "2026-11-28",
        image: {
          "@type": "ImageObject",
          url: heroImageUrl,
          width: 1200,
          height: 630,
        },
        about: [
          {
            "@type": "Thing",
            name: "Дизайн-код города Астаны",
            description:
              "Постановление акимата г. Астаны от 25 августа 2026 года № 510-2987 и Правила его администрирования от 17 ноября 2026 года",
          },
          {
            "@type": "City",
            name: "Астана",
            sameAs: "https://www.wikidata.org/wiki/Q1520",
          },
        ],
        citation: DESIGN_CODE_SOURCES.map((source) => ({
          "@type": "CreativeWork",
          name: source.title,
          url: source.url,
        })),
        author: { "@type": "Organization", name: SITE_CONTACTS.name, url: SITE_URL },
        publisher: {
          "@type": "Organization",
          name: SITE_CONTACTS.name,
          url: SITE_URL,
          logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 200, height: 60 },
        },
      },
      {
        "@type": "HowTo",
        name: "Как согласовать вывеску или фасад по Дизайн-коду Астаны",
        description:
          "Пошаговый алгоритм согласования по Правилам администрирования (действуют с 17 ноября 2026 года): от подготовки эскиза до получения заключения.",
        totalTime: "P5D",
        step: DESIGN_CODE_ALGORITHM_STEPS.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.title,
          text: `${s.desc} ${s.bullets.join(" ")}`,
        })),
      },
      {
        "@type": "HowTo",
        name: "Как рассчитать плату за размещение наружной рекламы в Астане",
        description: "Пошаговый расчёт ежемесячной платы за вывеску согласно ст. 655–656 НК РК.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Определите тип рекламной конструкции",
            text: "Найдите свой тип в таблице ст. 655 НК РК: лайтбокс, вывеска до 2 кв.м, панно и др. Вывеска у входа в пределах лимита площади рекламой не считается.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Уточните местоположение",
            text: "Столица и города республиканского значения, областной город или районный центр — от этого зависит ставка.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Найдите ставку в МРП",
            text: "Для столицы: лайтбокс — 3 МРП/мес., реклама до 2 кв.м — 2 МРП, от 10 до 20 кв.м — 20 МРП.",
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "Умножьте ставку на МРП текущего года",
            text: "МРП действует на 1-е число каждого месяца размещения (в 2026 году 1 МРП = 4 325 ₸).",
          },
          {
            "@type": "HowToStep",
            position: 5,
            name: "Оплатите до 25-го числа текущего месяца",
            text: "Первый месяц — до подачи уведомления. Далее — ежемесячно не позднее 25-го числа по месту размещения.",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: DESIGN_CODE_FAQ.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      {
        "@type": "ItemList",
        name: "Типы наружной рекламной конструкции в Астане",
        description: "Полный перечень допустимых видов конструкций согласно Дизайн-коду Астаны",
        itemListElement: DESIGN_CODE_TABS_LIST.flatMap((tab, tabIdx) =>
          DESIGN_CODE_TABS_DATA[tab.id].map((item, i) => ({
            "@type": "ListItem",
            position: tabIdx * 10 + i + 1,
            name: item.t,
            description: item.d,
          }))
        ),
      },
      {
        "@type": "Service",
        name: "Согласование вывески по Дизайн-коду Астаны",
        description:
          "Подготовка эскиза, проверка в Центре урбанистики Астаны, узаконивание названия по Закону «О языках» и подача уведомления через eLicense / eGov.",
        provider: {
          "@type": "Organization",
          name: SITE_CONTACTS.name,
          url: SITE_URL,
          telephone: SITE_CONTACTS.phone,
        },
        areaServed: {
          "@type": "City",
          name: "Астана",
          sameAs: "https://www.wikidata.org/wiki/Q1520",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Способы узаконивания названия вывески",
          itemListElement: DESIGN_CODE_WAYS.map((way, i) => ({
            "@type": "Offer",
            position: i + 1,
            name: way.title,
            description: way.desc,
          })),
        },
      },
    ],
  };
}
