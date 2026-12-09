import { getImageAspectRatio } from "@/lib/sanity/image";
import type { GalleryItem } from "@/lib/sanity/types";

export function isGalleryItemRenderable(item: GalleryItem) {
  if (item.mediaType === "video") {
    return Boolean(item.video?.asset?.url);
  }

  return true;
}

export function getGalleryItemKey(item: GalleryItem, index: number) {
  return (
    item._key ??
    item.image?.asset?._id ??
    item.video?.asset?._id ??
    `${item.mediaType ?? "image"}-${index}`
  );
}

export function getGalleryItemAlt(item: GalleryItem) {
  if (item.isDecorative) return "";
  if (item.mediaType === "video") {
    return item.poster?.alt ?? item.caption ?? "";
  }

  return item.imageAlt ?? item.image?.alt ?? "";
}

export function getGalleryItemLabel(item: GalleryItem) {
  return (
    item.caption ||
    getGalleryItemAlt(item) ||
    (item.mediaType === "video" ? "Video" : "Image")
  );
}

export function getGalleryItemAspectRatio(item: GalleryItem) {
  return getImageAspectRatio(
    item.mediaType === "video" ? item.poster : item.image,
  );
}
