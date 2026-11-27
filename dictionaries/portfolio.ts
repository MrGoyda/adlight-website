// dictionaries/portfolio.ts

import { SITE_CONTACTS, SITE_FACTS, SITE_LINKS, SITE_PRICES } from "@/config/site";

export const PORTFOLIO_DICT = {
  breadcrumbs: {
    home: "Главная",
    current: "Портфолио",
  },
  badge: "Галерея проектов ADLight",
  title: {
    prefix: "Наши ",
    highlight: "работы",
  },
  subtitle: "Портфолио выполненных работ в Астане. Готовые проекты от интерьерных неоновых вывесок до крышных рекламных установок.",
  gridHeading: "Каталог выполненных работ ADLight",
  ctaSource: "Страница: Портфолио",
  notFound: {
    title: "Проектов не найдено",
    desc: "Попробуйте выбрать другую категорию",
  },
  filters: {
    ariaLabel: "Фильтр проектов по категориям",
    scrollLeft: "Скролл фильтра влево",
    scrollRight: "Скролл фильтра вправо",
  },
  pagination: {
    loadMore: "Показать ещё проекты",
    loadingMore: "Загружаем проекты...",
    shownPrefix: "Показано",
    ofLabel: "из",
    allLoaded: "Все проекты загружены",
    errorText: "Не удалось загрузить проекты. Проверьте соединение.",
    retryButton: "Повторить",
  },
  caseDetails: {
    notFoundTitle: "Проект не найден",
    backToPortfolio: "Назад в портфолио",
    yearSuffix: "год",
    instagramFallbackCta: "Смотреть в Instagram",
    ctaSourcePrefix: "Кейс:",
    challengeTitle: "Задача",
    processTitle: "Процесс",
    solutionTitle: "Решение",
    cta: {
      title: "Понравился результат?",
      subtitle: "Рассчитайте стоимость похожей вывески",
      button: "Рассчитать вывеску",
    },
    specs: {
      title: "Детали проекта",
      face: "Лицевая часть",
      body: "Борт / Корпус",
      light: "Светотехника",
      warranty: "Гарантия",
      defaultWarranty: `до ${SITE_FACTS.warrantyMonths} месяцев`,
    },
    questions: {
      title: "Есть вопросы?",
      whatsapp: "Написать в WhatsApp →",
    },
    galleryTitle: "Фотоотчет",
    related: {
      title: "Другие проекты",
      subtitle: "Посмотрите, что еще мы умеем",
      button: "Все проекты",
    }
  },
  seoBlocks: {
    faqTitle: "Частые вопросы о проектах и производстве",
    faqSubtitle: `Полезная информация перед заказом рекламного оформления в г. ${SITE_CONTACTS.locality}`,
    faqList: [
      {
        q: "Какие виды рекламных конструкций представлены в вашем портфолио?",
        a: `В галерее собраны реальные объекты ${SITE_CONTACTS.name} (${SITE_FACTS.projectsCount} реализованных проектов с ${SITE_FACTS.foundedYear} года): световые объёмные буквы (${SITE_PRICES.volumeLetters}, контражур, нержавеющая сталь), световые короба, гибкий LED-неон (${SITE_PRICES.neonRange}/пог.м), интерьерные логотипы, входные группы, крышные установки, пилоны, навигация и брендирование авто.`,
        link: { label: "Открыть прайс-лист и смету", href: SITE_LINKS.calculator },
      },
      {
        q: "Как согласовать вывеску по Дизайн-коду Астаны?",
        a: `Наши штатные архитекторы готовят эскизный проект (фотопривязку «до/после» и чертежи фасада) по правилам Дизайн-кода столицы и сопровождают его в 3 инстанциях — Управлении по развитию языков, Центре урбанистики и Управлении архитектуры. При заказе вывески под ключ согласование бесплатно (отдельно — ${SITE_PRICES.designCode}).`,
        link: { label: "Гид по Дизайн-коду Астаны", href: SITE_LINKS.designCode },
      },
      {
        q: "Какие материалы и гарантию вы даёте на готовые конструкции?",
        a: `Мы собираем конструкции в собственном цеху (${SITE_CONTACTS.address}) на лазерных и фрезерных станках с ЧПУ, используя акрил, ПВХ, алюминиевый композит, нержавеющую сталь, влагозащищённые светодиодные модули IP67 и блоки питания с запасом мощности не менее +30% для работы в климате Астаны (от -40 °C до +40 °C). Официальная гарантия по договору — до ${SITE_FACTS.warrantyMonths} месяцев.`,
        link: { label: "Записаться на бесплатный замер", href: SITE_LINKS.contacts },
      },
    ],
  }
};
