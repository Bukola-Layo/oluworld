import { getImageUrl } from "@/lib/sanity/image";
import type {
  FaqItem,
  Project,
  Service,
  SiteSettings,
} from "@/lib/sanity/types";

export type JsonLdData = Record<string, unknown>;

type SiteInput = {
  siteUrl: string;
  siteSettings?: SiteSettings | null;
};

function absoluteUrl(siteUrl: string, path: string) {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function organizationJsonLd({
  siteUrl,
  siteSettings,
}: SiteInput): JsonLdData {
  const name = siteSettings?.siteName ?? "Oluworld Photography";
  const sameAs = [
    siteSettings?.instagramUrl,
    siteSettings?.facebookUrl,
    siteSettings?.youtubeUrl,
  ].filter((url): url is string => Boolean(url));
  const image = getImageUrl(siteSettings?.defaultSeo?.image);

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${siteUrl}/#organization`,
    name,
    url: siteUrl,
    description:
      siteSettings?.tagline ?? siteSettings?.footerNote ?? undefined,
    email: siteSettings?.contactEmail ?? undefined,
    telephone: siteSettings?.phone ?? undefined,
    image: image ?? undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    priceRange: "$$",
  };
}

export function websiteJsonLd({
  siteUrl,
  siteSettings,
}: SiteInput): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: siteSettings?.siteName ?? "Oluworld Photography",
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}

export function breadcrumbJsonLd({
  siteUrl,
  items,
}: {
  siteUrl: string;
  items: Array<{ name: string; path: string }>;
}): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(siteUrl, item.path),
    })),
  };
}

export function projectJsonLd({
  siteUrl,
  project,
  path,
}: {
  siteUrl: string;
  project: Project;
  path: string;
}): JsonLdData {
  const image = getImageUrl(project.coverImage);

  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "@id": `${absoluteUrl(siteUrl, path)}#gallery`,
    name: project.title ?? "Photography project",
    description: project.summary ?? undefined,
    url: absoluteUrl(siteUrl, path),
    image: image ?? undefined,
    datePublished: project.date ?? undefined,
    creator: { "@id": `${siteUrl}/#organization` },
    about: project.category?.title ?? undefined,
    locationCreated: project.location
      ? { "@type": "Place", name: project.location }
      : undefined,
  };
}

export function serviceJsonLd({
  siteUrl,
  service,
  path,
}: {
  siteUrl: string;
  service: Service;
  path: string;
}): JsonLdData {
  const image = getImageUrl(service.coverImage);

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(siteUrl, path)}#service`,
    name: service.title ?? "Photography service",
    description: service.summary ?? undefined,
    url: absoluteUrl(siteUrl, path),
    image: image ?? undefined,
    serviceType: service.title ?? undefined,
    provider: { "@id": `${siteUrl}/#organization` },
    areaServed: "Worldwide",
  };
}

export function faqJsonLd(faqs?: FaqItem[] | null): JsonLdData | null {
  const items = (faqs ?? []).filter((faq) => faq.question && faq.answer);

  if (items.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
