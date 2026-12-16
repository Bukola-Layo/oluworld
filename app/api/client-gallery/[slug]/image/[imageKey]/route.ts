import "server-only";

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  CLIENT_GALLERY_COOKIE,
  isGalleryExpired,
  readGallerySession,
  sessionMatchesGallery,
} from "@/lib/client-gallery/access";
import { sanityServerClient } from "@/lib/sanity/server-client";

type AccessRecord = {
  _id: string;
  slug?: string | null;
  accessCode?: string | null;
  expiryDate?: string | null;
  status?: string | null;
  allowImageDownloads?: boolean | null;
  images?: Array<{
    _key?: string;
    asset?: {
      url?: string | null;
      originalFilename?: string | null;
      extension?: string | null;
      mimeType?: string | null;
    } | null;
  }> | null;
  galleryCategories?: Array<{
    _key?: string;
    images?: Array<{
      _key?: string;
      asset?: {
        url?: string | null;
        originalFilename?: string | null;
        extension?: string | null;
        mimeType?: string | null;
      } | null;
    }> | null;
  }> | null;
};

type RouteContext = { params: Promise<{ slug: string; imageKey: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug, imageKey } = await context.params;
  const cookieStore = await cookies();
  const session = readGallerySession(
    cookieStore.get(CLIENT_GALLERY_COOKIE)?.value,
  );
  if (!session || session.slug !== slug) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const access = await sanityServerClient.fetch<AccessRecord | null>(
    `*[_type == "clientGallery" && _id == $id && status == "published"][0]{
      _id,
      "slug": slug.current,
      accessCode,
      expiryDate,
      status,
      allowImageDownloads,
      images[]{ _key, asset->{ url, originalFilename, extension, mimeType } },
      galleryCategories[]{
        _key,
        images[]{ _key, asset->{ url, originalFilename, extension, mimeType } }
      }
    }`,
    { id: session.gid },
    { cache: "no-store" },
  );

  if (!access || !sessionMatchesGallery(session, access)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (isGalleryExpired(access.expiryDate)) {
    return NextResponse.json(
      { error: "This gallery has expired." },
      { status: 410 },
    );
  }
  if (!access.allowImageDownloads) {
    return NextResponse.json(
      { error: "Downloads are not available for this gallery." },
      { status: 403 },
    );
  }

  const allImages = [
    ...(access.images ?? []),
    ...(access.galleryCategories ?? []).flatMap((category) => category?.images ?? []),
  ];
  const image = allImages.find((item) => item?._key === imageKey);
  const url = image?.asset?.url;
  if (!url) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const upstream = await fetch(`${url}?dl=`, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) {
    return NextResponse.json(
      { error: "Could not download image." },
      { status: 502 },
    );
  }

  const rawFilename =
    image?.asset?.originalFilename ||
    `photo-${imageKey}.${image?.asset?.extension || "jpg"}`;
  const filename =
    rawFilename.replace(/[\u0000-\u001f\u007f"\\/:*?<>|]/g, "-").trim() ||
    `photo-${imageKey}.jpg`;
  const headers = new Headers();
  headers.set(
    "Content-Type",
    upstream.headers.get("content-type") ||
      image?.asset?.mimeType ||
      "application/octet-stream",
  );
  headers.set("Content-Disposition", `attachment; filename="${filename}"`);
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);
  headers.set("Cache-Control", "private, no-store");

  return new Response(upstream.body, { status: 200, headers });
}
