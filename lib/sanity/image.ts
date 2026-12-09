import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { SANITY_DATASET, SANITY_PROJECT_ID } from "./env";
import type { SanityImage } from "./types";

const imageUrlBuilder = createImageUrlBuilder({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
});

const DEFAULT_ASPECT_RATIO = 3 / 2;

export function urlForImage(source: SanityImageSource) {
  return imageUrlBuilder.image(source).auto("format").fit("max");
}

export function getImageUrl(image?: SanityImage | null) {
  if (!image?.asset) return null;
  if (image.asset._id) return urlForImage(image).url();
  return image.asset.url ?? null;
}

export function getImageAspectRatio(image?: SanityImage | null) {
  const width = image?.asset?.metadata?.dimensions?.width;
  const height = image?.asset?.metadata?.dimensions?.height;

  if (!width || !height) return DEFAULT_ASPECT_RATIO;
  return width / height;
}

export function getImageObjectPosition(image?: SanityImage | null) {
  const crop = image?.crop;
  const hotspot = image?.hotspot;
  const left = crop?.left ?? 0;
  const right = crop?.right ?? 0;
  const top = crop?.top ?? 0;
  const bottom = crop?.bottom ?? 0;
  const x = left + (hotspot?.x ?? 0.5) * (1 - left - right);
  const y = top + (hotspot?.y ?? 0.5) * (1 - top - bottom);

  return `${Math.min(100, Math.max(0, x * 100))}% ${Math.min(100, Math.max(0, y * 100))}%`;
}
