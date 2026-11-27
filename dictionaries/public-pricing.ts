import {
  SITE_LINKS,
  SITE_PRICES,
  SITE_PRICES_NUMERIC,
  formatPrice,
  formatPriceFrom,
} from "@/config/site";
import { VOLUME_LETTERS_CATALOG } from "@/dictionaries/services/volume-letters";
import type { FaqItem } from "@/lib/faqSchema";
import type { PriceCategory, PricingFactor } from "@/lib/pricingSchema";

const LETTER_DETAIL_LINKS: Record<string, string> = {
  "face-lit": SITE_LINKS.services.volumeLettersFaceLit,
  "back-lit": SITE_LINKS.services.volumeLettersBackLit,
  "combo-lit": SITE_LINKS.services.volumeLettersCombo,
  "loft-lamps": SITE_LINKS.services.volumeLettersLoft,
  "wood-style": SITE_LINKS.services.volumeLettersWood,
};

const LETTER_LEAD_TIMES: Record<string, string> = {
  "face-lit": "3–5 дней",
  "full-lit": "4–6 дней",
  "back-lit": "4–6 дней",
  "combo-lit": "5–7 дней",
  "side-lit": "4–6 дней",
  perforated: "5–7 дней",
  "acrylic-slim": "5–7 дней",
  "loft-lamps": "5–7 дней",
  "pixel-led": "5–7 дней",
  "wood-style": "3–5 дней",
  "non-lit": "2–4 дня",
  "day-night-effect": "4–6 дней",
};

export const PRICING_UI = {
  badge: "Прайс-лист производителя",
  h1: "Цены на наружную рекламу и расчёт сметы в Астане",
  subtitle:
    "Прозрачные базовые цены «от» на все виды вывесок. Отметьте нужные позиции в таблице — инженер бесплатно подготовит точную смету с учётом размеров и фасада за 15 минут.",
  trustChips: [
    "Собственный ЧПУ-цех",
    "Бесплатный замер в Астане",
    "Дизайн-код бесплатно с вывеской",
    "Гарантия до 36 мес.",
  ],
  tableHeaders: {
    service: "Позиция и технология",
    leadTime: "Срок",
    price: "Цена от",
    action: "В смету",
  },
  builder: {
    title: "Ваш запрос на расчёт",
    emptyTitle: "Список пока пуст",
    emptyDesc:
      "Отметьте нужные позиции в прайсе слева или отправьте общий запрос — поможем подобрать оптимальный вариант под ваш бюджет.",
    commentLabel: "Размеры, текст вывески или комментарий",
    commentPlaceholder: "Например: вывеска «Кофейня», ширина ~3 м, 1 этаж",
    measureLabel: "Нужен бесплатный выезд замерщика в Астане",
    disclaimer: "Точную смету без скрытых доплат рассчитает инженер за 15 минут.",
    whatsappBtn: "Запросить расчёт в WhatsApp",
    modalBtn: "Оставить заявку на сайте",
    clearBtn: "Очистить",
    modalTitle: "Запрос точной сметы",
    modalSubtitle:
      "Оставьте контакты — инженер свяжется с вами в течение 15 минут и назовёт точную стоимость.",
    modalButton: "Получить смету",
    source: "Прайс и сборщик сметы (/calculator)",
  },
  factorsTitle: "Из чего складывается точная стоимость вывески",
  factorsSubtitle:
    "Цена «от» позволяет сориентироваться в бюджете, а финальная смета фиксируется в договоре после бесплатного замера.",
  faqTitle: "Частые вопросы о ценах и расчёте сметы",
  faqSubtitle:
    "Отвечаем на главные вопросы о стоимости изготовления, сроках и бесплатном замере в Астане.",
} as const;

