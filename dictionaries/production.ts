// dictionaries/production.ts

export interface ProductionDetailItem {
  iconName: string;
  title: string;
  desc: string;
  color: string;
}

export const PRODUCTION_DETAILS: ProductionDetailItem[] = [
  {
    iconName: "BadgePercent",
    title: "Прямая цена без посредников",
    desc: "Заказываете напрямую в цеху, не переплачивая 20–30% комиссии рекламным агентствам-перекупам.",
    color: "text-orange-600 bg-orange-50 border-orange-100",
  },
  {
    iconName: "Clock",
    title: "Сроки от 3 дней без очередей",
    desc: "Свой ЧПУ-раскрой и печатный комплекс: не ждём сторонних подрядчиков и сами контролируем этапы.",
    color: "text-blue-600 bg-blue-50 border-blue-100",
  },
  {
    iconName: "CheckCircle2",
    title: "Проверка сборки и электрики",
    desc: "Герметизируем и обязательно проверяем подсветку каждого элемента в цеху до выезда на монтаж.",
    color: "text-emerald-600 bg-emerald-50 border-emerald-100",
  },
  {
    iconName: "MapPin",
    title: "Открытый цех на ул. Аспара, 7",
    desc: "Можете приехать на производство, вживую посмотреть материалы, образцы букв и сборку вашего заказа.",
    color: "text-purple-600 bg-purple-50 border-purple-100",
  },
];

export const PRODUCTION_SECTION_DICT = {
  badge: "Собственное производство в Астане",
  titleLead: "Мы не перекупщики. ",
  titleSubLead: "Мы — ",
  titleAccent: "производители!",
  subtitle:
    "Полный производственный цикл в Астане: от высокоточного ЧПУ-раскроя листовых материалов до интерьерной УФ-печати и монтажа. Никаких посредников, строгое соблюдение сроков.",
  actions: {
    calcLabel: "Рассчитать вывеску",
    calcHref: "/calculator",
    aboutLabel: "О нашем производстве",
    aboutHref: "/production",
  },
  passport: {
    title: "Паспорт производства",
    imagePath: "/images/pages/production-workshop.webp",
    imageAlt:
      "Собственный печатный и сборочный цех ADLight в Астане (ул. Аспара, 7): широкоформатный и УФ-планшетный принтеры, стеллажи с плёнкой и сборочные столы для производства вывесок",
    equipmentTitle: "Оборудование ЧПУ и печати:",
    equipment: [
      "Лазер",
      "Фрезер ЧПУ",
      "Бортогиб",
      "Сольвент",
      "Экосольвент",
      "УФ планшет",
      "УФ рулон",
      "УФ DTF",
    ],
    staffTitle: "Команда (15 штатных специалистов):",
    staff: ["Архитекторы", "Дизайнеры", "Сборщики-макетчики", "Монтажники"],
  },
} as const;
