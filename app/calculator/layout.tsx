import { Metadata } from "next";
import React from "react";
import { SITE_CONTACTS, SITE_PRICES, SITE_URL } from "@/config/site";
import { constructMetadata } from "@/lib/seo";

export const metadata: Metadata = constructMetadata({
  title: `Цены на вывески и расчёт сметы в ${SITE_CONTACTS.locality} | Прайс-лист ADLight`,
  description: `Актуальный прайс-лист на изготовление вывесок в ${SITE_CONTACTS.locality}: объёмные буквы ${SITE_PRICES.volumeLetters}, лайтбоксы ${SITE_PRICES.lightboxes}, неон ${SITE_PRICES.neon}. Выберите позиции для расчёта точной сметы.`,
  canonicalUrl: `${SITE_URL}/calculator`,
  image: "/images/pages/services-lightboxes.webp",
  keywords: [
    "калькулятор вывески астана",
    "сколько стоит вывеска астана",
    "цена объемных букв астана",
    "рассчитать стоимость лайтбокса",
    "онлайн расчет наружной рекламы",
    "калькулятор стоимости рекламы",
    "цена неоновой вывески астана",
  ],
});

export default function CalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}