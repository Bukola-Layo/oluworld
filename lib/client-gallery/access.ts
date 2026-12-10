import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export const CLIENT_GALLERY_COOKIE = "ow_client_gallery";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

type SessionPayload = {
  gid: string;
  slug: string;
  cv: string;
  exp: number;
};

function getSecret() {
  const secret = process.env.CLIENT_GALLERY_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("CLIENT_GALLERY_SECRET is not configured.");
  }
  return "dev-only-client-gallery-secret-change-me";
}

function sign(value: string) {
  return createHmac("sha256", getSecret()).update(value).digest("base64url");
}

function encode(payload: SessionPayload) {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  return `${body}.${sign(body)}`;
}

function decode(token: string): SessionPayload | null {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;
    if (
      typeof parsed.gid !== "string" ||
      typeof parsed.slug !== "string" ||
      typeof parsed.cv !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export function codeVersion(accessCode: string) {
  return createHmac("sha256", getSecret())
    .update(`code:${accessCode}`)
    .digest("base64url")
    .slice(0, 16);
}

export function isGalleryExpired(expiryDate?: string | null, now = Date.now()) {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate).getTime();
  return Number.isFinite(expiry) && expiry <= now;
}

export function createGallerySession(input: {
  galleryId: string;
  slug: string;
  accessCode: string;
  expiryDate?: string | null;
}) {
  const now = Math.floor(Date.now() / 1000);
  const galleryExpiry = input.expiryDate
    ? Math.floor(new Date(input.expiryDate).getTime() / 1000)
    : null;
  const exp =
    galleryExpiry && Number.isFinite(galleryExpiry)
      ? Math.min(now + SESSION_TTL_SECONDS, galleryExpiry)
      : now + SESSION_TTL_SECONDS;

  const value = encode({
    gid: input.galleryId,
    slug: input.slug,
    cv: codeVersion(input.accessCode),
    exp,
  });

  return {
    name: CLIENT_GALLERY_COOKIE,
    value,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: Math.max(0, exp - now),
    },
  };
}

export function readGallerySession(token: string | undefined | null) {
  if (!token) return null;
  const payload = decode(token);
  if (!payload) return null;
  if (payload.exp <= Math.floor(Date.now() / 1000)) return null;
  return payload;
}

export function sessionMatchesGallery(
  session: SessionPayload | null,
  gallery: { _id: string; slug?: string | null; accessCode?: string | null },
) {
  if (!session) return false;
  if (session.gid !== gallery._id) return false;
  if (session.slug !== (gallery.slug ?? "")) return false;
  if (!gallery.accessCode) return false;
  return session.cv === codeVersion(gallery.accessCode);
}

export function clearGallerySession() {
  return {
    name: CLIENT_GALLERY_COOKIE,
    value: "",
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    },
  };
}
