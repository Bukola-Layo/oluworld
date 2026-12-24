import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { GalleryView } from "@/components/client-gallery/GalleryView";
import {
  CLIENT_GALLERY_COOKIE,
  isGalleryExpired,
  readGallerySession,
  sessionMatchesGallery,
} from "@/lib/client-gallery/access";
import { getPublishedClientGalleryBySlug } from "@/lib/sanity/client-gallery";
import { sanityServerClient } from "@/lib/sanity/server-client";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const metadata = buildMetadata({
    title: "Private Gallery",
    description: "A private client gallery by Oluworld Photography.",
    path: `/client-gallery/${slug}`,
  });
  return {
    ...metadata,
    robots: { index: false, follow: false },
  };
}

type AccessRecord = {
  _id: string;
  slug?: string | null;
  accessCode?: string | null;
  expiryDate?: string | null;
  status?: string | null;
};

export default async function ClientGalleryPage({ params }: Props) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const session = readGallerySession(
    cookieStore.get(CLIENT_GALLERY_COOKIE)?.value,
  );

  if (!session || session.slug !== slug) {
    redirect("/client-gallery");
  }

  const gallery = await getPublishedClientGalleryBySlug(slug);
  if (!gallery || gallery.status !== "published") {
    notFound();
  }

  const access = await sanityServerClient.fetch<AccessRecord | null>(
    `*[_type == "clientGallery" && _id == $id][0]{ _id, "slug": slug.current, accessCode, expiryDate, status }`,
    { id: session.gid },
    { cache: "no-store" },
  );

  if (!access || access.status !== "published") {
    notFound();
  }

  if (!sessionMatchesGallery(session, access)) {
    redirect("/client-gallery");
  }

  if (isGalleryExpired(access.expiryDate)) {
    redirect("/client-gallery?expired=1");
  }

  const initialFavouriteIds = (gallery.clientFavourites ?? [])
    .map((item) => item.gridId)
    .filter((id): id is string => typeof id === "string");

  return <GalleryView gallery={gallery} initialFavouriteIds={initialFavouriteIds} />;
}
