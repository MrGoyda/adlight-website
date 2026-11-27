// dictionaries/home.ts
import { SITE_CONTACTS, SITE_FACTS, SITE_PRICES, SITE_LINKS } from "@/config/site";
import { COMMON_CONTACTS_LOCATIONS } from "@/dictionaries/common";
import type { FaqDictionary, FaqItem } from "@/lib/faqSchema";
import type { ContactsDictionary } from "@/lib/contactsSchema";

export const HOME_STATS_DICT = {
  heading: `Ключевые показатели и гарантии рекламного агентства ${SITE_CONTACTS.name} в г. ${SITE_CONTACTS.locality}`,
} as const;

export const HOME_STATS = [
  { 
    value: `с ${SITE_FACTS.foundedYear}`, 
    label: "Опыт работы", 
    desc: `Работаем с ${SITE_FACTS.foundedYear} года — ${SITE_FACTS.yearsExperience} безупречного опыта нашего рекламного агентства полного цикла в Астане и регионах Казахстана.`,
    iconName: "Trophy",
    color: "text-orange-500"
  },
  { 
    value: SITE_FACTS.projectsCount, 
    label: "Проектов", 
    desc: "Успешно изготовленных и согласованных световых вывесок, крышных установок, рекламных конструкций и входных групп.",
    iconName: "Briefcase",
    color: "text-blue-500"
  },
  { 
    value: `от ${SITE_FACTS.minLeadTimeDays} дней`, 
    label: "Срок сдачи", 
    desc: "Собственный сборочный ЧПУ-цех в Астане и производство 24/7 гарантируют изготовление рекламы точно в срок.",
    iconName: "Zap",
    color: "text-green-500"
  },
  { 
    value: "0 ₸", 
    label: "Штрафов", 
    desc: "0 ₸ штрафов и принудительных демонтажей за счёт согласования в 3 инстанциях и соблюдения Дизайн-кода Астаны.",
    iconName: "ShieldCheck",
    color: "text-purple-500"
  }
];

export const HOME_FAQ_DICT: FaqDictionary = {
  badge: "Полезно знать",
  title: "Отвечаем на ваши вопросы",
  subtitle:
    "Честно об изготовлении наружной рекламы, ЧПУ-производстве, гарантии и законном согласовании в Астане.",
  ctaTitle: "Не нашли ответ на свой вопрос?",
  ctaDesc:
    "Напишите инженеру в WhatsApp или выберите нужные позиции в прайс-листе для точного расчёта сметы.",
  ctaPrimaryLabel: "Прайс и расчёт сметы",
  ctaPrimaryHref: SITE_LINKS.calculator,
  ctaSecondaryLabel: "Написать в WhatsApp",
  whatsappText: "Здравствуйте! У меня есть вопрос по изготовлению вывески в Астане.",
};

