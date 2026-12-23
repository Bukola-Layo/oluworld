import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { SANITY_TAGS } from "@/lib/sanity/queries/tags";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SIGNATURE_TOLERANCE_MS = 5 * 60 * 1000;

const TYPE_TAGS: Record<string, string> = {
  siteSettings: SANITY_TAGS.siteSettings,
  homePage: SANITY_TAGS.homePage,
  aboutPage: SANITY_TAGS.aboutPage,
  pricePackagePage: SANITY_TAGS.pricePackagePage,
  project: SANITY_TAGS.project,
  category: SANITY_TAGS.category,
  service: SANITY_TAGS.service,
  testimonial: SANITY_TAGS.testimonial,
  client: SANITY_TAGS.client,
  clientGallery: SANITY_TAGS.clientGallery,
  article: SANITY_TAGS.article,
};

const ALL_TAGS = new Set<string>(Object.values(SANITY_TAGS));

function parseSignature(header: string | null) {
  if (!header) return null;

  const parts = header.split(",").reduce<Record<string, string>>((acc, part) => {
    const index = part.indexOf("=");
    if (index === -1) return acc;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key && value) acc[key] = value;
    return acc;
  }, {});

  if (!parts.t || !parts.v1) return null;
  return { timestamp: parts.t, signature: parts.v1 };
}

function verifySignature({
  body,
  header,
  secret,
}: {
  body: string;
  header: string | null;
  secret: string;
}) {
  const parsed = parseSignature(header);
  if (!parsed) return false;

  const timestamp = Number(parsed.timestamp);
  if (!Number.isFinite(timestamp)) return false;

  const age = Math.abs(Date.now() - timestamp * 1000);
  if (age > SIGNATURE_TOLERANCE_MS) return false;

  if (!/^[a-f0-9]+$/i.test(parsed.signature)) return false;

  const expected = createHmac("sha256", secret)
    .update(`${parsed.timestamp}.${body}`)
    .digest();
  const received = Buffer.from(parsed.signature, "hex");

  if (expected.length !== received.length) return false;
  return timingSafeEqual(expected, received);
}

export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "Revalidation is not configured." },
      { status: 503 },
    );
  }

  const body = await request.text();
  const signatureHeader =
    request.headers.get("sanity-webhook-signature") ??
    request.headers.get("x-sanity-signature");

  if (!verifySignature({ body, header: signatureHeader, secret })) {
    return NextResponse.json(
      { ok: false, error: "Invalid signature." },
      { status: 401 },
    );
  }

  let payload: { _type?: string; tags?: unknown } | null = null;
  try {
    payload = JSON.parse(body) as { _type?: string; tags?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const tags = new Set<string>([SANITY_TAGS.all]);

  if (payload?._type && TYPE_TAGS[payload._type]) {
    tags.add(TYPE_TAGS[payload._type]);
  }

  if (Array.isArray(payload?.tags)) {
    for (const tag of payload.tags) {
      if (typeof tag === "string" && ALL_TAGS.has(tag)) tags.add(tag);
    }
  }

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  return NextResponse.json({
    ok: true,
    revalidated: true,
    tags: [...tags],
    now: Date.now(),
  });
}
