"use client";

import { useCallback, useEffect, useRef, type TouchEvent } from "react";
import { SanityImage } from "@/components/media/SanityImage";
import type { GridImage } from "./GalleryGrid";
import { cn } from "@/lib/utils/cn";

type Props = {
  images: GridImage[];
  index: number;
  gallerySlug: string;
  galleryTitle: string;
  allowImageDownloads: boolean;
  favouriteIds: Set<string>;
  onToggleFavourite: (id: string) => void;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

function altFor(image: GridImage, index: number, galleryTitle: string) {
  if (image.isDecorative) return "";
  if (typeof image.alt === "string" && image.alt.trim()) return image.alt;
  return `${galleryTitle} photograph ${index + 1}`;
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className="h-5 w-5" aria-hidden="true">
      <path d="M12 21s-6.716-4.35-9.193-8.06C.97 10.257 1.2 7.11 3.343 4.957A5.33 5.33 0 0 1 7.13 3.4c1.86 0 3.487.86 4.87 2.255C13.384 4.26 15.01 3.4 16.87 3.4c1.42 0 2.78.56 3.787 1.557 2.143 2.153 2.373 5.3.536 7.983C18.716 16.65 12 21 12 21Z" />
    </svg>
  );
}

export function ClientLightbox({
  images,
  index,
  gallerySlug,
  galleryTitle,
  allowImageDownloads,
  favouriteIds,
  onToggleFavourite,
  onIndexChange,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const item = images[index];
  const hasMultiple = images.length > 1;

  const goPrev = useCallback(() => {
    if (!hasMultiple) return;
    onIndexChange((index - 1 + images.length) % images.length);
  }, [hasMultiple, index, images.length, onIndexChange]);

  const goNext = useCallback(() => {
    if (!hasMultiple) return;
    onIndexChange((index + 1) % images.length);
  }, [hasMultiple, index, images.length, onIndexChange]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>("[data-lightbox-close]")?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      if (event.key === "ArrowLeft") { event.preventDefault(); goPrev(); return; }
      if (event.key === "ArrowRight") { event.preventDefault(); goNext(); return; }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
      );
      if (focusable.length === 0) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, onClose]);

  if (!item) return null;
  const alt = altFor(item, index, galleryTitle);
  const favourite = favouriteIds.has(item.gridId);

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX;
    const delta = endX === undefined ? 0 : endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 50) return;
    if (delta > 0) goPrev(); else goNext();
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Gallery image viewer"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="bg-ink text-bone fixed inset-0 z-50 flex flex-col overscroll-contain"
    >
      <p className="sr-only" aria-live="polite">{index + 1} of {images.length}</p>

      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 p-4">
        <p aria-hidden="true" className="text-bone/70 text-sm">{index + 1} / {images.length}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavourite(item.gridId)}
            aria-label={favourite ? "Remove from favourites" : "Add to favourites"}
            aria-pressed={favourite}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none",
              favourite ? "bg-[#d86c2c] text-white" : "bg-bone/10 text-bone hover:bg-bone/20",
            )}
          >
            <HeartIcon filled={favourite} />
          </button>
          {allowImageDownloads ? (
            <a
              href={`/api/client-gallery/${encodeURIComponent(gallerySlug)}/image/${encodeURIComponent(item._key)}`}
              download
              aria-label={`Download ${alt || `photograph ${index + 1}`}`}
              className="bg-bone/10 text-bone hover:bg-bone/20 flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5" aria-hidden="true">
                <path d="M12 3v12" /><path d="m7 11 5 5 5-5" /><path d="M5 19h14" />
              </svg>
            </a>
          ) : null}
          <button
            type="button"
            data-lightbox-close
            onClick={onClose}
            aria-label="Close image viewer"
            className="bg-bone/10 text-bone hover:bg-bone/20 flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>

      <div
        onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
        className="flex min-h-0 flex-1 items-center justify-center px-4 pt-20 pb-24 sm:px-16 sm:pt-20"
      >
        <figure className="mx-auto flex h-full max-h-full w-full max-w-6xl flex-col items-center justify-center gap-3">
          <div className="relative h-[78dvh] w-full">
            <SanityImage image={item} alt={alt} fill fit="contain" sizes="(min-width: 1024px) 80vw, 100vw" quality={90} />
          </div>
          {alt ? <figcaption className="text-bone/55 max-w-2xl text-center text-sm">{alt}</figcaption> : null}
        </figure>
      </div>

      {hasMultiple ? (
        <>
          <button type="button" onClick={goPrev} aria-label="Previous image" className="bg-bone/10 text-bone hover:bg-bone/20 absolute top-1/2 left-2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none sm:left-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" onClick={goNext} aria-label="Next image" className="bg-bone/10 text-bone hover:bg-bone/20 absolute top-1/2 right-2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none sm:right-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </>
      ) : null}
    </div>
  );
}
