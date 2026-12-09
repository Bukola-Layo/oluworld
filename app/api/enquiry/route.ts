import "server-only";

import { NextResponse } from "next/server";
import { parseEnquiry } from "@/lib/validation/enquiry";
import { sendEnquiryEmail } from "@/lib/email/send-enquiry";
import { checkRateLimit, getClientIp } from "@/lib/utils/rate-limit";
import { getSiteUrl } from "@/lib/utils/site";

export const runtime = "nodejs";

const MIN_SUBMIT_MS = 3000;
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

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

async function verifyBotToken(token: string | undefined, ip: string) {
  const secret = process.env.BOT_CHALLENGE_SECRET;
  if (!secret) return true; // not configured in this environment
  if (!token) return false;
  try {
    const body = new URLSearchParams();
    body.set("secret", secret);
    body.set("response", token);
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 415 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`enquiry:${ip}`);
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

  const parsed = parseEnquiry(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please check the form and try again.", fieldErrors: parsed.errors },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Honeypot: silently accept.
  if (data.website) {
    return NextResponse.json({ ok: true });
  }

  // Basic timing guard (best-effort).
  if (typeof data.formStartedAt === "number") {
    const age = Date.now() - data.formStartedAt;
    if (age >= 0 && age < MIN_SUBMIT_MS) {
      return NextResponse.json({ ok: true });
    }
    if (age < 0 || age > MAX_AGE_MS) {
      return NextResponse.json({ ok: false, error: "Please refresh and try again." }, { status: 400 });
    }
  }

  const botOk = await verifyBotToken(data.botToken, ip);
  if (!botOk) {
    return NextResponse.json({ ok: false, error: "Please try again." }, { status: 400 });
  }

  try {
    await sendEnquiryEmail({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      service: data.service,
      preferredDate: data.preferredDate,
      location: data.location,
      budget: data.budget,
      message: data.message,
    });
  } catch {
    const requestId = crypto.randomUUID();
    console.error("[enquiry] delivery failed", {
      requestId,
      message: "email delivery error",
    });
    return NextResponse.json(
      { ok: false, error: "We could not send your enquiry right now. Please try again or use a direct contact option." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
