// dictionaries/services/catalog-services.ts
import { SITE_PRICES, SITE_LINKS } from "@/config/site";
import { getCdnUrl } from "@/lib/serverUtils";

export interface CatalogServiceItem {
  title: string;
  price: string;
  link: string;
  image: string;
  imageAlt?: string;
  tags: string[];
  description: string;
}

export interface CatalogServiceGroup {
  id: string;
  category: string;
  seoSubtitle: string;
  iconName: "Store" | "Zap" | "Building" | "Wrench";
  color: string;
  items: CatalogServiceItem[];
}

export const SERVICES_HUB_DICT = {
  badge: "Полный цикл производства в Астане",
  titleLead: "Услуги наружной и интерьерной рекламы ",
  titleAccent: "в Астане под ключ",
  subtitle:
    "Собственный ЧПУ-цех на ул. Аспара 7: изготавливаем фасадные и интерьерные вывески, брендируем авто, ремонтируем конструкции и проводим согласование с гарантией до 36 месяцев.",
  catalogName: "Каталог услуг наружной, интерьерной рекламы и сервиса ADLight в Астане",
  altSuffix: "изготовление наружной рекламы в Астане",
} as const;

export const CATALOG_SERVICES: CatalogServiceGroup[] = [
  {
    id: "facade",
    category: "Фасадная реклама",
    seoSubtitle:
      "Изготовление объёмных световых букв, лайтбоксов, панель-кронштейнов и оформление фасадов в Астане от 3 дней. Полное соответствие Дизайн-коду Акимата и гарантия до 36 месяцев.",
    iconName: "Store",
    color: "text-orange-500",
    items: [
      {
        title: "Объемные буквы",
        price: SITE_PRICES.volumeLetters,
        link: SITE_LINKS.services.volumeLetters,
        image: getCdnUrl("/images/pages/services-letters.webp"),
        imageAlt: "Объемные световые буквы с акриловой лицевой частью на фасаде в Астане",
        tags: ["Хит продаж", "Согласование", "Гарантия 3 года"],
        description: "Изготовление объемных букв любой сложности по единому Дизайн-коду Астаны."
      },
      {
        title: "Световые короба",
        price: SITE_PRICES.lightboxes,
        link: SITE_LINKS.services.lightboxes,
        image: getCdnUrl("/images/pages/services-lightboxes.webp"),
        imageAlt: "Световой короб лайтбокс с яркой светодиодной подсветкой в Астане",
        tags: ["Много текста", "Яркость", "Любая форма"],
        description: "Лайтбоксы сложной формы и композитные короба с инкрустацией в Астане."
      },
      {
        title: "Панель-кронштейны",
        price: SITE_PRICES.panelBrackets,
        link: SITE_LINKS.services.panelBrackets,
        image: getCdnUrl("/images/pages/services-panel-brackets.webp"),
        imageAlt: "Двусторонний световой панель-кронштейн на фасаде здания в Астане",
        tags: ["Двусторонние", "Для пешеходов", "Компактно"],
        description: "Двусторонние торцевые вывески для максимального обзора пешеходами."
      },
      {
        title: "Оформление фасадов",
        price: SITE_PRICES.facadeDecoration,
        link: SITE_LINKS.services.facadeDecoration,
        image: getCdnUrl("/images/facade-decoration/6.jpg"),
        imageAlt: "Облицовка фасада коммерческого здания алюкобондом и монтаж вывески",
        tags: ["Композит", "Алюкобонд", "Под ключ"],
        description: "Облицовка фасадов композитными панелями и керамогранитом под рекламу."
      },
      {
        title: "Брендирование витрин",
        price: SITE_PRICES.windowBranding,
        link: SITE_LINKS.services.windowBranding,
        image: getCdnUrl("/images/window-branding/1.png"),
        imageAlt: "Оклейка и брендирование стеклянных витрин магазина виниловой пленкой",
        tags: ["Оклейка окон", "Виниловая аппликация", "Перфорация"],
        description: "Оклейка витрин магазинов полноцветной печатью, перфопленкой или плоттерной резкой."
      }
    ]
  },
  {
    id: "interior",
    category: "Интерьер и Атмосфера",
    seoSubtitle:
      "Гибкий LED-неон, интерьерные логотипы на ресепшен, навигационные таблички и фотозоны для офисов, кафе, шоурумов и салонов красоты в Астане.",
    iconName: "Zap",
    color: "text-purple-500",
    items: [
      {
        title: "Неоновые вывески",
        price: SITE_PRICES.neon,
        link: SITE_LINKS.services.neon,
        image: getCdnUrl("/images/pages/services-neon.webp"),
        imageAlt: "Светящаяся вывеска из гибкого LED-неона для интерьера и фотозоны",
        tags: ["Flex Neon 2.0", "Для фотозон", "Безопасно"],
        description: "Яркий гибкий неон для интерьера, офисов, баров и фотозон на заказ."
      },
      {
        title: "Интерьерные лого",
        price: SITE_PRICES.interiorLogo,
        link: SITE_LINKS.services.interior,
        image: getCdnUrl("/images/pages/services-interior.webp"),
        imageAlt: "Интерьерный логотип компании с контражурной подсветкой на зоне ресепшн",
        tags: ["Тонкий акрил", "Ресепшн", "Контражур"],
        description: "Стильные интерьерные логотипы для зоны ресепшн и офисов компаний."
      },
      {
        title: "Таблички и Навигация",
        price: SITE_PRICES.navigation,
        link: SITE_LINKS.services.navigation,
        image: getCdnUrl("/images/pages/services-navigation.webp"),
        imageAlt: "Акриловые таблички и система навигации для офисов и бизнес-центров",
        tags: ["Указатели", "Стенды", "Акрил"],
        description: "Кабинетные таблички, указатели и системы навигации для бизнес-центров."
      },
      {
        title: "Баннеры и стенды",
        price: SITE_PRICES.bannersPlates,
        link: SITE_LINKS.services.bannersPlates,
        image: getCdnUrl("/images/banners-plates/1.webp"),
        imageAlt: "Широкоформатный баннер, пресс-волл и информационный стенд на заказ",
        tags: ["Широкоформат", "Инфо-стенды", "Срочно"],
        description: "Печать баннеров, пресс-стены, информационные стенды и дверные таблички."
      }
    ]
  },
  {
    id: "scale",
    category: "Инженерные и Event проекты",
    seoSubtitle:
      "Крышные установки с расчётом ветровых нагрузок, входные группы под ключ, рекламные стелы, LED-экраны и выставочные конструкции для EXPO и форумов Астаны.",
    iconName: "Building",
    color: "text-blue-500",
    items: [
      {
        title: "Крышные установки",
        price: "Проектно",
        link: SITE_LINKS.services.roofInstallations,
        image: getCdnUrl("/images/pages/services-roof-installations.webp"),
        imageAlt: "Крупногабаритная световая крышная установка на здании в Астане",
        tags: ["Документация", "Нагрузки", "Масштаб"],
        description: "Грандиозные масштабные рекламные конструкции на крышах зданий."
      },
      {
        title: "Входные группы",
        price: "Проектно",
        link: SITE_LINKS.services.entranceGroups,
        image: getCdnUrl("/images/pages/services-entrance-groups.webp"),
        imageAlt: "Комплексное оформление входной группы магазина с козырьком и вывеской",
        tags: ["Козырьки", "Колонны", "Дизайн-проект"],
        description: "Комплексное оформление входа в магазин, банк или офис: козырьки, облицовка."
      },
      {
        title: "Стелы и Пилоны",
        price: SITE_PRICES.pylons,
        link: SITE_LINKS.services.pylons,
        image: getCdnUrl("/images/pages/services-pylons.webp"),
        imageAlt: "Отдельно стоящая световая рекламная стела и навигационный пилон",
        tags: ["Фундамент", "Для АЗС", "Навигация"],
        description: "Отдельно стоящие рекламные стелы, пилоны и указатели направления."
      },
      {
        title: "LED-экраны",
        price: SITE_PRICES.ledScreens,
        link: SITE_LINKS.services.ledScreens,
        image: getCdnUrl("/images/led-screens/1.jpg"),
        imageAlt: "Яркий уличный светодиодный LED-экран и медиафасад в Астане",
        tags: ["Медиафасады", "Бегущие строки", "Яркость"],
        description: "Установка уличных и интерьерных светодиодных LED-экранов под ключ в Астане."
      },
      {
        title: "Вывески на выставку",
        price: SITE_PRICES.exhibitionStands,
        link: SITE_LINKS.services.exhibitionStands,
        image: getCdnUrl("/images/exhibition-stands/1.jpg"),
        imageAlt: "Световой выставочный стенд и промо-зона для форума EXPO в Астане",
        tags: ["EXPO Астана", "Промо-зоны", "Быстрая сборка"],
        description: "Изготовление выставочных стендов, световых конструкций и промо-зон."
      }
    ]
  },
  {
    id: "service",
    category: "Услуги и Автотранспорт",
    seoSubtitle:
      "Оклейка коммерческого авто литой плёнкой Oracal, срочный ремонт и замена светодиодов с выездом по Астане за 2 часа, полное согласование вывески в 3 инстанциях Астаны (Языки, Урбанистика, Архитектура).",
    iconName: "Wrench",
    color: "text-green-500",
    items: [
      {
        title: "Брендирование авто",
        price: SITE_PRICES.brandingCars,
        link: SITE_LINKS.services.brandingCars,
        image: getCdnUrl("/images/pages/services-branding-cars.png"),
        imageAlt: "Оклейка коммерческого автомобиля и фургона рекламной виниловой пленкой Oracal",
        tags: ["Оклейка авто", "Винил Oracal", "Реклама на колесах"],
        description: "Оклейка коммерческого транспорта виниловой пленкой с рекламой компании."
      },
      {
        title: "Ремонт вывесок",
        price: SITE_PRICES.signboardRepair,
        link: SITE_LINKS.services.signboardRepair,
        image: getCdnUrl("/images/signboard-repair/1.gif"),
        imageAlt: "Выездной ремонт наружной вывески и замена светодиодных модулей в Астане",
        tags: ["Диагностика", "Светодиоды Samsung", "Срочный выезд"],
        description: "Ремонт, модернизация на диоды, чистка и техническое обслуживание вывесок."
      },
      {
        title: "Согласование вывесок",
        price: SITE_PRICES.designCode,
        link: SITE_LINKS.designCode,
        image: getCdnUrl("/images/pages/dk_approved.png"),
        imageAlt: "Согласованный эскизный проект вывески по Дизайн-коду Астаны с 3 печатями",
        tags: ["3 печати", "Дизайн-код Астаны", "100% Законно"],
        description: "Разработка эскизных проектов и получение 3 официальных печатей согласования."
      },
      {
        title: "Архитектурная подсветка",
        price: SITE_PRICES.architecturalLighting,
        link: SITE_LINKS.services.architecturalLighting,
        image: getCdnUrl("/images/architectural-lighting/1.jpg"),
        imageAlt: "Контурная архитектурная светодиодная подсветка фасада здания в Астане",
        tags: ["Фасадный свет", "LED неон", "Дизайн освещения"],
        description: "Проектирование и монтаж контурной светодиодной подсветки фасадов коммерческих зданий."
      }
    ]
  }
];
