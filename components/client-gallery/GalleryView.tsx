"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ClientGallery, ClientGalleryImage } from "@/lib/sanity/types";
import { GalleryGrid } from "./GalleryGrid";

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

export function GalleryView({ gallery }: { gallery: ClientGallery }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const images = (gallery.images ?? []).filter(
    (image): image is ClientGalleryImage & { _key: string } =>
      Boolean(image?._key && image?.asset),
  );
  const eventDate = formatEventDate(gallery.eventDate);
  const slug = gallery.slug ?? "";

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
    <main className="bg-paper text-fg min-h-screen">
      <section className="border-ash/50 border-b">
        <div className="mx-auto max-w-350 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="text-stone text-[0.72rem] font-medium tracking-[0.24em] uppercase">
            Private gallery
          </p>
          <div className="mt-5 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                {gallery.title || "Your gallery"}
              </h1>
              <p className="text-stone mt-5 text-base leading-relaxed sm:text-lg">
                {gallery.clientName
                  ? `Prepared for ${gallery.clientName}.`
                  : "Your photographs are ready to view."}
                {eventDate ? ` ${eventDate}.` : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {gallery.allowZipDownloads && images.length > 0 ? (
                <a
                  href={`/api/client-gallery/${encodeURIComponent(slug)}/download-all`}
                  className="bg-fg text-paper hover:bg-fg/88 inline-flex min-h-11 items-center justify-center rounded-full px-5 py-3 text-sm font-medium tracking-[0.04em] transition-colors"
                >
                  Download all images
                </a>
              ) : null}
              <button
                type="button"
                onClick={handleLogout}
                disabled={busy}
                className="border-ash text-fg hover:border-fg inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-3 text-sm font-medium tracking-[0.04em] transition-colors disabled:opacity-60"
              >
                {busy ? "Closing..." : "Close gallery"}
              </button>
            </div>
          </div>

          <p className="text-stone mt-8 text-sm">
            {images.length} {images.length === 1 ? "photograph" : "photographs"}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-350 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {images.length > 0 ? (
          <GalleryGrid
            images={images}
            gallerySlug={slug}
            galleryTitle={gallery.title || "Client gallery"}
            allowImageDownloads={Boolean(gallery.allowImageDownloads)}
          />
        ) : (
          <div className="border-ash/60 bg-card/40 border px-6 py-16 text-center">
            <p className="font-display text-2xl tracking-tight">
              This gallery is being prepared.
            </p>
            <p className="text-stone mx-auto mt-3 max-w-md text-sm leading-relaxed">
              Photographs will appear here once they are ready. Please check
              back soon or contact Oluworld Photography.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
