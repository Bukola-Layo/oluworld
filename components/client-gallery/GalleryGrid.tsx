"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { SanityImage } from "@/components/media/SanityImage";
import type { ClientGalleryImage } from "@/lib/sanity/types";
import { getImageAspectRatio } from "@/lib/sanity/image";
import { cn } from "@/lib/utils/cn";

const ClientLightbox = dynamic(
  () => import("./ClientLightbox").then((module) => module.ClientLightbox),
  { ssr: false },
);

export type GridImage = ClientGalleryImage & {
  _key: string;
  gridId: string;
  categoryName?: string | null;
};

type Props = {
  images: GridImage[];
  gallerySlug: string;
  galleryTitle: string;
  allowImageDownloads: boolean;
  favouriteIds: Set<string>;
  onToggleFavourite: (id: string) => void;
};

function altFor(image: GridImage, index: number, galleryTitle: string) {
  if (image.isDecorative) return "";
  if (typeof image.alt === "string" && image.alt.trim()) return image.alt;
  return `${galleryTitle} photograph ${index + 1}`;
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M12 21s-6.716-4.35-9.193-8.06C.97 10.257 1.2 7.11 3.343 4.957A5.33 5.33 0 0 1 7.13 3.4c1.86 0 3.487.86 4.87 2.255C13.384 4.26 15.01 3.4 16.87 3.4c1.42 0 2.78.56 3.787 1.557 2.143 2.153 2.373 5.3.536 7.983C18.716 16.65 12 21 12 21Z" />
    </svg>
  );
}

export function GalleryGrid({
  images,
  gallerySlug,
  galleryTitle,
  allowImageDownloads,
  favouriteIds,
  onToggleFavourite,
}: Props) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const safeIndex = activeIndex !== null && activeIndex < images.length ? activeIndex : null;

  const close = () => {
    const last = safeIndex;
    setActiveIndex(null);
    if (last === null) return;
    window.requestAnimationFrame(() => triggerRefs.current[last]?.focus());
  };

  return (
    <>
      <ul
        aria-label={galleryTitle}
        className="list-none columns-1 gap-4 p-0 sm:columns-2 lg:columns-3"
      >
        {images.map((image, index) => {
          const alt = altFor(image, index, galleryTitle);
          const ratio = getImageAspectRatio(image);
          const favourite = favouriteIds.has(image.gridId);

          return (
            <li key={image.gridId} className="mb-4 break-inside-avoid">
              <div className="group bg-ash/30 relative overflow-hidden">
                <button
                  ref={(node) => {
                    triggerRefs.current[index] = node;
                  }}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`View ${alt || `photograph ${index + 1}`}`}
                  className="block w-full text-left"
                >
                  <SanityImage
                    image={image}
                    alt={alt}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="transition-transform duration-500 group-hover:scale-[1.01] motion-reduce:transform-none motion-reduce:transition-none"
                  />
                  <span className="sr-only">Open image</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/8"
                  />
                </button>

                <div className="absolute right-3 bottom-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavourite(image.gridId)}
                    aria-label={favourite ? "Remove from favourites" : "Add to favourites"}
                    aria-pressed={favourite}
                    className={cn(
                      "inline-flex min-h-10 min-w-10 items-center justify-center rounded-full shadow-sm backdrop-blur-sm transition-all duration-200",
                      favourite
                        ? "bg-[#d86c2c] text-white"
                        : "bg-paper/92 text-fg hover:bg-paper opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100",
                    )}
                  >
                    <HeartIcon filled={favourite} />
                  </button>
                  {allowImageDownloads ? (
                    <a
                      href={`/api/client-gallery/${encodeURIComponent(gallerySlug)}/image/${encodeURIComponent(image._key)}`}
                      download
                      aria-label={`Download ${alt || `photograph ${index + 1}`}`}
                      className="bg-paper/92 text-fg hover:bg-paper inline-flex min-h-10 min-w-10 items-center justify-center rounded-full opacity-100 shadow-sm transition-all duration-200 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M12 3v12" />
                        <path d="m7 11 5 5 5-5" />
                        <path d="M5 19h14" />
                      </svg>
                    </a>
                  ) : null}
                </div>

                <span className="sr-only">{`Image ${index + 1}`}</span>
                <span aria-hidden="true" style={{ aspectRatio: ratio }} className="hidden" />
              </div>
            </li>
          );
        })}
      </ul>

      {safeIndex !== null && images[safeIndex] ? (
        <ClientLightbox
          images={images}
          index={safeIndex}
          gallerySlug={gallerySlug}
          galleryTitle={galleryTitle}
          allowImageDownloads={allowImageDownloads}
          favouriteIds={favouriteIds}
          onToggleFavourite={onToggleFavourite}
          onIndexChange={setActiveIndex}
          onClose={close}
        />
      ) : null}
    </>
  );
}
