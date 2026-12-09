import { createClient } from "next-sanity";
import { SANITY_API_VERSION, SANITY_DATASET, SANITY_PROJECT_ID } from "./env";

export type SanityQueryParams = Record<string, unknown>;

export const sanityClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: SANITY_API_VERSION,
  useCdn: process.env.NODE_ENV === "production",
  perspective: "published",
});

export type SanityFetchOptions<T> = {
  query: string;
  params?: SanityQueryParams;
  tags?: string[];
  revalidate?: number;
  fallback?: T;
};

const MAX_ATTEMPTS = 4;
const BASE_DELAY_MS = 300;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isRetryableError(error: unknown): boolean {
  const err = error as {
    message?: string;
    name?: string;
    code?: string;
    cause?: { code?: string; message?: string };
  };

  const signature = [
    err?.name,
    err?.message,
    err?.code,
    err?.cause?.code,
    err?.cause?.message,
  ]
    .filter(Boolean)
    .join(" ");

  return /fetch failed|network|socket|timeout|ECONN|ETIMEDOUT|EPIPE|UND_ERR|other side closed/i.test(
    signature,
  );
}

export async function sanityFetch<T>({
  query,
  params = {},
  tags = [],
  revalidate = 3600,
  ...rest
}: SanityFetchOptions<T>): Promise<T> {
  const hasFallback = Object.prototype.hasOwnProperty.call(rest, "fallback");
  const fallback = rest.fallback as T;
  const effectiveRevalidate =
    process.env.NODE_ENV === "development" ? 0 : revalidate;

  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      return await sanityClient.fetch<T>(query, params, {
        next: { revalidate: effectiveRevalidate, tags },
      });
    } catch (error) {
      lastError = error;

      if (attempt >= MAX_ATTEMPTS || !isRetryableError(error)) {
        break;
      }

      await wait(BASE_DELAY_MS * 2 ** (attempt - 1));
    }
  }

  if (hasFallback) {
    console.error(
      `[sanity] Query failed after retries; using fallback. ${lastError instanceof Error ? lastError.message : lastError}`,
    );
    return fallback;
  }

  throw lastError;
}
