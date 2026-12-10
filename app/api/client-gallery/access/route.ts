import "server-only";

import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/utils/rate-limit";
import { getSiteUrl } from "@/lib/utils/site";
import {
  normalizeAccessCode,
  isValidAccessCode,
} from "@/lib/validation/client-gallery-code";
import { getClientGalleryByCode } from "@/lib/sanity/client-gallery";
import {
  createGallerySession,
  isGalleryExpired,
} from "@/lib/client-gallery/access";

function getOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) return origin;
  const referer = request.headers.get("referer");
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

function isAllowedOrigin(request: Request) {
  const origin = getOrigin(request);
  if (!origin) return process.env.NODE_ENV !== "production";
  const allowed = new Set([getSiteUrl()]);
  const host = request.headers.get("host");
  if (host) {
    allowed.add(`https://${host}`);
    allowed.add(`http://${host}`);
  }
  return allowed.has(origin);
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 403 },
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 415 },
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`client-gallery:${ip}`);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }

  const rawCode =
    body && typeof body === "object"
      ? (body as { code?: unknown }).code
      : undefined;
  const code = normalizeAccessCode(rawCode);

  if (!isValidAccessCode(code)) {
    return NextResponse.json(
      {
        ok: false,
        code: "invalid",
        error:
          "We couldn't find a gallery with that code. Please check and try again.",
      },
      { status: 404 },
    );
  }

  let gallery: Awaited<ReturnType<typeof getClientGalleryByCode>>;
  try {
    gallery = await getClientGalleryByCode(code);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "unavailable",
        error:
          "This gallery could not be opened right now. Please try again shortly.",
      },
      { status: 503 },
    );
  }

  if (
    !gallery ||
    gallery.status !== "published" ||
    !gallery.slug ||
    !gallery.accessCode
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: "invalid",
        error:
          "We couldn't find a gallery with that code. Please check and try again.",
      },
      { status: 404 },
    );
  }

  if (isGalleryExpired(gallery.expiryDate)) {
    return NextResponse.json(
      {
        ok: false,
        code: "expired",
        error: "This gallery has expired. Please contact us for assistance.",
      },
      { status: 410 },
    );
  }

  const session = createGallerySession({
    galleryId: gallery._id,
    slug: gallery.slug,
    accessCode: gallery.accessCode,
    expiryDate: gallery.expiryDate,
  });

  const response = NextResponse.json({
    ok: true,
    redirectTo: `/client-gallery/${gallery.slug}`,
  });
  response.cookies.set(session.name, session.value, session.options);
  return response;
}
