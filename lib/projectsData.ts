import { getCdnUrl } from "./serverUtils";

export type CoreProjectCategory =
  | "letters"
  | "lightbox"
  | "neon"
  | "panel"
  | "roof"
  | "entrance"
  | "interior"
  | "stands";

export type PortfolioTagId =
  | "back-lit"
  | "face-lit"
  | "full-lit"
  | "combo-lit"
  | "loft-lamps"
  | "wood-style"
  | "non-lit"
  | "design-code"
  | "pylons"
  | "facade-decoration"
  | "window-branding";

export type ProjectCategory = CoreProjectCategory | PortfolioTagId;

export interface Project {
  id: string;
  title: string;
  slug: string;
  date: string;       // Полная дата для сортировки (YYYY-MM-DD)
  year: string;       // Только год для отображения
  image: string;      // Главное изображение
  seoAlt: string;     // SEO описание картинки (Вид + Материал + Клиент + Город)
  categories: ProjectCategory[];
  
  // Основные тексты
  description: string; // Краткое описание для превью (в списке проектов)
  location?: string;   // Где находится объект (например: г. Астана, БЦ Москва)
  completionTime?: string; // Срок реализации (например: 10 дней)

  // Storytelling (Блог кейса)
  challenge: string;  // Задача / Проблема клиента
  process?: string;   // Как мы это делали (сложности, нюансы) - Необязательно
  solution: string;   // Итоговое решение

  // Траст-факторы (Технические характеристики для сайдбара)
  techSpecs: {
    face: string;     // Материал лица
    body: string;     // Материал борта / Корпус
    light: string;    // Светотехника
    mount: string;    // Тип монтажа
    warranty?: string;// Гарантия (Необязательно)
  };

  // Медиа и Навигация
  videoUrl?: string;            // Ссылка на YouTube (Embed или обычная)
  gallery?: string[];           // Массив путей к дополнительным фото
  relatedServiceSlug?: string;  // Ссылка на услугу (для кнопки "Рассчитать похожее")
}

export const CATEGORIES: { id: CoreProjectCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Все работы' },
  { id: 'letters', label: 'Объемные буквы' },
  { id: 'lightbox', label: 'Лайтбоксы' },
  { id: 'neon', label: 'Неон' },
  { id: 'panel', label: 'Панель-кронштейны' },
  { id: 'roof', label: 'Крышные установки' },
  { id: 'entrance', label: 'Входные группы' },
  { id: 'interior', label: 'Интерьер' },
  { id: 'stands', label: 'Стенды' },
];

export const PORTFOLIO_TAGS: {
  id: PortfolioTagId;
  label: string;
  href: string;
  parentCategory?: CoreProjectCategory;
  isFacade?: boolean;
}[] = [
  {
    id: "back-lit",
    label: "Контражурная подсветка",
    href: "/services/volume-letters/back-lit",
    parentCategory: "letters",
    isFacade: true,
  },
  {
    id: "face-lit",
    label: "Лицевое свечение",
    href: "/services/volume-letters/face-lit",
    parentCategory: "letters",
    isFacade: true,
  },
  {
    id: "full-lit",
    label: "Цельноклееные буквы",
    href: "/services/volume-letters/full-lit",
    parentCategory: "letters",
    isFacade: true,
  },
  {
    id: "combo-lit",
    label: "Комбо-свечение",
    href: "/services/volume-letters/combo-lit",
    parentCategory: "letters",
    isFacade: true,
  },
  {
    id: "loft-lamps",
    label: "Ретро-буквы (лофт)",
    href: "/services/volume-letters/loft-lamps",
    parentCategory: "letters",
  },
  {
    id: "wood-style",
    label: "Буквы из дерева",
    href: "/services/volume-letters/wood-style",
    parentCategory: "letters",
  },
  {
    id: "non-lit",
    label: "Несветовые буквы",
    href: "/services/volume-letters/non-lit",
    parentCategory: "letters",
  },
  {
    id: "design-code",
    label: "По Дизайн-коду",
    href: "/design-code",
    isFacade: true,
  },
  {
    id: "pylons",
    label: "Стелы и пилоны",
    href: "/services/pylons",
    parentCategory: "stands",
    isFacade: true,
  },
  {
    id: "facade-decoration",
    label: "Оформление фасадов",
    href: "/services/facade-decoration",
    isFacade: true,
  },
  {
    id: "window-branding",
    label: "Оформление витрин",
    href: "/services/window-branding",
  },
];

