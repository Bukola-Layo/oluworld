"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { SanityImage } from "@/components/media/SanityImage";
import type { ClientGalleryImage } from "@/lib/sanity/types";
import { getImageAspectRatio } from "@/lib/sanity/image";

const ClientLightbox = dynamic(
  () => import("./ClientLightbox").then((module) => module.ClientLightbox),
  { ssr: false },
);

type GridImage = ClientGalleryImage & { _key: string };

type Props = {
  images: GridImage[];
  gallerySlug: string;
  galleryTitle: string;
  allowImageDownloads: boolean;
};

function altFor(image: GridImage, index: number, galleryTitle: string) {
  if (image.isDecorative) return "";
  if (typeof image.alt === "string" && image.alt.trim()) return image.alt;
  return `${galleryTitle} photograph ${index + 1}`;
}

export function GalleryGrid({
  images,
  gallerySlug,
  galleryTitle,
  allowImageDownloads,
}: Props) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const close = () => {
    const last = activeIndex;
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

          return (
            <li key={image._key} className="mb-4 break-inside-avoid">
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

                {allowImageDownloads ? (
                  <a
                    href={`/api/client-gallery/${encodeURIComponent(gallerySlug)}/image/${encodeURIComponent(image._key)}`}
                    download
                    aria-label={`Download ${alt || `photograph ${index + 1}`}`}
                    className="bg-paper/92 text-fg hover:bg-paper absolute right-3 bottom-3 inline-flex min-h-10 min-w-10 items-center justify-center rounded-full opacity-100 shadow-sm transition-all duration-200 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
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

                <span className="sr-only">{`Image ${index + 1}`}</span>
                <span
                  aria-hidden="true"
                  style={{ aspectRatio: ratio }}
                  className="hidden"
                />
              </div>
            </li>
          );
        })}
      </ul>

      {activeIndex !== null ? (
        <ClientLightbox
          images={images}
          index={activeIndex}
          gallerySlug={gallerySlug}
          galleryTitle={galleryTitle}
          allowImageDownloads={allowImageDownloads}
          onIndexChange={setActiveIndex}
          onClose={close}
        />
      ) : null}
    </>
  );
}
