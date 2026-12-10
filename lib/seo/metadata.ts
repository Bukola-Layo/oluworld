import type { Metadata } from "next";
import { getImageUrl } from "@/lib/sanity/image";
import type { SanityImage, Seo, SiteSettings } from "@/lib/sanity/types";

type BuildMetadataOptions = {
  title?: string | null;
  description?: string | null;
  image?: SanityImage | null;
  seo?: Seo | null;
  siteSettings?: SiteSettings | null;
  path?: string;
  noIndex?: boolean;
  robots?: Metadata["robots"];
};

export function buildMetadata({
  title,
  description,
  image,
  seo,
  siteSettings,
  path,
  noIndex = false,
  robots,
}: BuildMetadataOptions): Metadata {
  const siteName = siteSettings?.siteName ?? "Oluworld Photography";
  const pageTitle = seo?.title ?? title ?? siteName;
  const pageDescription =
    seo?.description ?? description ?? siteSettings?.tagline ?? undefined;
  const sharingImage = seo?.image ?? image ?? null;
  const sharingImageUrl = getImageUrl(sharingImage);
  const sharingImageAlt = sharingImage?.alt ?? "";
  const openGraphTitle =
    seo?.title ?? (title ? `${title} | ${siteName}` : siteName);

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: path ? { canonical: path } : undefined,
    robots:
      robots ?? (noIndex ? { index: false, follow: false } : undefined),
    openGraph: {
      title: openGraphTitle,
      description: pageDescription,
      siteName,
      type: "website",
      url: path,
      images: sharingImageUrl
        ? [{ url: sharingImageUrl, alt: sharingImageAlt }]
        : undefined,
    },
    twitter: {
      card: sharingImageUrl ? "summary_large_image" : "summary",
      title: openGraphTitle,
      description: pageDescription,
      images: sharingImageUrl ? [sharingImageUrl] : undefined,
    },
  };
}
