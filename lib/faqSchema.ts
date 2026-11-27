import { z } from "zod";
import { SITE_CONTACTS, SITE_URL } from "@/config/site";

export const FaqLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

export const FaqItemSchema = z.object({
  id: z.string().min(1).optional(),
  q: z.string().min(1),
  a: z.string().min(1),
  link: FaqLinkSchema.optional(),
});

export const FaqDictionarySchema = z.object({
  badge: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  ctaTitle: z.string().min(1),
  ctaDesc: z.string().min(1),
  ctaPrimaryLabel: z.string().min(1),
  ctaPrimaryHref: z.string().min(1),
  ctaSecondaryLabel: z.string().min(1),
  whatsappText: z.string().min(1),
});

export type FaqLink = z.infer<typeof FaqLinkSchema>;
export type FaqItem = z.infer<typeof FaqItemSchema>;
export type FaqDictionary = z.infer<typeof FaqDictionarySchema>;

export function buildFaqJsonLd(
  faqs: FaqItem[],
  options?: { id?: string; url?: string }
) {
  const pageUrl = options?.url ?? SITE_URL;
  const schemaId = options?.id ?? `${pageUrl}/#faq`;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": schemaId,
    url: `${pageUrl}#faq`,
    inLanguage: "ru-KZ",
    publisher: {
      "@type": "Organization",
      name: SITE_CONTACTS.name,
      url: SITE_URL,
    },
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
