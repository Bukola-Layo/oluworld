import "server-only";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

type Entry = { count: number; resetAt: number };

const store = globalThis as typeof globalThis & {
  __oluworldEnquiryRateLimit?: Map<string, Entry>;
};

const entries = store.__oluworldEnquiryRateLimit ?? new Map<string, Entry>();
store.__oluworldEnquiryRateLimit = entries;

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 100);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 100);
  return "unknown";
}

export function checkRateLimit(
  key: string,
  now = Date.now(),
  maxRequests = MAX_REQUESTS,
) {
  // Opportunistic cleanup.
  if (entries.size > 500) {
    for (const [k, value] of entries) {
      if (value.resetAt <= now) entries.delete(k);
    }
  }

  const current = entries.get(key);
  if (!current || current.resetAt <= now) {
    const resetAt = now + WINDOW_MS;
    entries.set(key, { count: 1, resetAt });
    return { ok: true as const, remaining: maxRequests - 1, retryAfter: 0 };
  }

  if (current.count >= maxRequests) {
    return {
      ok: false as const,
      remaining: 0,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  entries.set(key, current);
  return {
    ok: true as const,
    remaining: MAX_REQUESTS - current.count,
    retryAfter: 0,
  };
}