const RAW_PROJECTS: Project[] = [
  // --- ШАБЛОН ИДЕАЛЬНОГО КЕЙСА (ID: 1) ---
  {
    id: 'family-care',
    title: 'Family Care',
    slug: 'family-care-sign', // ЧПУ ссылка
    date: '2022-09-10',
    year: '2022',
    image: '/images/portfolio/family-care/family-care-01.webp',
    seoAlt: 'Световая вывеска Family Care Астана, объемные буквы на подложке из композита',
    categories: ['letters', 'entrance'], // Добавил входные группы, так как это комплекс
    description: 'Комплексное оформление входной группы: от демонтажа старой конструкции до разработки дизайна и установки новой яркой вывески на подложке.',
    location: 'г. Астана, ул. Фаризы Онгарсыновой, 6',
    completionTime: '10 дней', // Реальный срок сдачи

    challenge: 'Перед нами стояла задача в кратчайшие сроки (ориентир — 7 дней до открытия) разработать дизайн с нуля, сделать вывеску максимально яркой и привлекательной для клиентов, а также демонтировать старую конструкцию.',
    process: 'Благодаря слаженной работе, эскиз был разработан и согласован с заказчиком всего за 3 часа. Мы использовали усиленные материалы (ПВХ повышенной плотности), чтобы вывеска служила долго. Монтаж производился с использованием двух лестниц для ускорения процесса.',
    solution: 'Создали комбинированную вывеску на жесткой подложке из алюминиевого тюбинга и ПВХ 8мм. Основной акцент — объемные световые буквы. Дополнительные элементы выполнены из акрила и ПВХ с закаткой пленкой Oracal. Вся конструкция надежно закреплена на анкерные болты.',

    techSpecs: {
      face: 'Акрил + Пленка Oracal (Германия)',
      body: 'ПВХ пластик повышенной плотности (0.6) 5мм и 8мм',
      light: 'Сверхъяркие линзованные модули 1.5W (12V)',
      mount: 'Каркас из тюбинга на анкерные болты',
      warranty: '24 месяца'
    },

    videoUrl: '', // Если есть видео, вставь ссылку, если нет — оставь пустым
    relatedServiceSlug: 'volume-letters', // Ссылка на услугу "Объемные буквы"
    gallery: [
      '/images/portfolio/family-care/family-care-01.webp',
      '/images/portfolio/family-care/family-care-02.webp',
      '/images/portfolio/family-care/family-care-03.webp',
      '/images/portfolio/family-care/family-care-04.webp',
      '/images/portfolio/family-care/family-care-05.webp',
      '/images/portfolio/family-care/family-care-06.webp'
    ]
  },

  // --- ОСТАЛЬНЫЕ ПРОЕКТЫ (Уже адаптированы под новый интерфейс) ---
  
  {
    id: 'arustone',
    title: 'AruStone / Radisson Hotel',
    slug: 'arustone-radisson',
    date: '2022-09-20',
    year: '2022',
    image: '/images/portfolio/arustone/arustone-01.webp',
    seoAlt: 'Инкрустированный лайтбокс AruStone в отеле Radisson Astana, вывеска для бутика',
    categories: ['lightbox', 'entrance'],
    description: 'Премиальная вывеска для бутика в пятизвездочном отеле. Использование технологии инкрустации для создания идеально ровной, стильной поверхности и благородного свечения.',
    location: 'г. Астана, пр. Сарыарка, 4 (Radisson Hotel)',
    completionTime: '5 дней',

    challenge: 'Работа на территории отеля Radisson требует безупречного качества исполнения. Главной эстетической задачей был подбор цвета — нужно было найти тот самый «благородный бордовый», который соответствует статусу локации. Срок реализации был жестким — 5 дней до открытия.',
    process: 'Дизайн согласовали за один день, уделив особое внимание цветопробам пленки. Мы использовали ПВХ повышенной плотности (0.60), чтобы избежать любых деформаций поверхности. Параллельно с изготовлением произвели демонтаж старой конструкции.',
    solution: 'Применили технологию "инкрустированный лайтбокс". В основе из ПВХ 8мм прорезали элементы логотипа, создав эффект монолитности. Вся поверхность закатана немецкой пленкой Oracal. Каркас усилен алюминиевым тюбингом.',

    techSpecs: {
      face: 'Инкрустация акрилом в ПВХ 8мм',
      body: 'ПВХ высокой плотности (0.6) + Алюминиевый тюбинг',
      light: 'Сверхъяркие линзованные модули 1.5W (12V)',
      mount: 'Анкерное крепление + уголки',
      warranty: '24 месяца'
    },

    videoUrl: '',
    relatedServiceSlug: 'lightboxes',
    gallery: [
      '/images/portfolio/arustone/arustone-01.webp',
      '/images/portfolio/arustone/arustone-02.webp'
    ]
  },

{
    id: 'aigelova-beauty',
    title: 'Aigelova Beauty',
    slug: 'aigelova-beauty-salon',
    date: '2024-02-16',
    year: '2024',
    image: '/images/portfolio/aigelova-beauty/aigelova-beauty-01.webp',
    seoAlt: 'Объемные буквы с алюминиевым бортом для салона красоты Aigelova Beauty Астана',
    categories: ['letters', 'entrance'],
    description: 'Стильная вывеска для beauty-сферы. Сочетание черного матового металла и белоснежного акрила. Изготовлено и смонтировано с опережением графика.',
    location: 'г. Астана, ул. Балкантау, 19',
    completionTime: '3 дня', // Опережение графика

    challenge: 'Задача "со звездочкой": необходимо было не только создать привлекательный дизайн для салона красоты, но и строго попасть в городской дизайн-код (требования архитектуры), уложившись при этом в сжатые сроки к открытию.',
    process: 'Этап дизайна включал тщательный подбор шрифтов для создания утонченного образа. Для изготовления бортов использовали автоматический бортогиб, что обеспечило идеальную геометрию букв без ручных погрешностей.',
    solution: 'Выбрали технологию букв с алюминиевым бортом. Черный матовый профиль (50мм) создает стильный контраст и четкий контур, а лицевая часть из молочного акрила дает мягкое, но яркое свечение. Монтаж выполнен аккуратно на фасад.',

    techSpecs: {
      face: 'Акрил молочный 3мм',
      body: 'Задник ПВХ 8мм + Алюминиевый борт (черный мат)',
      light: 'Сверхъяркие линзованные модули 1.5W (12V)',
      mount: 'Прямой монтаж на фасад (саморезы по металлу)',
      warranty: '12 месяцев' // Обычно на такие работы 1-2 года, оставил стандарт, поправь если что
    },

    videoUrl: '',
    relatedServiceSlug: 'volume-letters',
    gallery: [
      '/images/portfolio/aigelova-beauty/aigelova-beauty-01.webp',
      '/images/portfolio/aigelova-beauty/aigelova-beauty-02.webp',
      '/images/portfolio/aigelova-beauty/aigelova-beauty-03.webp',
      '/images/portfolio/aigelova-beauty/aigelova-beauty-04.webp'
    ]
  },

  {
    id: 'akxim',
    title: 'AKXIM / Производственный комплекс',
    slug: 'akxim-production',
    date: '2024-08-16',
    year: '2024',
    image: '/images/portfolio/akxim/akxim-01.webp',
    seoAlt: 'Крупногабаритная вывеска AKXIM на фасаде завода, объемные буквы с пленкой день-ночь',
    categories: ['letters', 'roof'], // Добавил крышные, т.к. высоко и крупно
    description: 'Масштабное брендирование фасада производственного объекта. Объемные буквы высотой 1.3 метра с использованием технологии "День-Ночь" для контрастности в любое время суток.',
    location: 'г. Астана, ул. Александра Герцена, 1а',
    completionTime: '12 дней',

    challenge: 'Реализация проекта требовала работы с крупногабаритными элементами (высота букв более метра) на большой высоте. Важным условием было строгое соблюдение брендбука и обеспечение читаемости вывески как днем, так и ночью на фоне светлого фасада.',
    process: 'Для монтажа была задействована спецтехника (вилочный погрузчик) и три лестницы. Борта букв не оклеивались пленкой, а окрашивались профессиональной краской Flame (Black Matte) — это гарантирует, что цвет не выгорит и не отслоится на солнце.',
    solution: 'Основная надпись выполнена высотой 130 см из усиленного ПВХ 8мм. Лицевая часть оклеена спецпленкой "День-Ночь" (днем темная, ночью яркая) и красным Oracal. Для жесткости конструкции использован ПВХ повышенной плотности (0.60).',

    techSpecs: {
      face: 'Акрил 3мм + Пленка "День-Ночь" + Oracal',
      body: 'ПВХ высокой плотности (0.6) 8мм (осн) и 5мм (доп)',
      light: 'Сверхъяркие линзованные модули 1.5W (12V)',
      mount: 'Прямой монтаж (саморезы по металлу)',
      warranty: '24 месяца'
    },

    videoUrl: '',
    relatedServiceSlug: 'volume-letters',
    gallery: [
      '/images/portfolio/akxim/akxim-01.webp',
      '/images/portfolio/akxim/akxim-02.webp',
      '/images/portfolio/akxim/akxim-03.webp',
      '/images/portfolio/akxim/akxim-04.webp',
      '/images/portfolio/akxim/akxim-05.webp',
      '/images/portfolio/akxim/akxim-06.webp',
      '/images/portfolio/akxim/akxim-07.webp',
      '/images/portfolio/akxim/akxim-08.webp',
      '/images/portfolio/akxim/akxim-09.webp',
      '/images/portfolio/akxim/akxim-10.webp',
      '/images/portfolio/akxim/akxim-11.webp',
      '/images/portfolio/akxim/akxim-12.webp'
    ]
  },

{
    id: 'agro-semya',
    title: 'АгроСемья / Вет-аптека',
    slug: 'agro-semya-vet',
    date: '2025-10-15', // Поставь верную дату
    year: '2025',
    image: '/images/portfolio/agro-semya/agro-semya-01.webp',
    seoAlt: 'Вывеска для ветеринарной аптеки АгроСемья и неоновые вывески в окна',
    categories: ['letters', 'neon', 'entrance'],
    description: 'Комплексный подход: строгая фасадная вывеска по дизайн-коду и 5 ярких неоновых инсталляций в витрины для привлечения внимания пешеходов.',
    location: 'г. Астана, ул. Кенесары, 70',
    completionTime: '15 дней',

    challenge: 'Задача заключалась в том, чтобы сделать аптеку заметной в любое время суток, соблюдая строгий городской дизайн-код. Проект выполнялся в период высокой загрузки производства, но благодаря грамотному планированию мы уложились в комфортные для клиента сроки.',
    process: 'Дизайн согласовали всего за 4 часа. В производстве сделали ставку на долговечность: борта букв не оклеивали, а красили специализированной краской Flame (белый мат), а для основы неона взяли утолщенное оргстекло 9мм для идеальной жесткости.',
    solution: 'Комбинированное решение: фасадная вывеска (объемные буквы на металлокаркасе) отвечает за статус и навигацию, а серия из 5 неоновых вывесок в окнах (Flex Neon 2-го поколения) привлекает трафик с тротуара.',

    techSpecs: {
      face: 'Акрил 3мм + Пленка Oracal (плоттерная резка)',
      body: 'ПВХ 5мм + Покраска Flame (Белый мат)',
      light: 'Линзованные модули 1.5W + Неон 2-го поколения',
      mount: 'Металлокаркас на анкеры (фасад) / В витрину',
      warranty: '24 месяца'
    },

    videoUrl: '',
    relatedServiceSlug: 'neon', // Можно поменять на volume-letters, но неон тут фишка
    gallery: [
      '/images/portfolio/agro-semya/agro-semya-01.webp',
      '/images/portfolio/agro-semya/agro-semya-02.webp',
      '/images/portfolio/agro-semya/agro-semya-03.webp',
      '/images/portfolio/agro-semya/agro-semya-04.webp',
      '/images/portfolio/agro-semya/agro-semya-05.webp',
      '/images/portfolio/agro-semya/agro-semya-06.webp'
    ]
  },

  {
    id: 'bears-kz',
    title: 'Bears.kz / Салон звука',
    slug: 'bears-hifi-audio',
    date: '2025-01-20',
    year: '2025',
    image: '/images/portfolio/bears/bears-01.webp',
    seoAlt: 'Оформление входной группы Bears.kz Астана, лайтбоксы с УФ печатью и буквы день-ночь',
    categories: ['letters', 'lightbox', 'entrance'],
    description: 'Тотальное преображение входной группы для салона Hi-Fi звука. Комбинация технологий: "День-Ночь", инкрустация и интерьерная УФ-печать двойной заливки.',
    location: 'г. Астана, ул. Туркестан, 34 (цоколь)',
    completionTime: '10 дней',

    challenge: 'Объект находится на цокольном этаже, поэтому стояла задача максимально выделить входную группу, не нарушая архитектуру здания. Нужно было совместить несколько видов рекламы (имиджевую вывеску и информационные лайтбоксы) в едином стиле.',
    process: 'Мы использовали "тяжелую артиллерию" в материалах. Для лайтбоксов применили технологию УФ-печати с заливкой 200% — это гарантирует, что при включении подсветки изображение остается насыщенным и контрастным, без эффекта "выцветания".',
    solution: 'Создали масштабную конструкцию. Основа — подложка из композита (алюкобонда) в цвет фасада. Главная надпись — объемные буквы "День-Ночь". Вспомогательный текст выполнен методом инкрустации (акрил "втоплен" в основу). По бокам — два гигантских лайтбокса 1200х2400мм.',

    techSpecs: {
      face: 'Акрил + Пленка "День-Ночь" / Инкрустация',
      body: 'Композит + Покраска бортов Flame (Мат)',
      light: 'Сверхъяркие модули (линза) 1.5W',
      mount: 'Несущий металлокаркас на козырек',
      warranty: '24 месяца'
    },

    videoUrl: '',
    relatedServiceSlug: 'lightboxes', // Тут и буквы, и лайтбоксы, выбрал лайтбоксы из-за размера
    gallery: [
      '/images/portfolio/bears/bears-01.webp',
      '/images/portfolio/bears/bears-02.webp',
      '/images/portfolio/bears/bears-03.webp',
      '/images/portfolio/bears/bears-04.webp',
      '/images/portfolio/bears/bears-05.webp',
      '/images/portfolio/bears/bears-06.webp'
    ]
  },

  {
    id: 'kmg-kashagan',
    title: 'KMG Kashagan B.V.',
    slug: 'kmg-interior-sign',
    date: '2025-09-25',
    year: '2025',
    image: '/images/portfolio/kmg/kmg-01.webp',
    seoAlt: 'Интерьерная вывеска с контражурной подсветкой для офиса КазМунайГаз, логотип KMG',
    categories: ['interior', 'letters'],
    description: 'Имиджевая интерьерная вывеска для офиса нефтяной компании. Контражурная подсветка, скрытая проводка и ювелирная точность позиционирования.',
    location: 'г. Астана, офис KMG Kashagan B.V.',
    completionTime: '30 дней (из них 20 — согласование)',

    challenge: 'Работа с крупными национальными компаниями требует абсолютного перфекционизма. Главным вызовом стала интеграция вывески в готовый дорогой интерьер: необходимо было добиться идеального расположения (с точностью до миллиметра) и реализовать полностью скрытую проводку без видимых кабель-каналов.',
    process: 'Мы уделили максимум внимания этапу "примерки": изготавливали натуральные шаблоны (задники) для поиска идеальной высоты и композиции на стене. Процесс согласования занял 20 дней, но это исключило любые ошибки при чистовом монтаже.',
    solution: 'Реализовали логотип с эффектом парения (контражур). Буквы выполнены из цветного акрила (черный, синий, бежевый) и установлены на дистанционные держатели. Проводка выведена скрытым методом за декоративные панели стены.',

    techSpecs: {
      face: 'Акрил Plexiglas (Color) 3мм',
      body: 'ПВХ основа + Дистанционные держатели',
      light: 'Интерьерная LED лента (High CRI)',
      mount: 'Скрытый монтаж (проводка за стеной)',
      warranty: '24 месяца'
    },

    videoUrl: '',
    relatedServiceSlug: 'volume-letters/back-lit', // Ссылка на контражур
    gallery: [
      '/images/portfolio/kmg/kmg-01.webp',
      '/images/portfolio/kmg/kmg-02.webp',
      '/images/portfolio/kmg/kmg-03.webp',
      '/images/portfolio/kmg/kmg-04.webp',
      '/images/portfolio/kmg/kmg-05.webp',
      '/images/portfolio/kmg/kmg-06.webp'
    ]
  },

  {
    id: 'nerfers-arena',
    title: 'Nerfers / Nerf Арена',
    slug: 'nerfers-arena-signs',
    date: '2024-07-24',
    year: '2024',
    image: '/images/portfolio/nerfers/nerfers-01.webp',
    seoAlt: 'Яркая вывеска для Nerf арены на фигурной подложке из композита',
    categories: ['letters', 'entrance'],
    description: 'Масштабирование бизнеса: параллельное изготовление и монтаж вывесок сразу для двух филиалов развлекательной арены. Фигурная подложка повторяет динамику логотипа.',
    location: 'г. Астана, ул. Туркестан, 14а',
    completionTime: '12 дней (2 комплекта)',

    challenge: 'Необходимо было оформить сразу две новые точки сети в едином стиле. Специфика детских развлекательных центров требует использования максимально ярких цветов и нестандартных форм, чтобы привлекать внимание целевой аудитории с большого расстояния.',
    process: 'Мы запустили параллельное производство двух комплектов, чтобы оптимизировать сроки. Для основы использовали алюминиевый композит (алюкобонд), которому придали сложную форму логотипа на фрезерном станке и закатали в черный цвет для максимального контраста букв.',
    solution: 'Конструкция представляет собой фигурную композитную подложку, на которой размещены объемные световые буквы. Сочетание черного фона и яркой цветной пленки Oracal на буквах создает "кислотный", активный эффект, идеально подходящий для Nerf-арены.',

    techSpecs: {
      face: 'Акрил 3мм + Цветные пленки Oracal',
      body: 'ПВХ пластик (усиленный)',
      light: 'Сверхъяркие модули (линза)',
      mount: 'На фасад',
      warranty: '24 месяца'
    },

    videoUrl: '',
    relatedServiceSlug: 'volume-letters',
    gallery: [
      '/images/portfolio/nerfers/nerfers-01.webp',
      '/images/portfolio/nerfers/nerfers-02.webp',
      '/images/portfolio/nerfers/nerfers-03.webp',
      '/images/portfolio/nerfers/nerfers-04.webp',
      '/images/portfolio/nerfers/nerfers-05.webp',
      '/images/portfolio/nerfers/nerfers-06.webp',
      '/images/portfolio/nerfers/nerfers-07.webp',
      '/images/portfolio/nerfers/nerfers-08.webp',
      '/images/portfolio/nerfers/nerfers-09.webp',
      '/images/portfolio/nerfers/nerfers-10.webp',
    ]
  },

  {
    id: 'foxy-coffee',
    title: 'Foxy Coffee & Drinks',
    slug: 'foxy-coffee-sign',
    date: '2025-07-25',
    year: '2025',
    image: '/images/portfolio/foxy/foxy-01.webp',
    seoAlt: 'Двусторонняя панель-кронштейн для кофейни Foxy Coffee, УФ печать',
    categories: ['panel', 'lightbox'], // Панель-кронштейн + Лайтбокс
    description: 'Компактная, но заметная двусторонняя консоль. Использование технологии двойной заливки цвета (УФ 200%) делает изображение максимально сочным и аппетитным.',
    location: 'г. Астана, ул. Сакена Сейфуллина, 11/1д',
    completionTime: '5 дней', // Стандартный срок для консоли

    challenge: 'Для заведения на оживленной улице критически важно "ловить" взгляд пешехода, идущего вдоль здания. Фасадная вывеска в таких случаях работает хуже, чем торцевая. Требовалось создать яркий маяк для любителей кофе.',
    process: 'В основе конструкции — прочный сварной металлический каркас, обеспечивающий устойчивость к ветровым нагрузкам (парусности). Для лицевых панелей использовали УФ-печать с двойным проходом (200%), чтобы логотип лисы оставался ярко-рыжим даже при мощной внутренней засветке.',
    solution: 'Изготовили двусторонний панель-кронштейн на металлокаркасе. Корпус выполнен из плотного ПВХ 8мм для идеальной геометрии, лицевая часть — молочный акрил.',

    techSpecs: {
      face: 'Акрил 3мм + УФ-печать 200% (Double Strike)',
      body: 'ПВХ 8мм + Сварной металлокаркас',
      light: 'Сверхъяркие модули (линза)',
      mount: 'Торцевое крепление на фасад',
      warranty: '12 месяцев'
    },

    videoUrl: '',
    relatedServiceSlug: 'lightbox/panel-brackets', // Ссылка на панель-кронштейны
    gallery: [
      '/images/portfolio/foxy/foxy-01.webp',
      '/images/portfolio/foxy/foxy-02.webp'
    ]
  },

  {
    id: 'dks-facade',
    title: 'DKS Group',
    slug: 'dks-facade-sign',
    date: '2022-01-13',
    year: '2022',
    image: '/images/portfolio/dks/dks-01.webp',
    seoAlt: 'Огромные объемные световые буквы DKS из красного акрила на фасаде здания',
    categories: ['letters', 'roof'], // Объемные буквы + Фасад
    description: 'Крупногабаритная фасадная вывеска с повышенным запасом прочности. Сочетание красного акрила и индивидуального металлического каркаса обеспечивает надежность конструкции на высоте под самой крышей.',
    location: 'г. Астана (адрес в архиве)', 
    completionTime: '14 дней', // Расчетное время для такого объема

    challenge: 'Монтаж под самой крышей здания требует исключительной жесткости букв для сопротивления ветровым нагрузкам. Стандартная склейка ПВХ здесь не подходит — требовалось решение, которое сохранит геометрию огромных элементов долгие годы.',
    process: 'Мы изготовили индивидуальный металлический каркас, повторяющий форму каждой буквы. Для бортов использовали сверхпрочный ПВХ 8мм (вместо стандартных 3-5мм), который окрасили краской Flame в тон лицевой части. Логотип напечатан методом УФ-печати 200% (Double Strike), чтобы цвет оставался насыщенным даже при ярком свечении.',
    solution: 'Масштабная вывеска, смонтированная с помощью автовышки. Благодаря внутреннему металлокаркасу и утолщенным бортам, вывеска выглядит монолитно и защищена от деформации.',

    techSpecs: {
      face: 'Акрил 4мм (красный) + Логотип УФ 200%',
      body: 'ПВХ 8мм (Покраска Flame) + Металлокаркас',
      light: 'Яркие светодиодные модули',
      mount: 'На фасад под крышу (Спецтехника)',
      warranty: '24 месяца' // Для таких капитальных конструкций часто дают расширенную гарантию
    },

    videoUrl: '',
    relatedServiceSlug: '/roof-installations', // Ссылка на объемные буквы
    gallery: [
      '/images/portfolio/dks/dks-01.webp',
      '/images/portfolio/dks/dks-02.webp',
      '/images/portfolio/dks/dks-03.webp',
      '/images/portfolio/dks/dks-04.webp',
      '/images/portfolio/dks/dks-07.webp'
    ]
  },

];

export const PROJECTS: Project[] = RAW_PROJECTS.map((p) => ({
  ...p,
  image: getCdnUrl(p.image),
  gallery: p.gallery?.map((url) => getCdnUrl(url)),
}));