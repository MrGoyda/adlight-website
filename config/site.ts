/**
 * config/site.ts
 * Глобальный Единый Источник Правды (Single Source of Truth) для всего сайта ADLight.
 * Содержит контакты, цены, ссылки на соцсети и карту, чтобы переиспользовать их везде.
 */

export const SITE_CONTACTS = {
  name: "ADLight",
  owner: "ИП «Гойденко Н.В.» (РПК «ADLIGHT»)",
  iin: "670703401738",
  registrationCert: "Серия 6203 № 0010883 от 11.10.2006 г.",
  bik: "HSBKKZKX",
  bank: "АО «Народный Банк Казахстана»",
  iik: "KZ 456017111000029051",
  taxRegime: "ОУР (без НДС)",
  phone: "+7 (707) 135-67-01",
  phoneRaw: "+77071356701",
  email: "elisey.goyda@gmail.com",
  emailPersonal: "elisey.goyda@gmail.com",
  address: "ул. Аспара 7, г. Астана",
  officeAddress: "пер. Култобе, 11, г. Астана",
  legalAddress: "г. Астана",
  locality: "Астана",
  country: "Казахстан",
  workingHours: "Пн–Пт: 09:00–20:00 (перерыв 13:00–14:00), Сб: 11:00–16:00, Вс: выходной",
  workingHoursShort: "Пн–Пт: 09:00–20:00, Сб: 11:00–16:00",
  workingHoursBreak: "Перерыв 13:00–14:00",
  workingHoursSchedule: [
    { days: "Пн — Пт", hours: "09:00–20:00", note: "Перерыв 13:00–14:00" },
    { days: "Суббота", hours: "11:00–16:00" },
    { days: "Воскресенье", hours: "Выходной" },
  ],
  coordinates: {
    latitude: 51.185,
    longitude: 71.495
  },
  socials: {
    instagram: "https://www.instagram.com/adlight.kz/",
    telegram: "https://t.me/EliseyGoidenko",
    whatsapp: "https://wa.me/77071356701"
  },
  maps: {
    yandexWidget: "https://yandex.ru/map-widget/v1/?ll=71.493922%2C51.157833&mode=search&oid=165842857445&ol=biz&z=17",
    yandexSearch: "https://yandex.kz/maps/?text=Астана+ул.+Аспара+7",
    yandexOfficeSearch: "https://yandex.kz/maps/?text=Астана+пер.+Култобе+11",
    googleSearch: "https://maps.app.goo.gl/omnbQzU9ALrwEU8v8",
    googleOfficeSearch: "https://www.google.com/maps/search/?api=1&query=%D0%90%D1%81%D1%82%D0%B0%D0%BD%D0%B0,%20%D0%BF%D0%B5%D1%80.%20%D0%9A%D1%83%D0%BB%D1%82%D0%BE%D0%B1%D0%B5%2011",
    googleWorkshopEmbed: "https://maps.google.com/maps?q=%D0%90%D1%81%D1%82%D0%B0%D0%BD%D0%B0,%20%D1%83%D0%BB.%20%D0%90%D1%81%D0%BF%D0%B0%D1%80%D0%B0%207&t=&z=16&ie=UTF8&iwloc=&output=embed",
    googleOfficeEmbed: "https://maps.google.com/maps?q=%D0%90%D1%81%D1%82%D0%B0%D0%BD%D0%B0,%20%D0%BF%D0%B5%D1%80.%20%D0%9A%D1%83%D0%BB%D1%82%D0%BE%D0%B1%D0%B5%2011&t=&z=16&ie=UTF8&iwloc=&output=embed",
    gisSearch: "https://2gis.kz/astana/firm/70000001103346469",
    gisWorkshop: "https://2gis.kz/astana/firm/70000001103346469",
    gisOffice: "https://2gis.kz/astana/firm/70000001117704764"
  }
};

export const SITE_URL = "https://adlight.kz";

export const SITE_FACTS = {
  foundedYear: 2017,
  yearsExperience: "более 9 лет",
  projectsCount: "300+",
  warrantyMonths: 36,
  warrantyYears: 3,
  minLeadTimeDays: 3,
  ratingLabel: "Высокий рейтинг в 2GIS и Google",
  teamSize: 15,
  responseTimeMinutes: 15,
} as const;

export {
  formatPrice,
  formatPriceFrom,
  SITE_PRICES_NUMERIC,
  SITE_PRICES,
} from "./prices";

export const SITE_LINKS = {
  home: "/",
  services: {
    root: "/services",
    volumeLetters: "/services/volume-letters",
    volumeLettersFaceLit: "/services/volume-letters/face-lit",
    volumeLettersBackLit: "/services/volume-letters/back-lit",
    volumeLettersCombo: "/services/volume-letters/combo-lit",
    volumeLettersLoft: "/services/volume-letters/loft-lamps",
    volumeLettersWood: "/services/volume-letters/wood-style",
    lightboxes: "/services/lightboxes",
    neon: "/services/neon",
    interior: "/services/interior",
    navigation: "/services/navigation",
    bannersPlates: "/services/banners-plates",
    signboardRepair: "/services/signboard-repair",
    brandingCars: "/services/branding-cars",
    exhibitionStands: "/services/exhibition-stands",
    roofInstallations: "/services/roof-installations",
    pylons: "/services/pylons",
    panelBrackets: "/services/panel-brackets",
    facadeDecoration: "/services/facade-decoration",
    entranceGroups: "/services/entrance-groups",
    windowBranding: "/services/window-branding",
    ledScreens: "/services/led-screens",
    architecturalLighting: "/services/architectural-lighting"
  },
  portfolio: "/portfolio",
  designCode: "/design-code",
  contacts: "/contacts",
  calculator: "/calculator",
  privacy: "/privacy",
  offer: "/offer"
};