export const HOME_FAQ: FaqItem[] = [
  {
    id: "faq-price",
    q: "Сколько стоит изготовление вывески в Астане и от чего зависит цена?",
    a: `Световые объёмные буквы стоят от ${SITE_PRICES.volumeLetters.replace("от ", "")} до ${SITE_PRICES.volumeLettersStainless.replace("от ", "")} в зависимости от техники исполнения и материалов (цельноклееный акрил, контражур, композит, нержавеющая сталь), несветовые — ${SITE_PRICES.volumeLettersNonLit}, гибкий LED-неон — ${SITE_PRICES.neonRange}/пог.м. Точную смету инженер рассчитывает после бесплатного замера и дизайн-макета.`,
    link: { label: "Открыть прайс-лист и смету", href: SITE_LINKS.calculator },
  },
  {
    id: "faq-full-cycle",
    q: "Что означает «агентство наружной рекламы полного цикла»?",
    a: `Мы выполняем весь цикл работ самостоятельно без посредников: штатные архитекторы готовят проект и согласование, дизайнеры делают макет, цех изготавливает конструкцию, а собственные бригады выполняют монтаж и сервис. В штате ${SITE_FACTS.teamSize} профильных специалистов.`,
    link: { label: "Смотреть наши кейсы", href: SITE_LINKS.portfolio },
  },
  {
    id: "faq-equipment",
    q: "Какое печатное и ЧПУ-оборудование установлено на вашем производстве?",
    a: `Наш цех (${SITE_CONTACTS.address}) оснащён лазерными раскройщиками, фрезерными станками с ЧПУ, автоматическими бортогибами, а также сольвентными, экосольвентными, планшетными и рулонными УФ-принтерами и комплексом УФ-DTF печати.`,
    link: { label: "Контакты и адрес цеха", href: SITE_LINKS.contacts },
  },
  {
    id: "faq-design-code",
    q: "Как происходит согласование вывесок по Дизайн-коду Астаны?",
    a: `Наши штатные архитекторы готовят эскизный проект (фотопривязку «до/после» и чертежи фасада) по правилам Дизайн-кода столицы и сопровождают его во всех 3 инстанциях Астаны — Управлении по развитию языков, Центре урбанистики и Управлении архитектуры — до получения официальных печатей. При заказе вывески у нас под ключ согласование выполняется бесплатно (отдельно — ${SITE_PRICES.designCode}).`,
    link: { label: "Подробнее о Дизайн-коде", href: SITE_LINKS.designCode },
  },
  {
    id: "faq-deadlines",
    q: "Какие сроки изготовления наружной рекламы и возможна ли срочная сборка?",
    a: `Стандартный срок изготовления световой рекламной конструкции в нашем цехе составляет от ${SITE_FACTS.minLeadTimeDays} до 7 рабочих дней в зависимости от сложности и объёма. Для объектов с фиксированной датой открытия возможно срочное изготовление за 24–48 часов при наличии материалов на складе.`,
    link: { label: "Виды объёмных букв", href: SITE_LINKS.services.volumeLetters },
  },
  {
    id: "faq-warranty",
    q: "Какую гарантию вы предоставляете на вывески и каков их реальный срок службы?",
    a: `Мы фиксируем в официальном договоре гарантию до ${SITE_FACTS.warrantyMonths} месяцев на конструкцию и электрику. Используем влагозащищённые светодиодные модули IP67 и блоки питания с запасом мощности не менее +30%, что обеспечивает ресурс работы более 50 000 часов (до 5–7 лет).`,
  },
  {
    id: "faq-measurement",
    q: "Выезжает ли замерщик на объект и сколько стоит консультация?",
    a: `Выезд инженера на замер в пределах Астаны — бесплатный. Мастер приезжает с измерительным оборудованием и образцами материалов (акрил, композит, диоды, гибкий неон), чтобы вы оценили фактуру и свечение прямо на месте.`,
    link: { label: "Записаться на замер", href: SITE_LINKS.contacts },
  },
];

import { COMMON_STEPS } from "./common";
export const HOME_STEPS = COMMON_STEPS;

export const HOME_STANDARDS_DICT = {
  badge: "Стандарты ADLight",
  titleLead: "Стандарты надёжности при заказе ",
  titleAccent: "наружной рекламы",
  subtitle:
    "Четыре принципа нашего производства, которые защищают ваш бюджет, сроки и срок службы вывески в климате Астаны.",
} as const;

