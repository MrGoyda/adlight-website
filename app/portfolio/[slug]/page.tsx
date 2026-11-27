import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  Calendar,
  MapPin,
  ArrowRight,
  Calculator,
  Clock,
  ChevronRight,
  Info,
  Layers,
  Zap,
  ShieldCheck,
  Hammer,
  Instagram,
  Banknote,
} from "lucide-react";

import { CATEGORIES } from "@/lib/projectsData";
import {
  getPublishedPortfolioBySlug,
  getPublishedPortfolioItems,
  PublicPortfolioProject,
} from "@/lib/portfolioDb";
import { SITE_CONTACTS, SITE_LINKS, SITE_URL } from "@/config/site";
import { constructMetadata } from "@/lib/seo";
import CallToAction from "@/components/CallToAction";
import ImageGallery from "@/components/ImageGallery";
import VideoModalWrapper from "@/components/VideoModalWrapper";
import WhatsAppButton from "@/components/WhatsAppButton";
import { PORTFOLIO_DICT } from "@/dictionaries/portfolio";
import BreadcrumbSchema from "@/components/services/BreadcrumbSchema";
import InstagramVisitorOffer from "../_components/InstagramVisitorOffer";

const getCategoryLabels = (catIds: string[]) => {
  return catIds.map((id) => {
    const category = CATEGORIES.find((c) => c.id === id);
    return category ? category.label : id;
  });
};

