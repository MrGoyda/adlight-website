// dictionaries/common.ts

import { SITE_CONTACTS, SITE_FACTS, SITE_LINKS } from "@/config/site";
import type { ContactLocation } from "@/lib/contactsSchema";

export const COMPANY_NAP = {
  ...SITE_CONTACTS,
  bankName: SITE_CONTACTS.bank,
  country: "KZ",
};

export const COMMON_NAV_LINKS = [
  { label: "Главная", href: SITE_LINKS.home },
  { label: "Услуги", href: SITE_LINKS.services.root },
  { label: "Портфолио", href: SITE_LINKS.portfolio },
  { label: "Дизайн-код", href: SITE_LINKS.designCode },
  { label: "Контакты", href: SITE_LINKS.contacts },
  { label: "Цены и расчёт", href: SITE_LINKS.calculator }
];

export const COMMON_BUTTONS = {
  getQuote: "Узнать стоимость",
  calculateOnline: "Рассчитать онлайн",
  getConsultation: "Получить консультацию",
  sendRequest: "Отправить заявку",
  moreDetails: "Подробнее",
  allWorks: "Все работы"
};

// Единый список 5 основных шагов работы с клиентом для всего сайта (Single Source of Truth)
export const COMMON_STEPS = [
  { step: "01", title: "Заявка", desc: "Фото места и размеры" },
  { step: "02", title: "Макет", desc: "Визуализация на фасаде" },
  { step: "03", title: "Смета", desc: "Прозрачный расчет" },
  { step: "04", title: "Производство", desc: "3-7 дней в цехе" },
  { step: "05", title: "Монтаж", desc: "Установка и подключение" }
];

// Официальный регламент согласования вывесок и наружной рекламы в Астане (3 инстанции / 3 печати)
export const ASTANA_APPROVAL_AUTHORITIES = [
  {
    id: "languages",
    name: "Управление по развитию языков и архивного дела города Астаны",
    shortName: "Управление по развитию языков",
    role: "Согласование текстов вывесок, языковой политики и ономастики (корректность написания на казахском и русском языках).",
  },
  {
    id: "urbanism",
    name: "Центр урбанистики города Астаны",
    shortName: "Центр урбанистики Астаны",
    role: "Проверка соответствия дизайн-коду, пространственному развитию столицы и эстетике фасада.",
  },
  {
    id: "architecture",
    name: "Управление архитектуры, градостроительства и земельных отношений города Астаны",
    shortName: "Управление архитектуры Астаны",
    role: "Официальное градостроительное согласование размещения конструкции и эскизного проекта.",
  },
] as const;

export const ASTANA_APPROVAL_SUMMARY =
  "Полное согласование эскизного проекта в 3 профильных инстанциях Астаны с получением 3 официальных печатей.";

export interface DesignCodeChecklistItem {
  id: string;
  title: string;
  description: string;
  showAuthorities?: boolean;
}

export const DESIGN_CODE_BLOCK_DICT = {
  badge: "Бесплатно при заказе вывески",
  titleLead: "Согласование вывески ",
  titleAccent: "в 3 инстанциях Астаны — бесплатно",
  subtitle:
    "Защищаем от штрафов и предписаний на демонтаж. Берём на себя весь цикл: от фотопривязки по Дизайн-коду Астаны до получения 3 официальных печатей.",
  source: "Форма: Бесплатное согласование вывески",
  modal: {
    title: "Согласование вывески в Астане",
    subtitle:
      "Проверим вашу вывеску на соответствие Дизайн-коду Астаны и подскажем порядок получения 3 официальных печатей.",
    buttonText: "Проверить вывеску",
  },
  actions: {
    primaryLabel: "Получить согласование",
    guideLabel: "Гид по Дизайн-коду",
    guideHref: "/design-code",
  },
  checklist: [
    {
      id: "audit",
      title: "Полный аудит фасада",
      description:
        "Проверяем допустимые габариты, цвет и формат вывески по паспорту здания и правилам Дизайн-кода Астаны.",
    },
    {
      id: "sketch",
      title: "Разработка эскизного проекта",
      description:
        "Готовим фотопривязки «до / после», чертежи с размерами и полный эскизный альбом для подачи.",
    },
    {
      id: "approvals",
      title: "Согласование в 3 инстанциях (3 официальные печати)",
      description:
        "Сопровождаем весь маршрут согласования в Астане до получения печатей от всех трёх профильных организаций:",
      showAuthorities: true,
    },
  ] as DesignCodeChecklistItem[],
  documentCard: {
    title: "Эскизный проект",
    status: "Одобрено • 3 печати Астаны",
    imageSrc: "/images/pages/design-code-approved-stamps.webp",
    imageAlt:
      "Согласованный эскизный проект вывески «Empire of The Great Steppe» в Астане с тремя официальными печатями (Управление по развитию языков, Центр урбанистики, Управление архитектуры) — ADLight",
    caption:
      "Реальный согласованный эскиз вывески «Empire of The Great Steppe» (пр. Кабанбай батыра, 11): соответствует Дизайн-коду Астаны, получены все 3 печати.",
  },
} as const;

