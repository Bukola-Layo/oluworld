import "server-only";

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  CLIENT_GALLERY_COOKIE,
  isGalleryExpired,
  readGallerySession,
  sessionMatchesGallery,
} from "@/lib/client-gallery/access";
import { createZip } from "@/lib/client-gallery/zip";
import { sanityServerClient } from "@/lib/sanity/server-client";

type ImageRecord = {
  _key?: string;
  asset?: {
    url?: string | null;
    originalFilename?: string | null;
    extension?: string | null;
    mimeType?: string | null;
  } | null;
};

type AccessRecord = {
  _id: string;
  title?: string | null;
  slug?: string | null;
  accessCode?: string | null;
  expiryDate?: string | null;
  status?: string | null;
  allowImageDownloads?: boolean | null;
  allowZipDownloads?: boolean | null;
  images?: ImageRecord[] | null;
  galleryCategories?: Array<{
    _key?: string;
    name?: string | null;
    images?: ImageRecord[] | null;
  }> | null;
};

type RouteContext = { params: Promise<{ slug: string }> };

const MAX_ZIP_BYTES = 200 * 1024 * 1024;

function filenameFor(image: ImageRecord, index: number, category?: string | null) {
  const raw = image.asset?.originalFilename;
  const base = raw && raw.trim()
    ? raw.trim()
    : `photograph-${String(index + 1).padStart(3, "0")}.${image.asset?.extension || "jpg"}`;
  if (!category) return base;
  const safeCategory = category.replace(/[\u0000-\u001f\u007f"\\/:*?<>|]/g, "-").trim();
  if (!safeCategory) return base;
  return `${safeCategory} - ${base}`;
}

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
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
      title,
      "slug": slug.current,
      accessCode,
      expiryDate,
      status,
      allowImageDownloads,
      allowZipDownloads,
      images[]{ _key, asset->{ url, originalFilename, extension, mimeType } },
      galleryCategories[]{
        _key,
        name,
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
  if (!access.allowZipDownloads) {
    return NextResponse.json(
      { error: "Gallery downloads are not available." },
      { status: 403 },
    );
  }

  const categorized = (access.galleryCategories ?? []).flatMap((category) =>
    (category?.images ?? [])
      .filter((image) => image?.asset?.url)
      .map((image) => ({ image, categoryName: category?.name ?? null })),
  );
  const uncategorized = (access.images ?? [])
    .filter((image) => image?.asset?.url)
    .map((image) => ({ image, categoryName: null as string | null }));
  const images = [...categorized, ...uncategorized];
  if (images.length === 0) {
    return NextResponse.json(
      { error: "This gallery has no images." },
      {
        status: 404,
      },
    );
  }

  const files: Array<{ name: string; data: Buffer }> = [];
  let total = 0;

  for (const [index, entry] of images.entries()) {
    const url = entry.image.asset?.url;
    if (!url) continue;
    const response = await fetch(`${url}?dl=`, { cache: "no-store" });
    if (!response.ok) {
      return NextResponse.json(
        { error: "Could not prepare gallery download." },
        { status: 502 },
      );
    }
    const data = Buffer.from(await response.arrayBuffer());
    total += data.length;
    if (total > MAX_ZIP_BYTES) {
      return NextResponse.json(
        {
          error:
            "This gallery is too large to package. Please download images individually.",
        },
        { status: 413 },
      );
    }
    files.push({ name: filenameFor(entry.image, index, entry.categoryName), data });
  }

  if (files.length === 0) {
    return NextResponse.json(
      { error: "This gallery has no images." },
      {
        status: 404,
      },
    );
  }

  const zip = createZip(files);
  const slugPart = access.slug || slug;
  const filename =
    `${slugPart}-gallery.zip`
      .replace(/[\u0000-\u001f\u007f"\\/:*?<>|]/g, "-")
      .trim() || "client-gallery.zip";

  return new Response(new Uint8Array(zip), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(zip.length),
      "Cache-Control": "private, no-store",
    },
  });
}