const getRelatedProjects = (
  allProjects: PublicPortfolioProject[],
  currentId: string,
  categories: string[]
) => {
  const others = allProjects.filter((p) => p.id !== currentId);
  return others
    .map((p) => {
      const overlap = p.categories.filter((cat) => categories.includes(cat)).length;
      return { project: p, overlap };
    })
    .sort((a, b) => b.overlap - a.overlap)
    .map((item) => item.project)
    .slice(0, 3);
};

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const project = await getPublishedPortfolioBySlug(resolvedParams.slug);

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
  const absImage = project.image.startsWith("http")
    ? project.image
    : `${SITE_URL}${project.image}`;
  const categoryLabels = getCategoryLabels(project.categories);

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
  const resolvedParams = await params;
  const [project, allProjects] = await Promise.all([
    getPublishedPortfolioBySlug(resolvedParams.slug),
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
  const categoryLabels = getCategoryLabels(project.categories);
  const pageUrl = `${SITE_URL}/portfolio/${project.slug}`;
  const absImageUrl = project.image.startsWith("http")
    ? project.image
    : `${SITE_URL}${project.image}`;
  const absGalleryUrls = Array.from(
    new Set(
      [project.image, ...(project.gallery ?? [])].map((img) =>
        img.startsWith("http") ? img : `${SITE_URL}${img}`
      )
    )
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
            name: categoryLabels[0],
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
        {/* 1. HERO SECTION */}
        <section className="relative py-8 sm:py-10 lg:py-12 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] opacity-40 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-50/10 via-white/80 to-slate-50/50 pointer-events-none" />

          <div className="container mx-auto px-4 relative z-10">
            <InstagramVisitorOffer projectTitle={project.title} />

            {/* Хлебные крошки */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-slate-500 text-xs font-semibold mb-5"
            >
              <Link href="/" className="hover:text-slate-900 transition">
                {PORTFOLIO_DICT.breadcrumbs.home}
              </Link>
              <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 text-slate-400" />
              <Link href="/portfolio" className="hover:text-slate-900 transition">
                {PORTFOLIO_DICT.breadcrumbs.current}
              </Link>
              <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 text-slate-400" />
              <span
                aria-current="page"
                className="text-orange-600 font-extrabold truncate max-w-[240px]"
              >
                {project.title}
              </span>
            </nav>

            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Левая колонка */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <div className="flex flex-wrap gap-2 mb-4">
                  {categoryLabels.map((label, i) => (
                    <span
                      key={i}
                      className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-slate-600 text-xs font-black uppercase tracking-wider shadow-2xs"
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <h1 className="text-3xl sm:text-5xl xl:text-[52px] font-black text-slate-950 mb-5 leading-[1.08] tracking-tight">
                  {project.title}
                </h1>

                <div className="flex flex-wrap gap-y-3 gap-x-6 text-slate-600 text-sm font-bold mb-6 border-b border-slate-200/60 pb-5">
                  {project.location && (
                    <div className="flex items-center gap-2">
                      <MapPin aria-hidden="true" className="w-4 h-4 text-orange-600" />
                      <span className="text-slate-700">{project.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar aria-hidden="true" className="w-4 h-4 text-orange-600" />
                    <time dateTime={project.date} className="text-slate-700">
                      {project.year} {PORTFOLIO_DICT.caseDetails.yearSuffix}
                    </time>
                  </div>
                  {project.completionTime && (
                    <div className="flex items-center gap-2">
                      <Clock aria-hidden="true" className="w-4 h-4 text-orange-600" />
                      <span className="text-slate-700">{project.completionTime}</span>
                    </div>
                  )}
                  {project.showPrice && (project.priceLabel || priceNumber) && (
                    <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-orange-50 border border-orange-200/70 text-orange-700">
                      <Banknote aria-hidden="true" className="w-4 h-4 text-orange-600" />
                      <span className="font-black">
                        {project.priceLabel ||
                          `${Number(priceNumber).toLocaleString("ru-RU")} ₸`}
                      </span>
                    </div>
                  )}
                </div>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium mb-6">
                  {project.description}
                </p>

                {(project.videoUrl || project.instagramUrl) && (
                  <div className="flex flex-wrap items-center gap-3">
                    {project.videoUrl && (
                      <VideoModalWrapper videoUrl={project.videoUrl} />
                    )}
                    {project.instagramUrl && (
                      <a
                        href={project.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-3 pl-2 pr-6 py-2 bg-gradient-to-r from-pink-50 to-orange-50 hover:from-pink-100 hover:to-orange-100 border border-pink-200/80 text-slate-800 rounded-full shadow-xs transition-all"
                      >
                        <div className="w-10 h-10 bg-gradient-to-tr from-pink-600 to-orange-500 rounded-full flex items-center justify-center shadow-md shadow-pink-500/15 group-hover:scale-105 transition-transform">
                          <Instagram aria-hidden="true" className="w-4.5 h-4.5 text-white" />
                        </div>
                        <span className="font-extrabold text-sm tracking-wide">
                          {project.instagramCtaText ||
                            PORTFOLIO_DICT.caseDetails.instagramFallbackCta}
                        </span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Правая колонка: Фото */}
              <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-square rounded-4xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xl shadow-slate-200/40 group">
                <Image
                  src={project.image}
                  alt={project.seoAlt || project.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </section>

        {/* 2. MAIN CONTENT */}
        <section className="py-12 lg:py-20 bg-white border-t border-slate-200/80">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-8 space-y-12">
                {project.challenge && (
                  <div className="group">
                    <div className="flex items-center gap-4 mb-5">
                      <div
                        aria-hidden="true"
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-orange-500/10 transition-transform duration-300 group-hover:scale-105"
                      >
                        01
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">
                        {PORTFOLIO_DICT.caseDetails.challengeTitle}
                      </h2>
                    </div>
                    <p className="text-slate-600 text-base sm:text-lg leading-relaxed pl-5 sm:pl-6 border-l-3 border-orange-500/30 font-medium">
                      {project.challenge}
                    </p>
                  </div>
                )}

                {project.process && (
                  <div className="group">
                    <div className="flex items-center gap-4 mb-5">
                      <div
                        aria-hidden="true"
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-orange-500/10 transition-transform duration-300 group-hover:scale-105"
                      >
                        02
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">
                        {PORTFOLIO_DICT.caseDetails.processTitle}
                      </h2>
                    </div>
                    <p className="text-slate-600 text-base sm:text-lg leading-relaxed pl-5 sm:pl-6 border-l-3 border-orange-500/30 font-medium">
                      {project.process}
                    </p>
                  </div>
                )}

                {project.solution && (
                  <div className="group">
                    <div className="flex items-center gap-4 mb-5">
                      <div
                        aria-hidden="true"
                        className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-orange-500/10 transition-transform duration-300 group-hover:scale-105"
                      >
                        {project.process ? "03" : "02"}
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">
                        {PORTFOLIO_DICT.caseDetails.solutionTitle}
                      </h2>
                    </div>
                    <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs hover:border-orange-500/20 transition duration-300">
                      <p className="text-slate-700 text-base sm:text-lg leading-relaxed font-semibold">
                        {project.solution}
                      </p>
                    </div>
                  </div>
                )}

                {/* CTA блок расчёта */}
                <div className="pt-4">
                  <Link
                    href={
                      project.relatedServiceSlug
                        ? `/services/${project.relatedServiceSlug}`
                        : SITE_LINKS.calculator
                    }
                    className="group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 p-7 sm:p-8 rounded-3xl bg-slate-900 text-white hover:bg-slate-950 transition-colors duration-300 shadow-xl shadow-slate-900/10 cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-orange-600 rounded-2xl text-white shadow-lg shadow-orange-600/20 group-hover:scale-105 transition-transform duration-300 shrink-0">
                        <Calculator aria-hidden="true" className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-black text-xl group-hover:text-orange-400 transition-colors mb-1">
                          {PORTFOLIO_DICT.caseDetails.cta.title}
                        </h3>
                        <p className="text-slate-400 text-sm font-semibold">
                          {PORTFOLIO_DICT.caseDetails.cta.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white group-hover:bg-orange-600 group-hover:border-transparent transition-colors duration-300 shrink-0 self-end sm:self-center">
                      <ArrowRight aria-hidden="true" className="w-5 h-5" />
                    </div>
                  </Link>
                </div>
              </div>

              {/* Правая колонка: Характеристики (без backdrop-blur для FPS) */}
              <aside className="lg:col-span-4 lg:sticky lg:top-32 space-y-6">
                <div className="bg-white border border-slate-200 shadow-md shadow-slate-100/60 rounded-4xl p-7 sm:p-8">
                  <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
                    <Info aria-hidden="true" className="w-5 h-5 text-orange-600" />
                    {PORTFOLIO_DICT.caseDetails.specs.title}
                  </h2>

                  <dl className="space-y-5">
                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                        <Layers aria-hidden="true" className="w-5 h-5" />
                      </div>
                      <div>
                        <dt className="text-[10px] text-slate-500 uppercase font-black tracking-wider mb-0.5">
                          {PORTFOLIO_DICT.caseDetails.specs.face}
                        </dt>
                        <dd className="text-slate-800 text-sm font-extrabold leading-snug">
                          {project.techSpecs.face}
                        </dd>
                      </div>
                    </div>

                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                        <Hammer aria-hidden="true" className="w-5 h-5" />
                      </div>
                      <div>
                        <dt className="text-[10px] text-slate-500 uppercase font-black tracking-wider mb-0.5">
                          {PORTFOLIO_DICT.caseDetails.specs.body}
                        </dt>
                        <dd className="text-slate-800 text-sm font-extrabold leading-snug">
                          {project.techSpecs.body}
                        </dd>
                      </div>
                    </div>

                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                        <Zap aria-hidden="true" className="w-5 h-5" />
                      </div>
                      <div>
                        <dt className="text-[10px] text-slate-500 uppercase font-black tracking-wider mb-0.5">
                          {PORTFOLIO_DICT.caseDetails.specs.light}
                        </dt>
                        <dd className="text-slate-800 text-sm font-extrabold leading-snug">
                          {project.techSpecs.light}
                        </dd>
                      </div>
                    </div>

                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                        <ShieldCheck aria-hidden="true" className="w-5 h-5" />
                      </div>
                      <div>
                        <dt className="text-[10px] text-emerald-700 uppercase font-black tracking-wider mb-0.5">
                          {PORTFOLIO_DICT.caseDetails.specs.warranty}
                        </dt>
                        <dd className="text-emerald-700 text-sm font-black leading-snug">
                          {project.techSpecs.warranty ||
                            PORTFOLIO_DICT.caseDetails.specs.defaultWarranty}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="bg-white border border-slate-200/80 shadow-xs rounded-3xl p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-sm text-orange-600 font-extrabold shrink-0">
                    AD
                  </div>
                  <div className="text-left">
                    <p className="text-slate-900 font-black text-sm mb-0.5">
                      {PORTFOLIO_DICT.caseDetails.questions.title}
                    </p>
                    <WhatsAppButton
                      className="text-emerald-700 text-xs font-bold hover:underline cursor-pointer"
                      customText={`Здравствуйте! Смотрю кейс «${project.title}» в портфолио, хочу уточнить детали и стоимость.`}
                    >
                      {PORTFOLIO_DICT.caseDetails.questions.whatsapp}
                    </WhatsAppButton>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* 3. ГАЛЕРЕЯ */}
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

        {/* 4. СМОТРИТЕ ТАКЖЕ */}
        <section className="py-14 lg:py-20 bg-slate-50 border-t border-slate-200/80">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-end mb-10">
              <div className="text-left">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
                  {PORTFOLIO_DICT.caseDetails.related.title}
                </h2>
                <p className="text-slate-600 font-semibold">
                  {PORTFOLIO_DICT.caseDetails.related.subtitle}
                </p>
              </div>
              <Link
                href={SITE_LINKS.portfolio}
                className="hidden md:flex items-center gap-2 text-orange-600 font-black hover:text-orange-700 transition"
              >
                {PORTFOLIO_DICT.caseDetails.related.button}{" "}
                <ArrowRight aria-hidden="true" className="w-4 h-4" />
              </Link>
            </div>

            <ul className="grid md:grid-cols-3 gap-8">
              {relatedProjects.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/portfolio/${p.slug}`}
                    className="group relative flex flex-col gap-4 cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs group-hover:shadow-md group-hover:border-orange-500/20 transition-all duration-300">
                      <Image
                        src={p.image}
                        alt={p.seoAlt || p.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent opacity-85 group-hover:opacity-75 transition duration-500 pointer-events-none" />

                      <div className="absolute top-4 left-4 z-10 flex gap-2">
                        {getCategoryLabels(p.categories)
                          .slice(0, 1)
                          .map((cat, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-white/95 border border-slate-200/80 text-[10px] font-black uppercase tracking-wider text-slate-700 shadow-xs"
                            >
                              {cat}
                            </span>
                          ))}
                      </div>
                    </div>

                    <div className="px-2 text-left">
                      <h3 className="text-xl font-black text-slate-900 group-hover:text-orange-600 transition-colors leading-tight line-clamp-1 mb-1">
                        {p.title}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 font-bold">
                        <MapPin aria-hidden="true" className="w-3.5 h-3.5 text-orange-600" />
                        {p.location || SITE_CONTACTS.locality}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 text-center md:hidden">
              <Link
                href={SITE_LINKS.portfolio}
                className="inline-flex items-center gap-2 text-white font-black bg-gradient-to-r from-orange-600 to-red-600 px-6 py-3.5 rounded-xl shadow-md"
              >
                {PORTFOLIO_DICT.caseDetails.related.button}{" "}
                <ArrowRight aria-hidden="true" className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </article>

      <CallToAction
        source={`${PORTFOLIO_DICT.caseDetails.ctaSourcePrefix} ${project.title}`}
      />
    </main>
  );
}
