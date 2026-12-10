import "server-only";

import { createClient } from "next-sanity";
import { SANITY_API_VERSION, SANITY_DATASET, SANITY_PROJECT_ID } from "./env";

const readToken = process.env.SANITY_API_READ_TOKEN;

export const sanityServerClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: SANITY_API_VERSION,
  useCdn: false,
  perspective: "published",
  token: readToken,
});

export function hasSanityReadToken() {
  return Boolean(readToken);
}
