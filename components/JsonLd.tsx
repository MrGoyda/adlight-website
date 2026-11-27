import { SITE_CONTACTS, SITE_FACTS, SITE_URL } from "@/config/site";

export default function JsonLd() {
  const baseUrl = SITE_URL;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${baseUrl}/#localbusiness`,
    "name": SITE_CONTACTS.name,
    "legalName": SITE_CONTACTS.owner,
    "taxID": SITE_CONTACTS.iin,
    "foundingDate": String(SITE_FACTS.foundedYear),
    "image": `${baseUrl}/adlight-logo-full.webp`,
    "description": "Изготовление наружной рекламы в Астане: объемные буквы, лайтбоксы, широкоформатная печать.",
    "telephone": SITE_CONTACTS.phoneRaw,
    "email": SITE_CONTACTS.email,
    "url": baseUrl,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "ул. Аспара, 7",
      "addressLocality": SITE_CONTACTS.locality,
      "addressRegion": "Сарыаркинский район",
      "postalCode": "010000",
      "addressCountry": "KZ"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": SITE_CONTACTS.coordinates.latitude,
      "longitude": SITE_CONTACTS.coordinates.longitude
    },
    "hasMap": SITE_CONTACTS.maps.googleSearch,
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday"
        ],
        "opens": "09:00",
        "closes": "20:00"
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": "Saturday",
        "opens": "11:00",
        "closes": "16:00"
      }
    ],
    "priceRange": "₸₸",
    "knowsAbout": [
      "Дизайн-код Астаны",
      "Наружная реклама в Казахстане",
      "Согласование вывесок в Астане",
      "Производство объёмных букв",
      "Лайтбоксы и вывески",
      "Неоновая реклама",
      "Паспорт наружной рекламы",
      "Требования к вывескам Казахстан"
    ],
    "serviceType": "Наружная реклама",
    "department": [
      {
        "@type": "LocalBusiness",
        "name": "ADLight — Производственный цех",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "ул. Аспара, 7",
          "addressLocality": SITE_CONTACTS.locality,
          "addressCountry": "KZ"
        },
        "hasMap": SITE_CONTACTS.maps.gisWorkshop
      },
      {
        "@type": "LocalBusiness",
        "name": "ADLight — Офис приёма заказов",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "пер. Култобе, 11",
          "addressLocality": SITE_CONTACTS.locality,
          "addressCountry": "KZ"
        },
        "hasMap": SITE_CONTACTS.maps.gisOffice
      }
    ],
    "sameAs": [
      SITE_CONTACTS.socials.instagram,
      SITE_CONTACTS.socials.telegram,
      SITE_CONTACTS.maps.gisWorkshop,
      SITE_CONTACTS.maps.gisOffice,
      SITE_CONTACTS.maps.googleSearch
    ]
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    "url": baseUrl,
    "name": SITE_CONTACTS.name,
    "alternateName": "РПК ADLight — Наружная реклама в Астане",
    "inLanguage": "ru-RU",
    "publisher": {
      "@id": `${baseUrl}/#localbusiness`
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}