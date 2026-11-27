import { notFound } from "next/navigation";
import type { Metadata } from "next";

import type { ProjectCategory } from "@/lib/projectsData";
import {
  getPublishedPortfolioBySlug,
  getPublishedPortfolioItems,
  type PublicPortfolioProject,
} from "@/lib/portfolioDb";
import {
  getPortfolioCategoryLabel,
  toAbsoluteMediaUrl,
} from "@/lib/portfolioUtils";
import { SITE_CONTACTS, SITE_LINKS, SITE_URL } from "@/config/site";
import { constructMetadata } from "@/lib/seo";
import {
  getServiceLabelBySlug,
  PORTFOLIO_CATEGORY_SERVICE_MAP,
  PORTFOLIO_DICT,
} from "@/dictionaries/portfolio";
import CallToAction from "@/components/CallToAction";
import ImageGallery from "@/components/ImageGallery";
import BreadcrumbSchema from "@/components/services/BreadcrumbSchema";
import { CaseHero } from "./_components/CaseHero";
import { CaseNarrative } from "./_components/CaseNarrative";
import { CaseSidebar } from "./_components/CaseSidebar";
import { RelatedCasesSection } from "./_components/RelatedCasesSection";

function getRelatedProjects(
  allProjects: PublicPortfolioProject[],
  currentId: string,
  categories: string[]
) {
  return allProjects
    .filter((p) => p.id !== currentId)
    .map((p) => ({
      project: p,
      overlap: p.categories.filter((cat) => categories.includes(cat)).length,
    }))
    .sort((a, b) => b.overlap - a.overlap)
    .map((item) => item.project)
    .slice(0, 3);
}