export const COMMON_HEADER_DICT = {
  logoAlt: "ADLight — Изготовление вывесок и наружной рекламы в Астане",
  logoAriaLabel: "ADLight — Наружная реклама в Астане",
  productionLabel: "Наше производство",
  consultationCta: "Получить консультацию",
  adminTitle: "Панель администратора",
  menuButtonDesktop: "МЕНЮ",
  menuButtonMobile: "Меню",
  whatsappMessage: "Здравствуйте! Хочу заказать вывеску.",
  consultationModal: {
    source: "Хедер (Кнопка заявки)",
    title: "Быстрая консультация",
    subtitle: `Оставьте ваши контакты. Наш специалист перезвонит в течение ${SITE_FACTS.responseTimeMinutes} минут для консультации.`,
    buttonText: "Получить консультацию",
  },
  mobileMenu: {
    pagesTitle: "Основные страницы",
    toolsTitle: "Прайс-лист и смета",
    pricingLinkLabel: "Цены и расчёт сметы",
    contactsTitle: "Контактная информация",
    workshopLabel: "Производство (Цех):",
    officeLabel: "Офис:",
    phoneLabel: "Телефон:",
    emailLabel: "Email:",
    hoursLabel: "Режим работы:",
    crmLabel: "CRM Панель",
    requestLabel: "Оставить заявку",
    modalSource: "Мобильное меню",
    modalTitle: "Заявка на консультацию",
    modalSubtitle: `Оставьте контактные данные, и мы свяжемся с вами в течение ${SITE_FACTS.responseTimeMinutes} минут`,
  },
} as const;

export const COMMON_FOOTER_DICT = {
  logoAlt: "ADLight — Рекламное агентство полного цикла в Астане: изготовление вывесок и наружной рекламы",
  aboutText: `Производственная компания наружной рекламы полного цикла в Астане. Изготавливаем вывески любой сложности с ${SITE_FACTS.foundedYear} года. Собственный сборочный цех, гарантия до ${SITE_FACTS.warrantyYears} лет, согласование с Акиматом.`,
  requisitesTitle: "Реквизиты компании",
  columns: {
    lettersAndInterior: "Буквы и Интерьер",
    outdoorAndServices: "Наружная реклама и Услуги",
    contacts: "Контакты",
    mainSectionsAria: "Основные разделы сайта",
  },
  onlineOrdersNote: "Приём заявок онлайн: 24/7",
  routesTitle: "Проложить маршрут:",
  routesAriaLabel: "Маршрут на карте",
  routes: {
    gisWorkshop: "2GIS Цех",
    gisOffice: "2GIS Офис",
    google: "Google",
  },
  routeLinks: [
    {
      id: "gis-workshop",
      source: "2gis",
      label: "2GIS Цех",
      ariaLabel: "Открыть маршрут до цеха в 2GIS",
      href: SITE_CONTACTS.maps.gisWorkshop,
      hoverClass: "hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800",
    },
    {
      id: "gis-office",
      source: "2gis",
      label: "2GIS Офис",
      ariaLabel: "Открыть маршрут до офиса в 2GIS",
      href: SITE_CONTACTS.maps.gisOffice,
      hoverClass: "hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800",
    },
    {
      id: "google",
      source: "google",
      label: "Google",
      ariaLabel: "Открыть маршрут в Google Картах",
      href: SITE_CONTACTS.maps.googleSearch,
      hoverClass: "hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-800",
    },
  ],
  ctaServiceLabel: "Рассчитать стоимость",
  ctaPricingLabel: "Прайс и расчёт сметы",
  whatsappMessage: "Здравствуйте! Хочу обсудить заказ вывески.",
  mainLinks: [
    { label: "Все услуги", href: SITE_LINKS.services.root },
    { label: "Портфолио работ", href: SITE_LINKS.portfolio },
    { label: "Прайс и расчёт сметы", href: SITE_LINKS.calculator },
    { label: "Дизайн-код Астаны", href: SITE_LINKS.designCode },
    { label: "Контакты", href: SITE_LINKS.contacts },
  ],
  copyrightSuffix: "Изготовление вывесок и наружной рекламы в Астане. Все права защищены.",
  privacyLabel: "Политика конфиденциальности",
  offerLabel: "Договор оферты",
} as const;

export const COMMON_TRUST_BADGE = `${SITE_FACTS.projectsCount} объектов с ${SITE_FACTS.foundedYear} года • ${SITE_FACTS.ratingLabel}`;

export const COMMON_CONTACTS_LOCATIONS: ContactLocation[] = [
  {
    id: "workshop",
    tabLabel: "Цех",
    title: "Производственный цех ADLight",
    street: "ул. Аспара 7",
    city: SITE_CONTACTS.locality,
    note: "Сарыаркинский район • ЧПУ-сборка, фрезеровка, печать и выдача заказов",
    embedUrl: SITE_CONTACTS.maps.googleWorkshopEmbed,
    gisUrl: SITE_CONTACTS.maps.gisWorkshop,
    yandexUrl: SITE_CONTACTS.maps.yandexSearch,
    googleUrl: SITE_CONTACTS.maps.googleSearch,
  },
  {
    id: "office",
    tabLabel: "Офис",
    title: "Офис продаж ADLight",
    street: "пер. Култобе, 11",
    city: SITE_CONTACTS.locality,
    note: "Консультации, образцы материалов и подписание договоров",
    embedUrl: SITE_CONTACTS.maps.googleOfficeEmbed,
    gisUrl: SITE_CONTACTS.maps.gisOffice,
    yandexUrl: SITE_CONTACTS.maps.yandexOfficeSearch,
    googleUrl: SITE_CONTACTS.maps.googleOfficeSearch,
  },
];