export const HOME_PILLARS = [
  {
    id: 1,
    tag: "Надёжная электрика",
    title: "Яркое и ровное свечение в климате Астаны (от -40 °C до +40 °C)",
    subtitle: "Влагозащищённые светодиоды IP67 с гарантией",
    desc: "Дешёвые диоды быстро тускнеют или гаснут кусками из-за морозов и перепадов температур в Астане. Мы устанавливаем влагозащищённые светодиодные модули IP67 и подбираем блоки питания с запасом мощности, чтобы вывеска светила ровно и стабильно.",
    buttonText: "Подробнее о подсветке",
    buttonHref: "/services/volume-letters",
    image: "/images/pages/led-even-glow-superme.webp",
    imageAlt:
      "Световая вывеска «SuperMe Сұлулық салоны» в Астане — пример равномерной яркой подсветки объёмных букв на модулях IP67 от ADLight",
    points: [
      "Влагозащита светодиодных модулей по стандарту IP67",
      "Блоки питания с запасом мощности под нагрузку",
      "Устойчивая работа в мороз до -40 °C и летнюю жару",
    ],
  },
  {
    id: 2,
    tag: "Аккуратная сборка",
    title: "Ровная геометрия букв и герметичные стыки без щелей",
    subtitle: "ЧПУ-раскрой и автоматическая гибка бортов",
    desc: "При кустарной сборке остаются зазоры, куда забивается пыль и попадает влага. Мы режем материалы на ЧПУ-станках и гнём борта на автоматическом бортогибе — корпус получается плотным, герметичным и аккуратно смотрится даже вблизи.",
    buttonText: "Посмотреть наши кейсы",
    buttonHref: "/portfolio",
    image: "/images/pages/letter-geometry-assembly.webp",
    imageAlt:
      "Объёмная акриловая буква «А» оранжевого цвета с белым бортом на сборочном столе в цеху ADLight — ровная геометрия и герметичные стыки",
    points: [
      "Раскрой и гибка бортов на ЧПУ-оборудовании",
      "Плотная подгонка стыков и герметизация корпуса",
      "Аккуратный внешний вид вывески с близкого расстояния",
    ],
  },
  {
    id: 3,
    tag: "Законность & Дизайн-код",
    title: "Защита от штрафов и предписаний на демонтаж в Астане",
    subtitle: "Согласование эскизного проекта в 3 инстанциях",
    desc: "Вывески без согласования рискуют получить штраф или предписание на демонтаж. Мы разрабатываем фотопривязку по Дизайн-коду Астаны и проводим эскизный проект через все 3 профильные инстанции (Языки, Центр урбанистики, Архитектура) до получения печатей.",
    buttonText: "Изучить дизайн-код",
    buttonHref: "/design-code",
    image: "/images/pages/design-code-approved-stamps.webp",
    imageAlt:
      "Согласованный эскизный проект вывески с 3 официальными печатями инстанций Астаны — ADLight",
    points: [
      "Проверка габаритов по паспорту здания и Дизайн-коду",
      "Получение 3 печатей: Языки, Центр урбанистики, Архитектура",
      "Бесплатно при заказе изготовления вывески в ADLight",
    ],
  },
  {
    id: 4,
    tag: "Договор и гарантия",
    title: `Официальная гарантия от 12 до ${SITE_FACTS.warrantyMonths} месяцев и свои сроки`,
    subtitle: `Фиксируем смету и сроки от ${SITE_FACTS.minLeadTimeDays} дней в договоре`,
    desc: `Мы производим вывески в собственном цеху (${SITE_CONTACTS.address}) и отвечаем за результат по договору. В зависимости от конструкции даём гарантию от 12 до ${SITE_FACTS.warrantyMonths} месяцев — при гарантийном случае бригада в Астане выезжает и устраняет вопрос бесплатно.`,
    buttonText: "Посмотреть контакты цеха",
    buttonHref: "/contacts",
    image: "/images/pages/warranty-donikids-sign.webp",
    imageAlt:
      "Интерьерная световая вывеска «DoniKids» с контражурной и бортовой подсветкой на прозрачном акриле — изготовление и официальная гарантия ADLight в Астане",
    points: [
      `Фиксированная смета и сроки от ${SITE_FACTS.minLeadTimeDays} дней в договоре`,
      `Официальная гарантия на вывеску от 12 до ${SITE_FACTS.warrantyMonths} месяцев`,
      "Собственная сервисная и монтажная бригада в Астане",
    ],
  },
];