export const PRICING_CATEGORIES: PriceCategory[] = [
  {
    id: "volume-letters",
    title: "Объёмные буквы",
    subtitle: `Световые — от ${formatPrice(SITE_PRICES_NUMERIC.letters["face-lit"])} до ${formatPrice(SITE_PRICES_NUMERIC.letters["stainless-steel"])} ₸/см, несветовые — от ${formatPrice(SITE_PRICES_NUMERIC.letters["non-lit"])} ₸/см высоты`,
    accent: "orange",
    items: [
      ...VOLUME_LETTERS_CATALOG.map((tech) => {
        const slug = tech.slug as keyof typeof SITE_PRICES_NUMERIC.letters;
        const numericPrice = SITE_PRICES_NUMERIC.letters[slug];
        return {
          id: `letter-${tech.slug}`,
          name: tech.title,
          description: tech.description,
          price: numericPrice,
          priceFormatted: formatPriceFrom(numericPrice),
          unit: "за 1 см высоты",
          leadTime: LETTER_LEAD_TIMES[tech.slug] ?? "3–7 дней",
          href: LETTER_DETAIL_LINKS[tech.slug] ?? SITE_LINKS.services.volumeLetters,
        };
      }),
      {
        id: "letter-stainless-steel",
        name: "Объёмные буквы с лицевой частью из нержавеющей стали",
        description:
          "Корпус и лицевая панель из шлифованной или зеркальной нержавеющей стали с контражурной или торцевой подсветкой.",
        price: SITE_PRICES_NUMERIC.letters["stainless-steel"],
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.letters["stainless-steel"]),
        unit: "за 1 см высоты",
        leadTime: "7–10 дней",
        href: SITE_LINKS.services.volumeLetters,
      },
    ],
  },
  {
    id: "lightboxes",
    title: "Световые короба (лайтбоксы)",
    subtitle: "Расчёт зависит от площади короба и лицевого материала",
    accent: "blue",
    items: [
      {
        id: "box-acrylic",
        name: "Акриловый световой короб",
        description: "Ровное глянцевое свечение, оптимально до 3 метров",
        price: SITE_PRICES_NUMERIC.lightboxes.acrylic,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.lightboxes.acrylic),
        unit: "за 1 м²",
        leadTime: "3–5 дней",
        href: SITE_LINKS.services.lightboxes,
      },
      {
        id: "box-banner",
        name: "Баннерный световой короб",
        description: "Бесшовная натяжка для крупных фасадных конструкций",
        price: SITE_PRICES_NUMERIC.lightboxes.banner,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.lightboxes.banner),
        unit: "за 1 м²",
        leadTime: "3–5 дней",
        href: SITE_LINKS.services.lightboxes,
      },
      {
        id: "box-composite",
        name: "Композитный короб с инкрустацией",
        description: "Фрезерованный алюминиевый композит и инкрустация акрилом",
        price: SITE_PRICES_NUMERIC.lightboxes.composite,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.lightboxes.composite),
        unit: "за 1 м²",
        leadTime: "5–7 дней",
        href: SITE_LINKS.services.lightboxes,
      },
      {
        id: "box-figured",
        name: "Фигурный световой короб",
        description: "Индивидуальная форма логотипа, круга, овала или знака",
        price: SITE_PRICES_NUMERIC.lightboxes.figured,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.lightboxes.figured),
        unit: "за 1 м²",
        leadTime: "4–6 дней",
        href: SITE_LINKS.services.lightboxes,
      },
    ],
  },
  {
    id: "neon",
    title: "Неоновые вывески и интерьерные логотипы",
    subtitle: "Один прозрачный просчёт по погонным метрам неона и изготовление интерьерных логотипов",
    accent: "violet",
    items: [
      {
        id: "neon-meter",
        name: "Неоновые вывески (гибкий светодиодный неон)",
        description:
          "Расчёт зависит от сложности изображения, количества спаек, типа акриловой подложки и сложности монтажа.",
        price: SITE_PRICES_NUMERIC.services.neon,
        maxPrice: SITE_PRICES_NUMERIC.services.neonMax,
        priceFormatted: SITE_PRICES.neonRange,
        unit: "за пог. м",
        leadTime: "2–5 дней",
        href: SITE_LINKS.services.neon,
      },
      {
        id: "interior-logo",
        name: "Интерьерный логотип на стену",
        description:
          "Зависит от размеров, сложности логотипа и материалов (акрил, металл, дерево, контражур).",
        price: 0,
        priceFormatted: SITE_PRICES.interiorLogo,
        unit: "зависит от макета",
        leadTime: "3–7 дней",
        href: SITE_LINKS.services.interior,
      },
    ],
  },
  {
    id: "other-services",
    title: "Конструкции, монтаж и Дизайн-код",
    subtitle: "Комплексное оформление фасадов, брендирование и согласование",
    accent: "emerald",
    items: [
      {
        id: "panel-bracket",
        name: "Двусторонний панель-кронштейн",
        description: "Перпендикулярная фасаду вывеска для пешеходного трафика",
        price: SITE_PRICES_NUMERIC.services.panelBrackets,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.services.panelBrackets),
        unit: "за изделие",
        leadTime: "3–5 дней",
        href: SITE_LINKS.services.panelBrackets,
      },
      {
        id: "window-branding",
        name: "Брендирование витрин и стёкол",
        description: "Перфоплёнка, плоттерная резка и полноцветная печать",
        price: SITE_PRICES_NUMERIC.services.windowBranding,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.services.windowBranding),
        unit: "за 1 м²",
        leadTime: "1–3 дня",
        href: SITE_LINKS.services.windowBranding,
      },
      {
        id: "branding-cars",
        name: "Брендирование автотранспорта",
        description: "Оклейка коммерческого транспорта износостойкой плёнкой",
        price: SITE_PRICES_NUMERIC.services.brandingCars,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.services.brandingCars),
        unit: "за авто",
        leadTime: "2–4 дня",
        href: SITE_LINKS.services.brandingCars,
      },
      {
        id: "exhibition-stands",
        name: "Выставочные стенды и фотозоны",
        description: "Проектирование, изготовление и монтаж под ключ",
        price: SITE_PRICES_NUMERIC.services.exhibitionStands,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.services.exhibitionStands),
        unit: "за проект",
        leadTime: "5–10 дней",
        href: SITE_LINKS.services.exhibitionStands,
      },
      {
        id: "pylons",
        name: "Рекламные пилоны и стелы",
        description: "Уличные и интерьерные навигационные конструкции",
        price: SITE_PRICES_NUMERIC.services.pylons,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.services.pylons),
        unit: "за проект",
        leadTime: "7–14 дней",
        href: SITE_LINKS.services.pylons,
      },
      {
        id: "signboard-repair",
        name: "Ремонт и обслуживание вывесок",
        description: "Замена диодов, блоков питания, перетяжка и чистка",
        price: SITE_PRICES_NUMERIC.services.signboardRepair,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.services.signboardRepair),
        unit: "за выезд",
        leadTime: "1–2 дня",
        href: SITE_LINKS.services.signboardRepair,
      },
      {
        id: "roof-installations",
        name: "Крышные рекламные установки",
        description: "Крупногабаритные конструкции на металлоферме с расчётом ветровых нагрузок",
        price: 0,
        priceFormatted: SITE_PRICES.roofInstallations,
        unit: "расчёт по проекту",
        leadTime: "от 14 дней",
        href: SITE_LINKS.services.roofInstallations,
      },
      {
        id: "entrance-groups",
        name: "Оформление входных групп",
        description: "Козырьки, порталы, облицовка композитом и интегрированная подсветка",
        price: 0,
        priceFormatted: SITE_PRICES.entranceGroups,
        unit: "расчёт по проекту",
        leadTime: "от 10 дней",
        href: SITE_LINKS.services.entranceGroups,
      },
      {
        id: "design-code",
        name: "Согласование по Дизайн-коду Астаны",
        description:
          "Эскизный проект, фотопривязка и прохождение 3 инстанций. Бесплатно при заказе вывески у нас под ключ.",
        price: SITE_PRICES_NUMERIC.services.designCode,
        priceFormatted: formatPriceFrom(SITE_PRICES_NUMERIC.services.designCode),
        unit: "под ключ",
        badge: "Бесплатно с вывеской",
        leadTime: "от 7 дней",
        href: SITE_LINKS.designCode,
      },
    ],
  },
];

