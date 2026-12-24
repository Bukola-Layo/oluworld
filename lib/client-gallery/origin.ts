import "server-only";

import { getSiteUrl } from "@/lib/utils/site";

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

export function isAllowedGalleryOrigin(request: Request) {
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
