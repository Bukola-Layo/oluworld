import "server-only";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CLIENT_GALLERY_COOKIE,
  isGalleryExpired,
  readGallerySession,
  sessionMatchesGallery,
} from "@/lib/client-gallery/access";
import { isAllowedGalleryOrigin } from "@/lib/client-gallery/origin";
import { sanityServerClient } from "@/lib/sanity/server-client";
import { sanityWriteClient } from "@/lib/sanity/write-client";
import { checkRateLimit, getClientIp } from "@/lib/utils/rate-limit";

type KnownImage = {
  imageKey: string;
  categoryKey?: string | null;
  categoryName?: string | null;
  assetRef: string;
};

type StoredFavourite = {
  _key: string;
  gridId: string;
  imageKey: string;
  categoryKey?: string | null;
  categoryName?: string | null;
  selectedAt: string;
  image: {
    _type: "image";
    asset: { _type: "reference"; _ref: string };
  };
};

type AccessRecord = {
  _id: string;
  _rev: string;
  "slug"?: string | null;
  accessCode?: string | null;
  expiryDate?: string | null;
  status?: string | null;
  images?: Array<{ _key?: string; asset?: { _ref?: string | null } | null }> | null;
  galleryCategories?: Array<{
    _key?: string;
    "slug"?: string | null;
    name?: string | null;
    images?: Array<{ _key?: string; asset?: { _ref?: string | null } | null }> | null;
  }> | null;
  clientFavourites?: Array<Partial<StoredFavourite>> | null;
};

type FavouritesRequest =
  | { action: "toggle"; gridId: string; selected: boolean }
  | { action: "sync"; gridIds: string[] };

type RouteContext = { params: Promise<{ slug: string }> };

const FAVOURITES_QUERY = `*[_type == "clientGallery" && _id == $id && status == "published"][0]{
  _id,
  _rev,
  "slug": slug.current,
  accessCode,
  expiryDate,
  status,
  images[]{ _key, asset },
  galleryCategories[]{
    _key,
    "slug": slug.current,
    name,
    images[]{ _key, asset }
  },
  clientFavourites[]{
    _key,
    gridId,
    imageKey,
    categoryKey,
    categoryName,
    selectedAt,
    image{ asset }
  }
}`;

function parseRequest(body: unknown): FavouritesRequest | null {
  if (!body || typeof body !== "object") return null;
  const raw = body as Record<string, unknown>;
  if (raw.action === "toggle") {
    if (
      typeof raw.gridId !== "string" ||
      raw.gridId.length === 0 ||
      raw.gridId.length > 200 ||
      typeof raw.selected !== "boolean"
    ) {
      return null;
    }
    return { action: "toggle", gridId: raw.gridId, selected: raw.selected };
  }
  if (raw.action === "sync" && Array.isArray(raw.gridIds)) {
    const gridIds = raw.gridIds.filter(
      (id): id is string => typeof id === "string" && id.length > 0 && id.length <= 200,
    );
    return { action: "sync", gridIds: gridIds.slice(0, 500) };
  }
  return null;
}

function knownImages(access: AccessRecord) {
  const map = new Map<string, KnownImage>();
  (access.galleryCategories ?? []).forEach((category, index) => {
    const prefix = category?._key || category?.slug || `category-${index + 1}`;
    const categoryName = category?.name?.trim() || `Category ${index + 1}`;
    for (const image of category?.images ?? []) {
      const key = image?._key;
      const ref = image?.asset?._ref;
      if (!key || !ref) continue;
      map.set(`${prefix}:${key}`, {
        imageKey: key,
        categoryKey: prefix,
        categoryName,
        assetRef: ref,
      });
    }
  });
  for (const image of access.images ?? []) {
    const key = image?._key;
    const ref = image?.asset?._ref;
    if (!key || !ref) continue;
    map.set(`gallery:${key}`, {
      imageKey: key,
      categoryKey: "gallery",
      categoryName: null,
      assetRef: ref,
    });
  }
  return map;
}

function makeKey() {
  return randomBytes(8).toString("hex");
}