export const PRICING_FACTORS: PricingFactor[] = [
  {
    title: "Габариты, высота и сложность шрифта",
    desc: "Высота букв (15–150+ см), количество символов, тонкие засечки и сложная графика логотипа напрямую влияют на расход акрила и число светодиодов.",
  },
  {
    title: "Материалы корпуса и электрика IP67",
    desc: "Выбор между ПВХ, цельным акрилом, композитом и нержавеющей сталью, плюс влагозащищённые диоды IP67 (50 000+ ч) и блоки питания с запасом +30%.",
  },
  {
    title: "Фасад, высота монтажа и подключение",
    desc: "Установка на 1-м этаже с лестницы или высотные работы с автовышки, длина кабельной трассы и необходимость композитного фриза или металлорамы.",
  },
  {
    title: "Дизайн-код и выезд на замер",
    desc: `При заказе вывески под ключ выезд замерщика и согласование по Дизайн-коду Астаны в 3 инстанциях — бесплатно (отдельное согласование — от ${formatPrice(SITE_PRICES_NUMERIC.services.designCode)} ₸).`,
  },
];

export const PRICING_FAQ: FaqItem[] = [
  {
    id: "pricing-letters",
    q: "Сколько стоят объёмные световые буквы в Астане?",
    a: `Световые объёмные буквы стоят от ${formatPrice(SITE_PRICES_NUMERIC.letters["face-lit"])} до ${formatPrice(SITE_PRICES_NUMERIC.letters["stainless-steel"])} ₸ за 1 см высоты (акрил, ПВХ, композит или лицевая часть из нержавеющей стали), а несветовые — от ${formatPrice(SITE_PRICES_NUMERIC.letters["non-lit"])} ₸/см.`,
    link: { label: "Подробнее об объёмных буквах", href: SITE_LINKS.services.volumeLetters },
  },
  {
    id: "pricing-neon",
    q: "Сколько стоит неоновая вывеска в Астане?",
    a: `Изготовление вывески из гибкого светодиодного неона стоит ${SITE_PRICES.neonRange} за погонный метр — цена зависит от сложности изображения, количества спаек, подложки и сложности монтажа.`,
    link: { label: "Подробнее о неоновых вывесках", href: SITE_LINKS.services.neon },
  },
  {
    id: "pricing-lightboxes",
    q: "Сколько стоит световой короб (лайтбокс)?",
    a: `Акриловый лайтбокс стоит от ${formatPrice(SITE_PRICES_NUMERIC.lightboxes.acrylic)} ₸/м², баннерный — от ${formatPrice(SITE_PRICES_NUMERIC.lightboxes.banner)} ₸/м², композитный с инкрустацией — от ${formatPrice(SITE_PRICES_NUMERIC.lightboxes.composite)} ₸/м².`,
    link: { label: "Смотреть виды лайтбоксов", href: SITE_LINKS.services.lightboxes },
  },
  {
    id: "pricing-why-no-auto-calc",
    q: "Почему на сайте указаны цены «от», а точную смету считает инженер?",
    a: "Шаблонные онлайн-калькуляторы часто ошибаются на 30–50%, потому что не учитывают тип фасада, сложность шрифта, длину кабельной трассы и требования Дизайн-кода Астаны. Наш инженер считает реальную смету за 15 минут без скрытых доплат.",
  },
  {
    id: "pricing-measurement",
    q: "Сколько стоит выезд замерщика и дизайн-макет?",
    a: "Выезд инженера на замер в пределах Астаны и подготовка визуального макета с привязкой к фасаду выполняются бесплатно.",
    link: { label: "Контакты и адрес цеха", href: SITE_LINKS.contacts },
  },
  {
    id: "pricing-design-code",
    q: "Нужно ли отдельно оплачивать согласование по Дизайн-коду Астаны?",
    a: `При заказе вывески у нас под ключ согласование по Дизайн-коду Астаны выполняется бесплатно. Как отдельная услуга — от ${formatPrice(SITE_PRICES_NUMERIC.services.designCode)} ₸ во всех 3 инстанциях.`,
    link: { label: "Как проходит согласование", href: SITE_LINKS.designCode },
  },
  {
    id: "pricing-deadlines",
    q: "Какие сроки изготовления после утверждения сметы?",
    a: "Стандартный срок изготовления большинства вывесок и лайтбоксов в нашем ЧПУ-цехе — от 3 до 7 рабочих дней. При необходимости возможна срочная сборка за 24–48 часов.",
  },
];
