"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { SanityImage } from "@/components/media/SanityImage";
import type { GalleryItem } from "@/lib/sanity/types";
import {
  getGalleryItemAlt,
  getGalleryItemAspectRatio,
  getGalleryItemKey,
  getGalleryItemLabel,
  isGalleryItemRenderable,
} from "@/lib/utils/gallery";
import { cn } from "@/lib/utils/cn";

const Lightbox = dynamic(
  () => import("./Lightbox").then((module) => module.Lightbox),
  { ssr: false },
);

type GalleryProps = {
  items?: GalleryItem[] | null;
  className?: string;
  columnCount?: 2 | 3;
  ariaLabel?: string;
};

export function Gallery({
  items,
  className,
  columnCount = 3,
  ariaLabel = "Project gallery",
}: GalleryProps) {
  const mediaItems = (items ?? []).filter(isGalleryItemRenderable);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (mediaItems.length === 0) return null;

  const handleClose = () => {
    const lastIndex = activeIndex;
    setActiveIndex(null);

    if (lastIndex === null) return;
    window.requestAnimationFrame(() => triggerRefs.current[lastIndex]?.focus());
  };

  return (
    <>
      <ul
        aria-label={ariaLabel}
        className={cn(
          "list-none columns-1 gap-4 p-0 sm:columns-2",
          columnCount === 3 && "lg:columns-3",
          className,
        )}
      >
        {mediaItems.map((item, index) => {
          const isVideo = item.mediaType === "video";
          const previewImage = isVideo ? item.poster : item.image;
          const label = getGalleryItemLabel(item);

          return (
            <li
              key={getGalleryItemKey(item, index)}
              className="mb-4 break-inside-avoid"
            >
              <button
                ref={(node) => {
                  triggerRefs.current[index] = node;
                }}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`${isVideo ? "Play" : "View"} ${label}`}
                className="group block w-full text-left"
              >
                <span className="bg-ash/40 relative block overflow-hidden">
                  {previewImage ? (
                    <SanityImage
                      image={previewImage}
                      alt={getGalleryItemAlt(item)}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="transition-opacity duration-300 group-hover:opacity-90 motion-reduce:transition-none"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="bg-ash/50 block"
                      style={{ aspectRatio: getGalleryItemAspectRatio(item) }}
                    />
                  )}
                  {isVideo ? (
                    <span
                      aria-hidden="true"
                      className="bg-ink/20 absolute inset-0 flex items-center justify-center"
                    >
                      <span className="bg-bone/90 text-ink flex h-12 w-12 items-center justify-center rounded-full">
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="ml-1 h-5 w-5"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </span>
                  ) : null}
                </span>
                {item.caption ? (
                  <span className="text-stone mt-2 block text-sm">
                    {item.caption}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      {activeIndex !== null ? (
        <Lightbox
          items={mediaItems}
          index={activeIndex}
          onIndexChange={setActiveIndex}
          onClose={handleClose}
        />
      ) : null}
    </>
  );
}
