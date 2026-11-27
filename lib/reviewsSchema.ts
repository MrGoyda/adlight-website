import { SITE_CONTACTS, SITE_URL } from "@/config/site";
import type { PublicReviewItem } from "@/lib/reviewsDb";

interface BuildReviewsSchemaParams {
  reviews: PublicReviewItem[];
  totalCount: number;
  sectionId?: string;
}

/**
 * Генерирует честный Schema.org LocalBusiness + AggregateRating + Review[] JSON-LD
 * на основе реальных отзывов из базы данных.
 */
export function buildReviewsJsonLd({
  reviews,
  totalCount,
  sectionId = "reviews",
}: BuildReviewsSchemaParams) {
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_CONTACTS.name,
    image: `${SITE_URL}/icon.png`,
    url: `${SITE_URL}/#${sectionId}`,
    telephone: SITE_CONTACTS.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONTACTS.address,
      addressLocality: SITE_CONTACTS.locality,
      addressCountry: "KZ",
    },
    ...(totalCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: averageRating,
            bestRating: "5",
            worstRating: "1",
            ratingCount: totalCount,
          },
        }
      : {}),
    review: reviews.map((rev) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: rev.name,
      },
      datePublished: rev.dateIso,
      reviewBody: rev.text,
      reviewRating: {
        "@type": "Rating",
        ratingValue: rev.rating,
        bestRating: "5",
        worstRating: "1",
      },
      publisher: {
        "@type": "Organization",
        name: rev.source,
      },
      ...(rev.caseSlug && rev.caseTitle
        ? {
            about: {
              "@type": "CreativeWork",
              name: rev.caseTitle,
              url: `${SITE_URL}/portfolio/${rev.caseSlug}`,
            },
          }
        : {}),
      ...(rev.photos[0] ? { image: rev.photos[0] } : {}),
      ...(rev.sourceUrl ? { url: rev.sourceUrl } : {}),
    })),
  };
}
