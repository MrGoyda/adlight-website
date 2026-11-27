import { SITE_LINKS } from "@/config/site";

/**
 * Централизованный словарь уникальных SEO & Accessibility alt-текстов
 * для изображений услуг (ключ — URL-путь услуги из SITE_LINKS).
 */
export const SERVICE_IMAGE_ALTS: Record<string, string> = {
  [SITE_LINKS.services.volumeLetters]:
    "Объемные световые буквы с акриловой лицевой частью на фасаде в Астане",
  [SITE_LINKS.services.lightboxes]:
    "Световой короб лайтбокс с яркой светодиодной подсветкой в Астане",
  [SITE_LINKS.services.panelBrackets]:
    "Двусторонний световой панель-кронштейн на фасаде здания в Астане",
  [SITE_LINKS.services.facadeDecoration]:
    "Облицовка фасада коммерческого здания алюкобондом и монтаж вывески",
  [SITE_LINKS.services.windowBranding]:
    "Оклейка и брендирование стеклянных витрин магазина виниловой пленкой",
  [SITE_LINKS.services.neon]:
    "Светящаяся вывеска из гибкого LED-неона для интерьера и фотозоны",
  [SITE_LINKS.services.interior]:
    "Интерьерный логотип компании с контражурной подсветкой на зоне ресепшн",
  [SITE_LINKS.services.navigation]:
    "Акриловые таблички и система навигации для офисов и бизнес-центров",
  [SITE_LINKS.services.bannersPlates]:
    "Широкоформатный баннер, пресс-волл и информационный стенд на заказ",
  [SITE_LINKS.services.roofInstallations]:
    "Крупногабаритная световая крышная установка на здании в Астане",
  [SITE_LINKS.services.entranceGroups]:
    "Комплексное оформление входной группы магазина с козырьком и вывеской",
  [SITE_LINKS.services.pylons]:
    "Отдельно стоящая световая рекламная стела и навигационный пилон",
  [SITE_LINKS.services.ledScreens]:
    "Яркий уличный светодиодный LED-экран и медиафасад в Астане",
  [SITE_LINKS.services.exhibitionStands]:
    "Световой выставочный стенд и промо-зона для форума EXPO в Астане",
  [SITE_LINKS.services.brandingCars]:
    "Оклейка коммерческого автомобиля и фургона рекламной виниловой пленкой Oracal",
  [SITE_LINKS.services.signboardRepair]:
    "Выездной ремонт наружной вывески и замена светодиодных модулей в Астане",
  [SITE_LINKS.designCode]:
    "Согласованный эскизный проект вывески по Дизайн-коду Астаны с 3 печатями",
  [SITE_LINKS.services.architecturalLighting]:
    "Контурная архитектурная светодиодная подсветка фасада здания в Астане",
};

export function getServiceImageAlt(link: string, fallbackTitle: string, suffix: string): string {
  return SERVICE_IMAGE_ALTS[link] || `${fallbackTitle} — ${suffix}`;
}