export const HOME_LETTER_TECH = [
  {
    id: 1,
    title: "Цельноклееный акрил",
    seoKey: "цельноклееные акриловые буквы астана",
    desc: "Борта и лицо буквы вырезаются из премиального акрила Plexiglas и склеиваются вручную без единого зазора. Создает идеально ровное, монолитное и яркое фронтальное свечение.",
    imageDay: "/images/letters/face-lit-day.webp",
    imageNight: "/images/letters/face-lit-night.webp",
    imageAlt: "Объемные цельноклееные акриловые буквы с фронтальным свечением",
    href: "/services/volume-letters/face-lit"
  },
  {
    id: 2,
    title: "Контражурная подсветка",
    seoKey: "вывески контражур астана",
    desc: "Лицо буквы непрозрачное (композит, металл), а диоды светят назад на фасад. Создает изысканный, парящий ореол мягкого свечения.",
    imageDay: "/images/letters/back-lit-day.webp",
    imageNight: "/images/letters/back-lit-night.webp",
    imageAlt: "Эффект контражурной подсветки букв для вывески премиум класса",
    href: "/services/volume-letters/back-lit"
  },
  {
    id: 3,
    title: "Комбо-подсветка",
    seoKey: "световые буквы с боковым свечением",
    desc: "Светится как лицевая, так и боковая часть буквы. Получается объемный, максимально броский световой эффект, заметный под любым углом.",
    imageDay: "/images/letters/combo-lit-day.webp",
    imageNight: "/images/letters/combo-lit-night.webp",
    imageAlt: "Комбинированная подсветка объемных букв для наружной рекламы",
    href: "/services/volume-letters/combo-lit"
  },
  {
    id: 4,
    title: "Винтажные ретро-лампы",
    seoKey: "вывеска лофт астана с лампами",
    desc: "Использование теплых ламп накаливания или светодиодных филаментных ламп. Идеально подходит для кофеен, баров, лофт-пространств.",
    imageDay: "/images/letters/loft-lamps-day.webp",
    imageNight: "/images/letters/loft-lamps-night.webp",
    imageAlt: "Объемные буквы с лампами накаливания в стиле лофт",
    href: "/services/volume-letters/loft-lamps"
  },
  {
    id: 5,
    title: "Дерево и Эко-стиль",
    seoKey: "деревянная вывеска астана заказать",
    desc: "Буквы из натурального дерева твердых пород с обработкой защитными маслами. Прекрасно сочетаются со скрытым теплым LED-светом.",
    imageDay: "/images/letters/wood-style-day.webp",
    imageNight: "/images/letters/wood-style-night.webp",
    imageAlt: "Деревянные буквы из эко-материалов с подсветкой",
    href: "/services/volume-letters/wood-style"
  }
];

export const HOME_SPEC_SERVICES = [
  {
    id: 1,
    title: "Ремонт и обслуживание вывесок",
    seoKey: "ремонт вывесок астана замена диодов в рекламе",
    desc: "Потухла вывеска? Оперативно выезжаем на диагностику в любой район Астаны. Заменим перегоревшие диоды, обновим блоки питания на пыле- и влагозащищенные Samsung Premium с гарантией 12 месяцев.",
    price: SITE_PRICES.signboardRepair,
    image: "/images/pages/services-repair.png",
    imageAlt: "Профессиональный ремонт и замена светодиодов в вывеске в Астане",
    link: SITE_LINKS.services.signboardRepair,
    features: ["Выезд за 2 часа", "Диагностика электрики", "Оригинальные запчасти"]
  },
  {
    id: 2,
    title: "Брендирование автотранспорта",
    seoKey: "брендирование авто астана реклама на машину",
    desc: "Бесплатный рекламный носитель, который работает на вас 24/7 по всему Казахстану. Качественная оклейка легковых машин, фургонов и спецтехники немецкой литой пленкой Oracal с ламинацией от УФ-лучей.",
    price: SITE_PRICES.brandingCars,
    image: "/images/pages/services-branding-cars.png",
    imageAlt: "Оклейка коммерческого автомобиля виниловой рекламой в Астане",
    link: SITE_LINKS.services.brandingCars,
    features: ["Немецкие пленки Oracal", "Срок службы от 5 лет", "Гарантия на монтаж"]
  },
  {
    id: 3,
    title: "Event-оформление и выставки",
    seoKey: "оформление мероприятий астана выставочные стенды",
    desc: "Срочное изготовление ярких 3D-фотозон, выставочных стендов, временных вывесок и промо-конструкций для деловых форумов, презентаций и выставок в EXPO Астаны.",
    price: "Рассчитывается индивидуально",
    image: "/images/pages/services-exhibition.png",
    imageAlt: "Красивое оформление выставки и световой выставочный стенд",
    link: SITE_LINKS.services.exhibitionStands,
    features: ["Сборка за 24 часа", "Аренда конструкций", "Монтаж на площадке"]
  },
  {
    id: 4,
    title: "Инженерные расчеты и проекты",
    seoKey: "согласование наружной рекламы расчет ветровых нагрузок астана",
    desc: "Безопасность и надежность крупных рекламных конструкций. Выполняем точный расчет ветровых и снеговых нагрузок, разрабатываем чертежи КМ/КМД и готовим полный пакет документов для Акимата.",
    price: "Рассчитывается индивидуально",
    image: "/images/pages/services-roof-installations.webp",
    imageAlt: "Инженерное проектирование и расчет прочности крышной установки вывески",
    link: SITE_LINKS.services.roofInstallations,
    features: ["Расчет нагрузок КМ/КМД", "Согласование под ключ", "Аттестованные инженеры"]
  }
];