type Props = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedPortfolioBySlug(slug);

  if (!project) {
    return constructMetadata({
      title: PORTFOLIO_DICT.caseDetails.notFoundTitle,
      noIndex: true,
    });
  }

  const pageUrl = `${SITE_URL}/portfolio/${project.slug}`;
  const cleanDescription =
    project.description.length > 160
      ? `${project.description.slice(0, 157)}...`
      : project.description;
  const absImage = toAbsoluteMediaUrl(project.image);
  const categoryLabels = project.categories.map((id) =>
    getPortfolioCategoryLabel(id, id)
  );

  const baseMeta = constructMetadata({
    title: `${project.title} | Портфолио ${SITE_CONTACTS.name} ${SITE_CONTACTS.locality}`,
    description: cleanDescription,
    canonicalUrl: pageUrl,
    image: absImage,
    keywords: [
      project.title,
      ...categoryLabels,
      "портфолио ADLight",
      "вывески Астана",
    ],
  });

  return {
    ...baseMeta,
    openGraph: {
      title: `${project.title} — Реализованный проект ${SITE_CONTACTS.name}`,
      description: cleanDescription,
      url: pageUrl,
      siteName: SITE_CONTACTS.name,
      locale: "ru_RU",
      type: "article",
      publishedTime: project.date,
      authors: [SITE_CONTACTS.name],
      tags: categoryLabels,
      images: [
        {
          url: absImage,
          width: 1200,
          height: 630,
          alt: project.seoAlt || project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | ${SITE_CONTACTS.name}`,
      description: cleanDescription,
      images: [
        {
          url: absImage,
          alt: project.seoAlt || project.title,
        },
      ],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([
    getPublishedPortfolioBySlug(slug),
    getPublishedPortfolioItems(),
  ]);

  if (!project) {
    notFound();
  }

  const relatedProjects = getRelatedProjects(
    allProjects,
    project.id,
    project.categories
  );
  const categoryLabels = project.categories.map((id) =>
    getPortfolioCategoryLabel(id, id)
  );
  const primaryCategory = project.categories[0] as ProjectCategory | undefined;
  const mappedService = primaryCategory
    ? PORTFOLIO_CATEGORY_SERVICE_MAP[primaryCategory]
    : undefined;

  const primaryServiceHref = project.relatedServiceSlug
    ? `/services/${project.relatedServiceSlug}`
    : mappedService?.href || SITE_LINKS.services.root;
  const primaryServiceLabel =
    getServiceLabelBySlug(project.relatedServiceSlug) ||
    mappedService?.label ||
    categoryLabels[0] ||
    "Услуги ADLight";

  const pageUrl = `${SITE_URL}/portfolio/${project.slug}`;
  const absImageUrl = toAbsoluteMediaUrl(project.image);
  const absGalleryUrls = Array.from(
    new Set([project.image, ...(project.gallery ?? [])].map(toAbsoluteMediaUrl))
  );
  const priceNumber = project.priceExact || project.priceFrom;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${pageUrl}/#creativework`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    url: pageUrl,
    name: project.title,
    description: project.description,
    image: absGalleryUrls.length > 1 ? absGalleryUrls : absImageUrl,
    dateCreated: project.date,
    datePublished: project.date,
    inLanguage: "ru-RU",
    genre: categoryLabels[0],
    keywords: categoryLabels.join(", "),
    isPartOf: {
      "@id": `${SITE_URL}/portfolio/#webpage`,
    },
    author: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#localbusiness`,
      name: SITE_CONTACTS.name,
      url: SITE_URL,
    },
    creator: {
      "@id": `${SITE_URL}/#localbusiness`,
    },
    locationCreated: {
      "@type": "Place",
      name: project.location || SITE_CONTACTS.locality,
    },
    ...(project.relatedServiceSlug
      ? {
          about: {
            "@type": "Service",
            name: primaryServiceLabel,
            url: `${SITE_URL}/services/${project.relatedServiceSlug}`,
            provider: {
              "@id": `${SITE_URL}/#localbusiness`,
            },
          },
        }
      : {}),
    ...(project.showPrice && priceNumber
      ? {
          offers: {
            "@type": "Offer",
            price: priceNumber,
            priceCurrency: "KZT",
            availability: "https://schema.org/InStock",
            url: pageUrl,
            seller: {
              "@id": `${SITE_URL}/#localbusiness`,
            },
          },
        }
      : {}),
    ...(project.videoUrl
      ? {
          video: {
            "@type": "VideoObject",
            name: `Видеообзор проекта: ${project.title}`,
            description: project.description,
            thumbnailUrl: absImageUrl,
            contentUrl: project.videoUrl,
            uploadDate: project.date,
          },
        }
      : {}),
    ...(project.reviews && project.reviews.length > 0
      ? {
          review: project.reviews.map((r) => ({
            "@type": "Review",
            author: {
              "@type": "Person",
              name: r.authorName,
            },
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
            reviewBody: r.text,
            datePublished: r.publishedAt,
            ...(r.sourceUrl ? { url: r.sourceUrl } : {}),
          })),
        }
      : {}),
  };

  return (
    <main className="min-h-screen bg-slate-50/50 font-sans selection:bg-orange-500/30">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <BreadcrumbSchema
        items={[
          { name: PORTFOLIO_DICT.breadcrumbs.home, item: SITE_URL },
          {
            name: PORTFOLIO_DICT.breadcrumbs.current,
            item: `${SITE_URL}/portfolio`,
          },
          { name: project.title, item: pageUrl },
        ]}
      />

      <article>
        <CaseHero project={project} pageUrl={pageUrl} />

        <section className="py-12 lg:py-20 bg-white border-t border-slate-200/80">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <CaseNarrative
                project={project}
                pageUrl={pageUrl}
                primaryServiceHref={primaryServiceHref}
                primaryServiceLabel={primaryServiceLabel}
              />

              <CaseSidebar
                project={project}
                primaryServiceHref={primaryServiceHref}
                primaryServiceLabel={primaryServiceLabel}
              />
            </div>
          </div>
        </section>

        {project.gallery && project.gallery.length > 0 && (
          <section className="py-14 lg:py-20 bg-white border-t border-slate-200/60">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-8 border-l-4 border-orange-500 pl-4 leading-none">
                {PORTFOLIO_DICT.caseDetails.galleryTitle}
              </h2>
              <ImageGallery images={project.gallery} projectTitle={project.title} />
            </div>
          </section>
        )}

        <RelatedCasesSection projects={relatedProjects} />
      </article>

      <CallToAction
        source={`${PORTFOLIO_DICT.caseDetails.ctaSourcePrefix} ${project.title}`}
      />
    </main>
  );
}
