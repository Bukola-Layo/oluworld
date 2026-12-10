import "server-only";

import { NextResponse } from "next/server";
import { clearGallerySession } from "@/lib/client-gallery/access";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  const cleared = clearGallerySession();
  response.cookies.set(cleared.name, cleared.value, cleared.options);
  return response;
}
