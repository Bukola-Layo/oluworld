import "server-only";

import type { ClientGallery, ClientGalleryAccessRecord } from "./types";
import { sanityServerClient } from "./server-client";
import { queries } from "./queries";

export async function getClientGalleryByCode(
  code: string,
): Promise<ClientGalleryAccessRecord | null> {
  return sanityServerClient.fetch<ClientGalleryAccessRecord | null>(
    queries.clientGalleryByCodeQuery,
    { code },
    { cache: "no-store" },
  );
}

export async function getPublishedClientGalleryBySlug(
  slug: string,
): Promise<ClientGallery | null> {
  return sanityServerClient.fetch<ClientGallery | null>(
    queries.clientGalleryBySlugQuery,
    { slug },
    { cache: "no-store" },
  );
}
