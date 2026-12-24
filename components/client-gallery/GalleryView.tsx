"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import type { ClientGallery, ClientGalleryCategory, ClientGalleryImage } from "@/lib/sanity/types";
import { GalleryGrid, type GridImage } from "./GalleryGrid";
import { cn } from "@/lib/utils/cn";

const PORTFOLIO_COVER_SRC = "/portfolio-cover.jpeg";

function formatEventDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function toGridImages(images: ClientGalleryImage[] | null | undefined, prefix: string, categoryName?: string | null) {
  return (images ?? []).flatMap((image) => {
    if (!image?._key || !image?.asset) return [];
    return [{
      ...image,
      _key: image._key,
      gridId: `${prefix}:${image._key}`,
      categoryName: categoryName ?? null,
    } satisfies GridImage];
  });
}

function categoryLabel(category: ClientGalleryCategory, index: number) {
  return category.name?.trim() || `Category ${index + 1}`;
}

export function GalleryView({
  gallery,
  initialFavouriteIds = [],
}: {
  gallery: ClientGallery;
  initialFavouriteIds?: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [syncError, setSyncError] = useState<string | null>(null);
  const slug = gallery.slug ?? "";
  const storageKey = `ow-gallery-favs:${gallery._id || slug}`;

  const categories = useMemo(
    () => (gallery.galleryCategories ?? []).map((category, index) => ({
      key: category._key || category.slug || `category-${index + 1}`,
      name: categoryLabel(category, index),
      slug: category.slug ?? null,
      images: toGridImages(category.images, category._key || category.slug || `category-${index + 1}`, categoryLabel(category, index)),
    })),
    [gallery.galleryCategories],
  );

  const legacyImages = useMemo(
    () => toGridImages(gallery.images, "gallery", null),
    [gallery.images],
  );

  const allImages = useMemo(
    () => [...categories.flatMap((category) => category.images), ...legacyImages],
    [categories, legacyImages],
  );

  const [favouriteIds, setFavouriteIds] = useState<Set<string>>(
    () => new Set(initialFavouriteIds),
  );
  const syncQueue = useRef<Promise<void>>(Promise.resolve());
  const migratedKey = useRef<string | null>(null);

  const favouritesEndpoint = `/api/client-gallery/${encodeURIComponent(slug)}/favourites`;

  useEffect(() => {
    if (typeof window === "undefined" || migratedKey.current === storageKey) return;
    migratedKey.current = storageKey;
    let cancelled = false;

    async function migrateLocalFavourites() {
      let legacy: string[] = [];
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          legacy = parsed.filter((v): v is string => typeof v === "string");
        }
      } catch {
        return;
      }

      const missing = legacy.filter((id) => !initialFavouriteIds.includes(id));
      if (missing.length === 0) {
        try {
          window.localStorage.removeItem(storageKey);
        } catch {
          /* ignore */
        }
        return;
      }

      try {
        const response = await fetch(favouritesEndpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "sync", gridIds: missing }),
        });
        if (!response.ok) return;
        const data = (await response.json().catch(() => null)) as {
          favourites?: unknown;
        } | null;
        if (!cancelled && Array.isArray(data?.favourites)) {
          setFavouriteIds(
            new Set(
              data.favourites.filter((id): id is string => typeof id === "string"),
            ),
          );
        }
        if (!cancelled) {
          try {
            window.localStorage.removeItem(storageKey);
          } catch {
            /* ignore */
          }
        }
      } catch {
        /* keep local storage so the migration can be retried */
      }
    }

    void migrateLocalFavourites();
    return () => {
      cancelled = true;
    };
  }, [favouritesEndpoint, initialFavouriteIds, storageKey]);

  const safeActiveTab =
    activeTab === "all" || activeTab === "favourites" || categories.some((category) => category.key === activeTab)
      ? activeTab
      : "all";

  const eventDate = formatEventDate(gallery.eventDate);
  const heroImage = gallery.coverImage ?? allImages[0] ?? null;
  const visibleImages = safeActiveTab === "all"
    ? allImages
    : safeActiveTab === "favourites"
      ? allImages.filter((image) => favouriteIds.has(image.gridId))
      : categories.find((category) => category.key === safeActiveTab)?.images ?? [];
  const activeCategory = categories.find((category) => category.key === safeActiveTab);
  const favouriteCount = allImages.filter((image) => favouriteIds.has(image.gridId)).length;

  const persistFavourite = useCallback(
    async (id: string, selected: boolean) => {
      try {
        const response = await fetch(favouritesEndpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "toggle", gridId: id, selected }),
        });
        if (!response.ok) throw new Error("Could not save favourite.");
        setSyncError(null);
      } catch {
        setFavouriteIds((current) => {
          const next = new Set(current);
          if (selected) next.delete(id);
          else next.add(id);
          return next;
        });
        setSyncError("Could not save your favourite. Please try again.");
      }
    },
    [favouritesEndpoint],
  );

  function toggleFavourite(id: string) {
    const selected = !favouriteIds.has(id);
    setFavouriteIds((current) => {
      const next = new Set(current);
      if (selected) next.add(id);
      else next.delete(id);
      return next;
    });
    syncQueue.current = syncQueue.current.then(() => persistFavourite(id, selected));
  }

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch("/api/client-gallery/logout", { method: "POST" });
    } finally {
      router.push("/client-gallery");
      router.refresh();
    }
  }

  return (
    <div className="bg-paper text-fg">
      <section
        aria-label={`${gallery.title || "Client"} gallery hero`}
        className="relative isolate -mt-24 flex min-h-[100svh] flex-col justify-end overflow-hidden"
      >
        <div className="absolute inset-0 -z-10 bg-ink">
          {heroImage ? (
            <SanityImage
              image={heroImage}
              alt=""
              sizes="100vw"
              fill
              fit="cover"
              priority
              className="object-cover"
            />
          ) : (
            <Image
              src={PORTFOLIO_COVER_SRC}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/25"
        />

        <Container className="relative pb-12 pt-44 sm:pb-16 sm:pt-56 lg:pt-64">
          <p className="text-bone/70 text-[0.7rem] font-medium tracking-[0.3em] uppercase">
            Private gallery
          </p>
          <div className="mt-5 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="font-display text-5xl leading-[0.95] font-semibold tracking-tight text-balance text-bone sm:text-7xl lg:text-8xl">
                {gallery.title || "Your gallery"}
              </h1>
              <p className="text-bone/75 mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
                {gallery.clientName ? `Prepared for ${gallery.clientName}.` : "Your photographs are ready to view."}
                {eventDate ? ` ${eventDate}.` : ""}
              </p>
              {gallery.introduction ? (
                <p className="text-bone/65 mt-4 max-w-2xl text-base leading-relaxed">
                  {gallery.introduction}
                </p>
              ) : null}
              <p className="text-bone/55 mt-6 text-sm">
                {allImages.length} {allImages.length === 1 ? "photograph" : "photographs"}
                {categories.length > 0 ? ` across ${categories.length} ${categories.length === 1 ? "category" : "categories"}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {gallery.allowZipDownloads && allImages.length > 0 ? (
                <a
                  href={`/api/client-gallery/${encodeURIComponent(slug)}/download-all`}
                  className="bg-bone text-ink hover:bg-gold inline-flex min-h-11 items-center justify-center rounded-full px-6 py-3 text-xs font-medium tracking-[0.16em] uppercase transition-colors"
                >
                  Download all images
                </a>
              ) : null}
              <button
                type="button"
                onClick={handleLogout}
                disabled={busy}
                className="border-bone/50 text-bone hover:border-bone hover:bg-bone/10 inline-flex min-h-11 items-center justify-center rounded-full border px-6 py-3 text-xs font-medium tracking-[0.16em] uppercase transition-colors disabled:opacity-60"
              >
                {busy ? "Closing..." : "Close gallery"}
              </button>
            </div>
          </div>
        </Container>
      </section>

      <section className="mx-auto max-w-350 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {allImages.length > 0 || categories.length > 0 ? (
          <>
            <div className="border-ash/50 -mx-4 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0">
              <div role="tablist" aria-label="Gallery categories" className="flex min-w-max gap-2 sm:gap-3">
                <button
                  type="button"
                  role="tab"
                  aria-selected={safeActiveTab === "all"}
                  onClick={() => setActiveTab("all")}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium whitespace-nowrap transition-colors",
                    safeActiveTab === "all"
                      ? "border-[#d86c2c] text-fg"
                      : "border-transparent text-stone hover:text-fg",
                  )}
                >
                  <span>All Photos</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px]", safeActiveTab === "all" ? "bg-[#d86c2c]/12 text-[#c85f23]" : "bg-ash/30 text-stone")}>
                    {allImages.length}
                  </span>
                </button>
                {categories.map((category) => (
                  <button
                    key={category.key}
                    type="button"
                    role="tab"
                    aria-selected={safeActiveTab === category.key}
                    onClick={() => setActiveTab(category.key)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium whitespace-nowrap transition-colors",
                      safeActiveTab === category.key
                        ? "border-[#d86c2c] text-fg"
                        : "border-transparent text-stone hover:text-fg",
                    )}
                  >
                    <span>{category.name}</span>
                    <span className={cn("rounded-full px-2 py-0.5 text-[11px]", safeActiveTab === category.key ? "bg-[#d86c2c]/12 text-[#c85f23]" : "bg-ash/30 text-stone")}>
                      {category.images.length}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  role="tab"
                  aria-selected={safeActiveTab === "favourites"}
                  onClick={() => setActiveTab("favourites")}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium whitespace-nowrap transition-colors",
                    safeActiveTab === "favourites"
                      ? "border-[#d86c2c] text-fg"
                      : "border-transparent text-stone hover:text-fg",
                  )}
                >
                  <span>Favourites</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px]", safeActiveTab === "favourites" ? "bg-[#d86c2c]/12 text-[#c85f23]" : "bg-ash/30 text-stone")}>
                    {favouriteCount}
                  </span>
                </button>
              </div>
            </div>

            {syncError ? (
              <p role="status" className="text-[#c85f23] mt-3 text-sm">
                {syncError}
              </p>
            ) : null}

            <div className="mt-8">
              {visibleImages.length > 0 ? (
                <GalleryGrid
                  images={visibleImages}
                  gallerySlug={slug}
                  galleryTitle={gallery.title || "Client gallery"}
                  allowImageDownloads={Boolean(gallery.allowImageDownloads)}
                  favouriteIds={favouriteIds}
                  onToggleFavourite={toggleFavourite}
                />
              ) : (
                <div className="border-ash/60 bg-card/40 border px-6 py-16 text-center">
                  <p className="font-display text-2xl tracking-tight">
                    {safeActiveTab === "favourites"
                      ? "No favourites yet."
                      : activeCategory
                        ? `No photographs in ${activeCategory.name} yet.`
                        : "No photographs in this category yet."}
                  </p>
                  <p className="text-stone mx-auto mt-3 max-w-md text-sm leading-relaxed">
                    {safeActiveTab === "favourites"
                      ? "Tap the heart on any photograph to save it here for quick access."
                      : "Photographs will appear here once they are added to this category."}
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="border-ash/60 bg-card/40 border px-6 py-16 text-center">
            <p className="font-display text-2xl tracking-tight">This gallery is being prepared.</p>
            <p className="text-stone mx-auto mt-3 max-w-md text-sm leading-relaxed">
              Photographs will appear here once they are ready. Please check back soon or contact Oluworld Photography.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
