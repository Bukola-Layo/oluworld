import "server-only";

import { createClient } from "next-sanity";
import { SANITY_API_VERSION, SANITY_DATASET, SANITY_PROJECT_ID } from "./env";

const writeToken = process.env.SANITY_API_TOKEN;

export const sanityWriteClient = writeToken
  ? createClient({
      projectId: SANITY_PROJECT_ID,
      dataset: SANITY_DATASET,
      apiVersion: SANITY_API_VERSION,
      useCdn: false,
      token: writeToken,
    })
  : null;

export function hasSanityWriteToken() {
  return sanityWriteClient !== null;
}