export const HOME_B2B_NICHES = [
  {
    id: "cafe",
    title: "Кафе и Рестораны",
    keywordTitle: "вывеска для кафе и ресторанов",
    iconName: "Coffee",
    gradient: "from-amber-500/5 via-orange-500/[0.02] to-transparent",
    textColor: "text-amber-600",
    tagColor: "bg-amber-50 border-amber-200/50 text-amber-600",
    description: "Для ресторанного бизнеса критически важно создать уютную атмосферу еще с улицы. Визуальный образ должен манить прохожих зайти внутрь.",
    subNicheTitle: "Оформляем заведения любого формата:",
    lsiKeywords: [
      { label: "Кофейни", keyword: "вывеска кофейня", link: "/niches/coffee" },
      { label: "Рестораны", keyword: "вывеска ресторан", link: "/niches/restaurant" },
      { label: "Кальянные", keyword: "вывеска кальянной", link: "/niches/hookah" },
      { label: "Бары", keyword: "вывеска бар", link: "/niches/bar" },
      { label: "Кафе", keyword: "вывеска cafe", link: "/niches/cafe" }
    ],
    recommendation: "Идеально подходит контражурная подсветка (Halo Lit) в теплых тонах (3000К), которая создает мягкий ореол, в сочетании со стильным неоновым логотипом в интерьере.",
    designCodeTip: "Помогаем пройти согласование как для исторических фасадов правого берега и новых проспектов левого берега Астаны (где разрешены только отдельно стоящие объемные буквы без подложки), так и для жестких внутренних регламентов крупнейших ТРЦ столицы (Mega Silk Way, Khan Shatyr, Abu Dhabi Plaza).",
    priceRange: "от 120 000 ₸",
    badge: "Атмосфера и Стиль",
    optimalSigns: [
      { type: "Буквы с контражуром", price: SITE_PRICES.volumeLettersBacklit, link: SITE_LINKS.services.volumeLettersBackLit, reason: "Эффект парения" },
      { type: "Гибкий LED неон", price: SITE_PRICES.neon, link: SITE_LINKS.services.neon, reason: "Для фотозон и витрин" },
      { type: "Ретро вывеска с лампами", price: SITE_PRICES.volumeLettersLoft, link: SITE_LINKS.services.volumeLettersLoft, reason: "Лофт атмосфера" }
    ]
  },
  {
    id: "beauty",
    title: "Салоны красоты",
    keywordTitle: "вывеска для салона красоты",
    iconName: "Scissors",
    gradient: "from-pink-500/5 via-rose-500/[0.02] to-transparent",
    textColor: "text-pink-600",
    tagColor: "bg-pink-50 border-pink-200/50 text-pink-600",
    description: "Вывеска для салона красоты — это отражение эстетики и безупречного вкуса. Она обязана выглядеть дорого, аккуратно и ультрасовременно.",
    subNicheTitle: "Разрабатываем дизайн для бьюти-сферы:",
    lsiKeywords: [
      { label: "Салоны красоты", keyword: "вывеска салон красоты", link: "/niches/beauty" },
      { label: "Парикмахерские", keyword: "вывеска парикмахерская", link: "/niches/barbershop" },
      { label: "Студии маникюра", keyword: "вывеска для студии маникюра", link: "/niches/nails" },
      { label: "Косметологии", keyword: "вывеска косметология", link: "/niches/cosmetology" }
    ],
    recommendation: "Рекомендуем монолитные тонкие буквы из цельноклееного премиум-акрила со сверхъярким свечением или изысканный шлифованный металл (серебро/золото) с мягким контражуром.",
    designCodeTip: "Проектируем вывески в строгом соответствии с жесткими внутренними дизайн-буками топовых застройщиков Астаны (BI Group, Bazis-A, Sensata) и требованиями ОСИ новых жилых комплексов левого берега, гарантируя беспроблемный монтаж.",
    priceRange: "от 95 000 ₸",
    badge: "Премиум Эстетика",
    optimalSigns: [
      { type: "Цельноклееный акрил", price: SITE_PRICES.volumeLettersAcrylicSlim, link: SITE_LINKS.services.volumeLetters, reason: "Бесшовное свечение" },
      { type: "Интерьерное лого", price: SITE_PRICES.interiorLogo, link: SITE_LINKS.services.interior, reason: "Зона ресепшн" },
      { type: "Торцевой круглый лайтбокс", price: SITE_PRICES.panelBrackets, link: SITE_LINKS.services.panelBrackets, reason: "Боковой обзор" }
    ]
  },
  {
    id: "pharmacy",
    title: "Аптеки и Оптики",
    keywordTitle: "вывеска для аптеки",
    iconName: "Heart",
    gradient: "from-emerald-500/5 via-teal-500/[0.02] to-transparent",
    textColor: "text-emerald-600",
    tagColor: "bg-emerald-50 border-emerald-200/50 text-emerald-600",
    description: "Вывеска аптеки должна работать на максимальную видимость с любого расстояния в режиме 24/7. Главные требования — яркость, узнаваемость и надежность.",
    subNicheTitle: "Проектируем вывески медицинских объектов:",
    lsiKeywords: [
      { label: "Аптеки", keyword: "вывеска аптеки", link: "/niches/pharmacy" },
      { label: "Оптики", keyword: "вывеска оптика", link: "/niches/optics" },
      { label: "Стоматологии", keyword: "вывеска стоматология", link: "/niches/dentistry" },
      { label: "Медцентры", keyword: "вывеска медицинский центр", link: "/niches/medical" }
    ],
    recommendation: "Комбинация ярко-зеленых светодиодных объемных букв на фасаде и динамического светодиодного аптечного креста (панель-кронштейна), видимого издалека.",
    designCodeTip: "Наши аптечные кресты программируются под мягкую пульсацию и оснащаются датчиками автоматической регулировки яркости (день/ночь), чтобы полностью соответствовать требованиям Акимата Астаны и не слепить жителей ЖК.",
    priceRange: "от 150 000 ₸",
    badge: "Максимальная видимость",
    optimalSigns: [
      { type: "Двусторонний крест LED", price: SITE_PRICES.panelBrackets, link: SITE_LINKS.services.panelBrackets, reason: "Динамическая анимация" },
      { type: "Световое лицо (зеленое)", price: SITE_PRICES.volumeLettersFaceLit, link: SITE_LINKS.services.volumeLettersFaceLit, reason: "100% читаемость ночью" },
      { type: "Композитный короб", price: SITE_PRICES.lightboxes, link: SITE_LINKS.services.lightboxes, reason: "Прочная основа" }
    ]
  },
  {
    id: "auto",
    title: "СТО и Автозапчасти",
    keywordTitle: "вывеска для сто и автомагазинов",
    iconName: "Wrench",
    gradient: "from-blue-500/5 via-indigo-500/[0.02] to-transparent",
    textColor: "text-blue-600",
    tagColor: "bg-blue-50 border-blue-200/50 text-blue-600",
    description: "Индустриальный масштаб требует жесткости и износостойкости. Вывеска СТО должна быть крупной, устойчивой к погодным факторам и ветровым нагрузкам.",
    subNicheTitle: "Оформляем автомобильный бизнес:",
    lsiKeywords: [
      { label: "Автомагазины", keyword: "вывеска автозапчасти", link: "/niches/parts" },
      { label: "СТО", keyword: "вывеска СТО", link: "/niches/car-service" },
      { label: "Автосалоны", keyword: "вывеска автосалон", link: "/niches/car-showroom" },
      { label: "Тюнинг-ателье", keyword: "вывеска тюнинг ателье", link: "/niches/tuning" }
    ],
    recommendation: "Рекомендуем прочные световые короба из алюминиевого композита с фрезеровкой и инкрустацией акрилом, либо объемные буквы с открытыми пиксельными LED для мощной засветки.",
    designCodeTip: "Рассчитываем жесткость металлоконструкций по СНиП РК под экстремальные ветровые нагрузки степных районов Астаны и пригородных трасс (Алаш, Ондирис, Коктал), гарантируя абсолютную ветроустойчивость пилонов и стел.",
    priceRange: "от 180 000 ₸",
    badge: "Прочность и Масштаб",
    optimalSigns: [
      { type: "Композитный короб с инкрустацией", price: SITE_PRICES.lightboxesComposite, link: SITE_LINKS.services.lightboxes, reason: "Не выгорает, держит форму" },
      { type: "Пиксельные открытые LED", price: SITE_PRICES.volumeLettersPixel, link: SITE_LINKS.services.volumeLetters, reason: "Экстремальная яркость" },
      { type: "Рекламный пилон", price: SITE_PRICES.pylons, link: SITE_LINKS.services.pylons, reason: "Придорожная навигация" }
    ]
  },
  {
    id: "store",
    title: "Магазины и Ритейл",
    keywordTitle: "вывеска для продуктового магазина",
    iconName: "Store",
    gradient: "from-orange-500/5 via-red-500/[0.02] to-transparent",
    textColor: "text-orange-600",
    tagColor: "bg-orange-50 border-orange-200/50 text-orange-600",
    description: "Для ритейла и продуктовых магазинов критически важен поток прохожих. Вывеска должна быть понятной, информативной и соответствовать брендингу франшизы.",
    subNicheTitle: "Оформляем торговые площади и магазины:",
    lsiKeywords: [
      { label: "Продуктовые", keyword: "продуктовый магазин вывеска", link: "/niches/grocery" },
      { label: "Магазины одежды", keyword: "вывеска магазин одежды", link: "/niches/clothing" },
      { label: "Цветочные салоны", keyword: "вывеска цветы", link: "/niches/flowers" },
      { label: "Мясные лавки", keyword: "вывеска мясной магазин", link: "/niches/butcher" }
    ],
    recommendation: "Яркие светодиодные объемные буквы (Face Lit) с белой или теплой подсветкой на металлической раме в цвет фасада. Также важен двухсторонний панель-кронштейн для пешеходов.",
    designCodeTip: "Разрабатываем комплексное оформление фасадов и входных групп минимаркетов, включая официальное согласование в Акимате, изготовление световых коробов и аппликацию витрин износостойкими пленками.",
    priceRange: "от 110 000 ₸",
    badge: "Поток Клиентов",
    optimalSigns: [
      { type: "Классическое световое лицо", price: SITE_PRICES.volumeLettersFaceLit, link: SITE_LINKS.services.volumeLettersFaceLit, reason: "Максимальный контраст" },
      { type: "Двусторонний панель-кронштейн", price: SITE_PRICES.panelBrackets, link: SITE_LINKS.services.panelBrackets, reason: "Боковой трафик" },
      { type: "Светодиодный тонкий меню-борд", price: SITE_PRICES.lightboxes, link: SITE_LINKS.services.lightboxes, reason: "Реклама спецпредложений" }
    ]
  }
];

export const HOME_CONTACTS_LOCATIONS = COMMON_CONTACTS_LOCATIONS;

export const HOME_CONTACTS_DICT: ContactsDictionary = {
  badge: "Наши контакты",
  title: "Приезжайте в гости",
  addressLabel: "Адрес:",
  hoursLabel: "Режим работы:",
  hoursValue: SITE_CONTACTS.workingHours,
  whatsappNote: "WhatsApp — круглосуточно",
  phoneLabel: "Телефон для связи:",
  gisButtonLabel: "2GIS",
  yandexButtonLabel: "Яндекс",
  googleButtonLabel: "Google",
  whatsappButtonLabel: "Написать в WhatsApp",
  whatsappMessage: "Здравствуйте! Хочу проконсультироваться по вывеске.",
  mapActivateLabel: "Нажмите, чтобы двигать карту",
  mapLoadingLabel: "Загрузка карты Google...",
};




