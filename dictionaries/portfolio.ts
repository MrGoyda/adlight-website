// dictionaries/portfolio.ts

import { SITE_CONTACTS, SITE_FACTS, SITE_LINKS, SITE_PRICES } from "@/config/site";
import { COMMON_TRUST_BADGE } from "@/dictionaries/common";
import { VOLUME_LETTERS_CATALOG } from "@/dictionaries/services/volume-letters";
import { SERVICES_DETAILS } from "@/dictionaries/services/service-details";
import { PORTFOLIO_TAGS, type ProjectCategory } from "@/lib/projectsData";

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
    tagsAriaLabel: "Фильтр по технологиям и услугам",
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
    heroWhatsappCta: "Написать в WhatsApp",
    heroCalculatorCta: "Прайс-лист",
    heroLeadCta: "Оставить заявку",
    heroLeadModalTitle: "Оставить заявку по похожему проекту",
    heroLeadModalSubtitle: "Укажите контакты — рассчитаем стоимость и сроки изготовления с учётом Дизайн-кода Астаны.",
    heroLeadModalButton: "Отправить заявку",
    challengeTitle: "Задача",
    processTitle: "Процесс",
    solutionTitle: "Решение",
    turnkey: {
      title: "Что вошло в работу под ключ",
      items: [
        {
          title: "Бесплатный замер",
          desc: `Выезд инженера в г. ${SITE_CONTACTS.locality} с образцами материалов`,
        },
        {
          title: "3D-макет и привязка",
          desc: "Визуализация будущей конструкции на вашем объекте",
        },
        {
          title: "Собственный цех",
          desc: `ЧПУ-раскрой и сборка по адресу ${SITE_CONTACTS.address}`,
        },
        {
          title: `Гарантия до ${SITE_FACTS.warrantyMonths} мес.`,
          desc: "Официальный договор, монтаж и сервисное обслуживание",
        },
      ],
    },
    cta: {
      title: "Понравился результат?",
      subtitle: "Рассчитаем стоимость похожего решения под ваши размеры за 15 минут",
      whatsappButton: "Рассчитать в WhatsApp",
      serviceButtonPrefix: "Подробнее об услуге:",
      calculatorFallbackLabel: "Смотреть прайс-лист",
    },
    specs: {
      title: "Детали проекта",
      serviceLabel: "Услуга",
      face: "Лицевая часть",
      body: "Борт / Корпус",
      light: "Светотехника",
      warranty: "Гарантия",
      defaultWarranty: `до ${SITE_FACTS.warrantyMonths} месяцев`,
      pricingLinkLabel: "Смотреть весь прайс-лист →",
    },
    contextCard: {
      facadeDesignCode: {
        badge: "Дизайн-код Астаны",
        title: "Бесплатное согласование в 3 инстанциях",
        desc: "При заказе фасадной вывески под ключ готовим эскизный проект и получаем 3 печати без доплат.",
        linkLabel: "Как проходит согласование →",
        href: SITE_LINKS.designCode,
      },
      interior: {
        badge: "Интерьерное решение",
        title: "Аккуратный монтаж без видимых проводов",
        desc: "Подбираем комфортную яркость для помещения, используем безопасное 12V питание и скрытый крепёж.",
        linkLabel: "Все интерьерные решения →",
        href: SITE_LINKS.services.interior,
      },
      stands: {
        badge: "Выставки и конструкции",
        title: "Проектирование и монтаж на площадке",
        desc: "Изготавливаем стенды и нестандартные конструкции с брендированием, подсветкой и жёсткой упаковкой.",
        linkLabel: "Подробнее о стендах →",
        href: SITE_LINKS.services.exhibitionStands,
      },
    },
    trustBadge: COMMON_TRUST_BADGE,
    reviewSection: {
      title: "Отзыв заказчика по этому проекту",
      sourceLinkLabel: "Оригинал отзыва",
    },
    questions: {
      title: "Есть вопросы по проекту?",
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
  },
};

export const PORTFOLIO_CATEGORY_SERVICE_MAP: Record<
  ProjectCategory,
  { label: string; href: string; isFacade: boolean }
> = {
  letters: {
    label: "Объёмные буквы",
    href: SITE_LINKS.services.volumeLetters,
    isFacade: true,
  },
  lightbox: {
    label: "Световые короба",
    href: SITE_LINKS.services.lightboxes,
    isFacade: true,
  },
  neon: {
    label: "Неоновые вывески",
    href: SITE_LINKS.services.neon,
    isFacade: false,
  },
  panel: {
    label: "Панель-кронштейны",
    href: SITE_LINKS.services.panelBrackets,
    isFacade: true,
  },
  roof: {
    label: "Крышные установки",
    href: SITE_LINKS.services.roofInstallations,
    isFacade: true,
  },
  entrance: {
    label: "Входные группы",
    href: SITE_LINKS.services.entranceGroups,
    isFacade: true,
  },
  interior: {
    label: "Интерьерная реклама",
    href: SITE_LINKS.services.interior,
    isFacade: false,
  },
  stands: {
    label: "Выставочные стенды",
    href: SITE_LINKS.services.exhibitionStands,
    isFacade: false,
  },
  ...Object.fromEntries(
    PORTFOLIO_TAGS.map((tag) => [
      tag.id,
      {
        label: tag.label,
        href: tag.href,
        isFacade: Boolean(tag.isFacade),
      },
    ])
  ),
} as Record<ProjectCategory, { label: string; href: string; isFacade: boolean }>;

export function getServiceLabelBySlug(slug?: string): string | undefined {
  if (!slug) return undefined;
  const clean = slug.replace(/^\/services\//, "").replace(/^\//, "");
  if (clean.startsWith("volume-letters/")) {
    const subSlug = clean.replace("volume-letters/", "");
    const found = VOLUME_LETTERS_CATALOG.find((item) => item.slug === subSlug);
    if (found) return found.title;
  }
  const detail = SERVICES_DETAILS[clean as keyof typeof SERVICES_DETAILS];
  if (detail && "title" in detail) {
    return detail.title;
  }
  return undefined;
}
