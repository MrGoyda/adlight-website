import type { PortfolioTagId, ProjectCategory } from "@/lib/projectsData";

export interface HighlightDefinition {
  id: ProjectCategory | PortfolioTagId | "fresh";
  label: string;
}

export const HIGHLIGHT_COLLECTIONS: HighlightDefinition[] = [
  { id: "fresh", label: "Новые работы" },
  { id: "letters", label: "Объёмные буквы" },
  { id: "lightbox", label: "Лайтбоксы" },
  { id: "neon", label: "Неон" },
  { id: "entrance", label: "Входные группы" },
  { id: "roof", label: "Крышные" },
  { id: "panel", label: "Кронштейны" },
  { id: "interior", label: "Интерьер" },
  { id: "window-branding", label: "Витрины" },
  { id: "stands", label: "Стенды" },
];

export const PORTFOLIO_HIGHLIGHTS_DICT = {
  sectionLabel: "Истории выполненных проектов",
  swipeHint: "Листайте",
  modal: {
    nextCollectionLabel: "Дальше",
    consultationCta: "Бесплатная консультация",
    caseLinkLabel: "Кейс",
    consultationTitle: "Бесплатная консультация",
    consultationSubtitlePrefix: "Оставьте контакты — рассчитаем стоимость и проконсультируем по проекту",
    consultationButtonText: "Получить консультацию",
  },
} as const;

export const PORTFOLIO_BENTO_DICT = {
  badge: "Портфолио объектов",
  titleLead: "Реализованные ",
  titleAccent: "проекты ADLight",
  titleTail: " в Астане",
  subtitle:
    "Световые вывески, объёмные буквы, неон и входные группы с реальными сроками и бюджетами. Откройте любой кейс для деталей.",
  allWorksLabel: "Все работы",
  moreCardTitle: "Смотреть все проекты",
  moreCardCta: "Перейти в каталог",
} as const;

import { SITE_CONTACTS, SITE_FACTS } from "@/config/site";

export const HOME_HERO_DICT = {
  metadata: {
    title: "Наружная и интерьерная реклама в Астане — вывески под ключ | ADLight",
    description:
      `Производственное агентство ${SITE_CONTACTS.name} в Астане: объёмные буквы, лайтбоксы, неон, интерьерная реклама, крышные установки, брендирование авто и согласование в 3 инстанциях. Свой цех, от ${SITE_FACTS.minLeadTimeDays} дней, гарантия ${SITE_FACTS.warrantyMonths} месяцев.`,
  },
  badge: {
    rating: "★★★★★ Отзывы в 2GIS и Google",
    workshop: `Собственный цех в г. ${SITE_CONTACTS.locality}`,
    projectsCount: `${SITE_FACTS.projectsCount} объектов с ${SITE_FACTS.foundedYear} года`,
  },
  titleLead: "Наружная и интерьерная реклама, ",
  titleAccent: "вывески в Астане",
  titleTail: " под ключ",
  subtitle:
    `Собственный ЧПУ-цех (${SITE_CONTACTS.address}): изготавливаем объёмные буквы, лайтбоксы, неон, интерьерные логотипы, крышные установки и брендируем авто от ${SITE_FACTS.minLeadTimeDays} дней. Согласование в 3 инстанциях Астаны и гарантия до ${SITE_FACTS.warrantyMonths} месяцев.`,
  actions: {
    consultationLabel: "Бесплатная консультация",
    consultationSource: "Hero — Бесплатная консультация",
    consultationTitle: "Бесплатная консультация",
    consultationSubtitle:
      "Оставьте ваш номер — инженер подскажет по срокам, материалам, стоимости и дизайн-коду Астаны.",
    consultationButtonText: "Получить консультацию",
    whatsappLabel: "Написать в WhatsApp",
    whatsappMessage: "Здравствуйте! Хочу проконсультироваться по заказу вывески.",
    whatsappSource: "Hero WhatsApp",
  },
} as const;
