"use client";

import { useCallback, useEffect, useRef, type TouchEvent } from "react";
import { SanityImage } from "@/components/media/SanityImage";
import { VideoPlayer } from "@/components/media/VideoPlayer";
import type { GalleryItem } from "@/lib/sanity/types";
import {
  getGalleryItemAlt,
  getGalleryItemAspectRatio,
} from "@/lib/utils/gallery";

type LightboxProps = {
  items: GalleryItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

export function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const item = items[index];
  const hasMultipleItems = items.length > 1;

  const goToPrevious = useCallback(() => {
    if (!hasMultipleItems) return;
    onIndexChange((index - 1 + items.length) % items.length);
  }, [hasMultipleItems, index, items.length, onIndexChange]);

  const goToNext = useCallback(() => {
    if (!hasMultipleItems) return;
    onIndexChange((index + 1) % items.length);
  }, [hasMultipleItems, index, items.length, onIndexChange]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current
      ?.querySelector<HTMLElement>("[data-lightbox-close]")
      ?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      const target = event.target;
      if (target instanceof HTMLElement && target.closest("video")) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrevious();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])',
        ),
      );

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrevious, onClose]);

  if (!item) return null;

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;

    const endX = event.changedTouches[0]?.clientX;
    const delta = endX === undefined ? 0 : endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(delta) < 50) return;
    if (delta > 0) {
      goToPrevious();
    } else {
      goToNext();
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Gallery lightbox"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="bg-ink text-bone fixed inset-0 z-50 flex flex-col overscroll-contain"
    >
      <p className="sr-only" aria-live="polite">
        {index + 1} of {items.length}
      </p>

      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
        <p aria-hidden="true" className="text-bone/70 text-sm">
          {index + 1} / {items.length}
        </p>
        <button
          type="button"
          data-lightbox-close
          onClick={onClose}
          aria-label="Close gallery"
          className="bg-bone/10 text-bone hover:bg-bone/20 flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        className="flex min-h-0 flex-1 items-center justify-center px-4 pt-20 pb-24 sm:px-16 sm:pt-20"
      >
        <figure className="mx-auto flex h-full max-h-full w-full max-w-6xl flex-col items-center justify-center gap-3">
          {item.mediaType === "video" && item.video?.asset?.url ? (
            <VideoPlayer
              video={item.video}
              poster={item.poster}
              caption={item.caption}
              sizes="100vw"
              controls
              preload="metadata"
              aspectRatio={getGalleryItemAspectRatio(item)}
              className="mx-auto my-auto max-h-[82dvh] w-full max-w-5xl"
              videoClassName="object-contain object-center"
            />
          ) : (
            <SanityImage
              image={item.image}
              alt={getGalleryItemAlt(item)}
              sizes="(min-width: 1024px) 80vw, 100vw"
              quality={90}
              className="mx-auto my-auto max-h-[82dvh] w-auto max-w-full object-contain object-center"
              objectPosition="50% 50%"
            />
          )}
          {item.caption ? (
            <figcaption className="text-bone/70 max-w-2xl text-center text-sm">
              {item.caption}
            </figcaption>
          ) : null}
        </figure>
      </div>

      {hasMultipleItems ? (
        <>
          <button
            type="button"
            onClick={goToPrevious}
            aria-label="Previous media"
            className="bg-bone/10 text-bone hover:bg-bone/20 absolute top-1/2 left-2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none sm:left-4"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next media"
            className="bg-bone/10 text-bone hover:bg-bone/20 absolute top-1/2 right-2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none sm:right-4"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      ) : null}
    </div>
  );
}
