export type StudioImage = {
  _key?: string;
  _type?: string;
  asset?: {
    _type?: string;
    _ref?: string;
    _id?: string;
    url?: string;
    originalFilename?: string | null;
    extension?: string | null;
  } | null;
  alt?: string | null;
  isDecorative?: boolean | null;
  caption?: string | null;
  crop?: Record<string, number> | null;
  hotspot?: Record<string, number> | null;
};

export type StudioCategory = {
  _key: string;
  _type?: string;
  name?: string | null;
  slug?: { _type?: string; current?: string } | null;
  coverImage?: StudioImage | null;
  description?: string | null;
  images?: StudioImage[] | null;
};

export function makeKey(): string {
  return `${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export function slugifyValue(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "")
    .slice(0, 96);
}

export function uniqueCategorySlug(
  name: string,
  categories: StudioCategory[],
  excludeKey?: string,
): string {
  const base = slugifyValue(name) || "category";
  let candidate = base;
  let suffix = 2;
  while (
    categories.some(
      (category) =>
        category._key !== excludeKey && category.slug?.current === candidate,
    )
  ) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function createCategory(
  name: string,
  categories: StudioCategory[],
): StudioCategory {
  const trimmed = name.trim();
  return {
    _type: "galleryCategory",
    _key: makeKey(),
    name: trimmed,
    slug: {
      _type: "slug",
      current: uniqueCategorySlug(trimmed, categories),
    },
    images: [],
  };
}

export function imageHasAsset(image?: StudioImage | null): boolean {
  return Boolean(image?.asset?._ref || image?.asset?._id || image?.asset?.url);
}

export function serialIdFromFilename(
  filename?: string | null,
  assetId?: string | null,
): string {
  const raw = (filename ?? "").trim();
  if (!raw) return assetId ?? "";
  const base = raw.replace(/\.[^.]+$/, "");
  const cleaned = base
    .replace(/\s*\(\d+\)$/, "")
    .replace(/[-_][0-9a-f]{8}$/i, "")
    .trim();
  const match = cleaned.match(/^[A-Za-z]+[-_]?\d+(?:[-_]\d+)?/);
  if (match) return match[0];
  return assetId ?? "";
}