function createFavourite(gridId: string, image: KnownImage): StoredFavourite {
  return {
    _key: makeKey(),
    gridId,
    imageKey: image.imageKey,
    categoryKey: image.categoryKey ?? null,
    categoryName: image.categoryName ?? null,
    selectedAt: new Date().toISOString(),
    image: {
      _type: "image",
      asset: { _type: "reference", _ref: image.assetRef },
    },
  };
}

function sameFavourites(a: StoredFavourite[], b: StoredFavourite[]) {
  if (a.length !== b.length) return false;
  return a.every((item, index) => item.gridId === b[index]?.gridId);
}

export async function POST(request: Request, context: RouteContext) {
  if (!isAllowedGalleryOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 403 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 415 });
  }

  const { slug } = await context.params;
  const cookieStore = await cookies();
  const session = readGallerySession(
    cookieStore.get(CLIENT_GALLERY_COOKIE)?.value,
  );
  if (!session || session.slug !== slug) {
    return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
  }

  const limit = checkRateLimit(
    `client-gallery-favs:${getClientIp(request)}:${session.gid}`,
    Date.now(),
    300,
  );
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const payload = parseRequest(body);
  if (!payload) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  if (!sanityWriteClient) {
    return NextResponse.json(
      { ok: false, error: "Favourites are temporarily unavailable." },
      { status: 503 },
    );
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    let access: AccessRecord | null;
    try {
      access = await sanityServerClient.fetch<AccessRecord | null>(
        FAVOURITES_QUERY,
        { id: session.gid },
        { cache: "no-store" },
      );
    } catch {
      return NextResponse.json(
        { ok: false, error: "Could not load the gallery right now." },
        { status: 503 },
      );
    }

    if (!access || !sessionMatchesGallery(session, access)) {
      return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
    }
    if (isGalleryExpired(access.expiryDate)) {
      return NextResponse.json(
        { ok: false, error: "This gallery has expired." },
        { status: 410 },
      );
    }

    const known = knownImages(access);
    const existing = (access.clientFavourites ?? []).filter(
      (entry): entry is StoredFavourite =>
        typeof entry?.gridId === "string" &&
        known.has(entry.gridId) &&
        typeof entry.image?.asset?._ref === "string" &&
        typeof entry.selectedAt === "string" &&
        typeof entry._key === "string",
    );
    const nextMap = new Map(existing.map((item) => [item.gridId, item]));

    if (payload.action === "toggle") {
      if (payload.selected) {
        const image = known.get(payload.gridId);
        if (!image) {
          return NextResponse.json(
            { ok: false, error: "Image not found in this gallery." },
            { status: 404 },
          );
        }
        if (!nextMap.has(payload.gridId)) {
          nextMap.set(payload.gridId, createFavourite(payload.gridId, image));
        }
      } else {
        nextMap.delete(payload.gridId);
      }
    } else {
      for (const gridId of payload.gridIds) {
        const image = known.get(gridId);
        if (image && !nextMap.has(gridId)) {
          nextMap.set(gridId, createFavourite(gridId, image));
        }
      }
    }

    const next = Array.from(nextMap.values());
    if (sameFavourites(existing, next)) {
      return NextResponse.json({
        ok: true,
        favourites: next.map((item) => item.gridId),
      });
    }

    try {
      await sanityWriteClient
        .patch(access._id)
        .ifRevisionId(access._rev)
        .set({ clientFavourites: next })
        .commit();
      return NextResponse.json({
        ok: true,
        favourites: next.map((item) => item.gridId),
      });
    } catch (error) {
      const statusCode =
        (error as { statusCode?: number; status?: number } | null)?.statusCode ??
        (error as { status?: number } | null)?.status;
      if (statusCode === 409 && attempt < 2) continue;
      return NextResponse.json(
        { ok: false, error: "Could not save your favourite. Please try again." },
        { status: 502 },
      );
    }
  }

  return NextResponse.json(
    { ok: false, error: "Could not save your favourite. Please try again." },
    { status: 409 },
  );
}
