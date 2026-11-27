import { SITE_CONTACTS, SITE_FACTS, SITE_LINKS } from "@/config/site";
import type { ContactsDictionary } from "@/lib/contactsSchema";

export const CONTACTS_DICT = {
  header: {
    breadcrumbHome: "Главная",
    breadcrumbCurrent: "Контакты",
    title: "Свяжитесь с нами",
    description:
      "Приезжайте в производственный цех или офис продаж в Астане, пишите в мессенджеры или звоните по любым вопросам. Проконсультируем, подготовим расчёт и договор — работаем с физическими и юридическими лицами по всему Казахстану.",
  },
  bento: {
    sales: {
      label: "Отдел продаж",
      buttonText: "Позвонить сейчас",
    },
    messengers: {
      label: "Мессенджеры",
      subtitle: `Отвечаем в среднем за ${SITE_FACTS.responseTimeMinutes} минут`,
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    schedule: {
      label: "График работы",
    },
    email: {
      label: "Для макетов и счетов",
      copyPrompt: "Скопировать почту",
      copiedSuccess: "Адрес скопирован!",
    },
  },
  popularServices: {
    title: "Популярные услуги цеха:",
    items: [
      { label: "Объёмные буквы", href: SITE_LINKS.services.volumeLetters },
      { label: "Световые короба", href: SITE_LINKS.services.lightboxes },
      { label: "Неоновые вывески", href: SITE_LINKS.services.neon },
      { label: "Дизайн-код Астаны", href: SITE_LINKS.designCode },
    ],
  },
  departments: {
    title: "Наши отделы",
    sales: {
      title: "Отдел продаж",
      description:
        "Профессиональные консультации, детальный расчёт стоимости, согласование выезда технолога на замер.",
      linkText: "Связаться с менеджером",
    },
    production: {
      title: "Цех (Производство)",
      description: `Адрес производства: ${SITE_CONTACTS.address}. Ждём вас для демонстрации образцов материалов и светодиодов.`,
      linkText: "Написать мастеру в цех",
    },
    accounting: {
      title: "Документы и бухгалтерия",
      description:
        "Своевременная подготовка счетов на оплату, закрывающих актов выполненных работ и договоров.",
      linkText: "Запросить акт сверки",
    },
  },
  mapCard: {
    label: "Адрес локации:",
    tabsAriaLabel: "Локации ADLight",
    howToFindTitle: "Как нас найти:",
    howToFindDesc:
      "Производственный цех расположен в Сарыаркинском районе Астаны (ул. Аспара, 7), а офис продаж — по адресу пер. Култобе, 11.",
    parkingTitle: "Подъезд и парковка:",
    parkingDesc:
      "Удобный подъезд на автомобиле к цеху и офису. Возле здания предусмотрена бесплатная парковка для клиентов.",
    interactiveShieldText: "Нажмите, чтобы двигать карту",
    mapLoadingLabel: "Загрузка карты Google...",
    navigatorsTitle: "Открыть навигатор:",
    navTitles: {
      gis: "Открыть в 2GIS",
      yandex: "Открыть в Яндекс.Картах",
      google: "Открыть в Google Maps",
    },
  },
  faq: {
    title: "Популярные вопросы о работе цеха",
    items: [
      {
        q: "Работает ли ADLight с юридическими лицами и как производится оплата?",
        a: `Да, мы работаем как с физическими, так и с юридическими лицами по всему Казахстану. Оплата принимается наличным расчётом, банковскими картами и безналичным переводом на расчётный счёт ${SITE_CONTACTS.owner}. Предоставляем полный пакет закрывающих документов.`,
      },
      {
        q: "Нужно ли договариваться о визите в цех заранее?",
        a: "Да, мы рекомендуем согласовать время визита с менеджером отдела продаж по телефону. Это необходимо, чтобы наш ведущий технолог был на месте, подготовил для вас образцы материалов (акрила, жидкого акрила, светодиодов) и уделил вашему проекту максимум времени.",
      },
      {
        q: "Осуществляете ли вы доставку и монтаж вывесок в других регионах?",
        a: `Наш цех находится по адресу ${SITE_CONTACTS.address}, где мы выполняем полный цикл производства и монтажа. Доставку готовых рекламных конструкций осуществляем во все регионы Казахстана надёжными транспортными компаниями с жёсткой обрешёткой.`,
      },
    ],
  },
  requisites: {
    title: "Реквизиты компании",
    ownerLabel: "Исполнитель:",
    iinLabel: "ИИН:",
    phoneLabel: "Телефон:",
    taxRegimeLabel: "Налоговый режим:",
    bankLabel: "Банк:",
    iikLabel: "ИИК (номер счёта):",
    bikLabel: "БИК:",
    legalAddressLabel: "Юридический адрес:",
    copyText: "Скопировать реквизиты",
    copiedText: "Реквизиты скопированы!",
  },
  cta: {
    source: "Страница контактов",
    title: "Приглашаем на экскурсию в цех",
    subtitle: `Приезжайте по адресу ${SITE_CONTACTS.address}. Лично покажем вам образцы материалов, работу фрезерных и лазерных станков с ЧПУ, а также процесс сборки световых букв.`,
    buttonText: "Записаться на встречу",
  },
};

export const CONTACTS_SECTION_DICT: ContactsDictionary = {
  badge: "Карта проезда",
  title: "Схема проезда",
  addressLabel: "Адрес локации:",
  hoursLabel: "Режим работы:",
  hoursValue: SITE_CONTACTS.workingHours,
  whatsappNote: `Отвечаем в среднем за ${SITE_FACTS.responseTimeMinutes} минут`,
  phoneLabel: "Телефон для связи:",
  gisButtonLabel: "2GIS",
  yandexButtonLabel: "Яндекс",
  googleButtonLabel: "Google",
  whatsappButtonLabel: "Написать в WhatsApp",
  whatsappMessage: "Здравствуйте! Хочу проконсультироваться по вывеске или договориться о встрече.",
  mapActivateLabel: "Нажмите, чтобы двигать карту",
  mapLoadingLabel: "Загрузка карты Google...",
};
