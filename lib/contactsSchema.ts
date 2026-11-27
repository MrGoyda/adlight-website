import { z } from "zod";
import { SITE_CONTACTS, SITE_URL } from "@/config/site";

export const ContactLocationSchema = z.object({
  id: z.enum(["workshop", "office"]),
  tabLabel: z.string().min(1),
  title: z.string().min(1),
  street: z.string().min(1),
  city: z.string().min(1),
  note: z.string().min(1),
  embedUrl: z.string().url(),
  gisUrl: z.string().url(),
  yandexUrl: z.string().url(),
  googleUrl: z.string().url(),
});

export const ContactsDictionarySchema = z.object({
  badge: z.string().min(1),
  title: z.string().min(1),
  addressLabel: z.string().min(1),
  hoursLabel: z.string().min(1),
  hoursValue: z.string().min(1),
  whatsappNote: z.string().min(1),
  phoneLabel: z.string().min(1),
  gisButtonLabel: z.string().min(1),
  yandexButtonLabel: z.string().min(1).optional(),
  googleButtonLabel: z.string().min(1),
  whatsappButtonLabel: z.string().min(1),
  whatsappMessage: z.string().min(1),
  mapActivateLabel: z.string().min(1),
  mapLoadingLabel: z.string().min(1),
});

export type ContactLocation = z.infer<typeof ContactLocationSchema>;
export type ContactsDictionary = z.infer<typeof ContactsDictionarySchema>;

export function buildLocalBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#localbusiness`,
    name: SITE_CONTACTS.name,
    url: SITE_URL,
    image: `${SITE_URL}/adlight-logo-full.webp`,
    telephone: SITE_CONTACTS.phoneRaw,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: "ул. Аспара 7",
      addressLocality: SITE_CONTACTS.locality,
      addressRegion: "Сарыаркинский район",
      postalCode: "010000",
      addressCountry: "KZ",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE_CONTACTS.coordinates.latitude,
      longitude: SITE_CONTACTS.coordinates.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "20:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "11:00",
        closes: "16:00",
      },
    ],
    sameAs: [SITE_CONTACTS.socials.instagram, SITE_CONTACTS.socials.telegram],
  };
}
