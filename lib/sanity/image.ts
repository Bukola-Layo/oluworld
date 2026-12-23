import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { SANITY_DATASET, SANITY_PROJECT_ID } from "./env";
import type { SanityImage } from "./types";

const imageUrlBuilder = createImageUrlBuilder({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
});

const DEFAULT_ASPECT_RATIO = 3 / 2;
const DEFAULT_OBJECT_POSITION = "50% 50%";

const FOCAL_POINT_POSITIONS: Record<string, string> = {
  "top-left": "15% 15%",
  "top-center": "50% 15%",
  "top-right": "85% 15%",
  "center-left": "15% 45%",
  center: "50% 45%",
  "center-right": "85% 45%",
  "bottom-left": "15% 80%",
  "bottom-center": "50% 80%",
  "bottom-right": "85% 80%",
  "face-upper": "50% 25%",
  "face-center": "50% 30%",
};

export function urlForImage(source: SanityImageSource) {
  return imageUrlBuilder.image(source).auto("format").fit("max");
}

export function getImageUrl(image?: SanityImage | null) {
  if (!image?.asset) return null;
  if (image.asset._id) {
    return urlForImage({
      asset: image.asset,
      crop: image.crop ?? undefined,
      hotspot: image.hotspot ?? undefined,
    }).url();
  }
  return image.asset.url ?? null;
}

export function getImageAspectRatio(image?: SanityImage | null) {
  const width = image?.asset?.metadata?.dimensions?.width;
  const height = image?.asset?.metadata?.dimensions?.height;

  if (!width || !height) return DEFAULT_ASPECT_RATIO;
  return width / height;
}

function hasMeaningfulCropOrHotspot(image?: SanityImage | null) {
  const crop = image?.crop;
  const hotspot = image?.hotspot;
  const hasCrop =
    crop != null &&
    ((crop.top ?? 0) > 0 ||
      (crop.bottom ?? 0) > 0 ||
      (crop.left ?? 0) > 0 ||
      (crop.right ?? 0) > 0);
  const hasHotspot =
    hotspot != null &&
    (Math.abs((hotspot.x ?? 0.5) - 0.5) > 0.001 ||
      Math.abs((hotspot.y ?? 0.5) - 0.5) > 0.001);
  return hasCrop || hasHotspot;
}

function parseFocalPoint(value?: string | null) {
  const normalized = value?.trim().toLowerCase();
  if (!normalized) return null;
  const preset = FOCAL_POINT_POSITIONS[normalized];
  if (preset) return preset;

  const pair = normalized.match(
    /^(\d{1,3}(?:\.\d+)?)%\s+(\d{1,3}(?:\.\d+)?)%$/,
  );
  if (pair) {
    const x = Math.min(100, Math.max(0, Number(pair[1])));
    const y = Math.min(100, Math.max(0, Number(pair[2])));
    return `${x}% ${y}%`;
  }

  return null;
}

export function getImageObjectPosition(
  image?: SanityImage | null,
  fallback = DEFAULT_OBJECT_POSITION,
) {
  if (hasMeaningfulCropOrHotspot(image)) {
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

  const explicit = parseFocalPoint(image?.focalPoint);
  if (explicit) return explicit;

  return fallback;
}
