"use client";

import { useSyncExternalStore } from "react";
import { Container } from "@/components/layout/Container";
import { CtaLink } from "@/components/ui/CtaLink";
import { ArcGallery, type ArcItem } from "@/components/ui/arc-gallery";
import { getImageUrl } from "@/lib/sanity/image";
import type {
  SanityImage as SanityImageType,
  Service,
} from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

function subscribe(onChange: () => void) {
  const root = document.documentElement;
  const obs = new MutationObserver(onChange);
  obs.observe(root, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}
function getServerSnapshot() {
  return true;
}

type ServicesArcGalleryProps = {
  heading?: string | null;
  body?: string | null;
  services?: Service[] | null;
  images?: SanityImageType[] | null;
  className?: string;
};

function buildItems(
  services: Service[] | null | undefined,
  images: SanityImageType[] | null | undefined,
): ArcItem[] {
  const visibleServices = (services ?? []).filter(
    (service) => service.visible !== false && service.title,
  );
  const fallbackImages = (images ?? []).filter(
    (image) => image.asset?._id || image.asset?.url,
  );

  return visibleServices.flatMap((service, index) => {
    const image =
      getImageUrl(service.coverImage) ??
      getImageUrl(
        fallbackImages[index % Math.max(fallbackImages.length, 1)] ?? null,
      );

    if (!image) return [];

    return [
      {
        image,
        title: service.title as string,
        caption: service.summary ?? undefined,
        href: "/services",
      },
    ];
  });
}

export function ServicesArcGallery({
  heading,
  body,
  services,
  images,
  className,
}: ServicesArcGalleryProps) {
  const items = buildItems(services, images);
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (items.length === 0) return null;

  return (
    <section
      id="services"
      aria-labelledby={heading ? "services-preview-heading" : undefined}
      aria-label={heading ? undefined : "Photography services"}
      className={cn(
        "transition-colors duration-200",
        isDark ? "bg-ink text-bone" : "bg-paper text-fg",
        className,
      )}
    >
      <Container className="pt-20 pb-9 sm:pt-24">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <p className="text-gold flex items-center gap-3 text-[0.7rem] font-medium tracking-[0.3em] uppercase">
              <span aria-hidden="true" className="bg-gold/60 h-px w-8" />
              Services
            </p>
            {heading ? (
              <h2
                id="services-preview-heading"
                className="font-display mt-4 max-w-xl text-3xl leading-tight tracking-tight text-balance sm:text-4xl lg:text-5xl"
              >
                {heading}
              </h2>
            ) : null}
            {body ? (
              <p
                className={cn(
                  "mt-4 max-w-md text-sm leading-relaxed whitespace-pre-line",
                  isDark ? "text-bone/75" : "text-stone",
                )}
              >
                {body}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <CtaLink href="/services" variant={isDark ? "light-outline" : "secondary"}>
              View all services
            </CtaLink>
            <span
              className={cn(
                "text-[0.7rem] font-medium tracking-[0.3em] uppercase",
                isDark ? "text-bone/50" : "text-stone",
              )}
            >
              Scroll or drag
            </span>
          </div>
        </div>
      </Container>
      <ArcGallery
        items={items}
        ratio={0.8}
        accent="#d4af37"
        ink={isDark ? "rgba(246,245,243,0.7)" : "rgba(28,27,25,0.72)"}
        titleWeight={500}
        captionWeight={400}
        cursor={
          <span
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full text-xs font-semibold tracking-wide shadow-[0_16px_36px_-12px_rgba(0,0,0,0.35)]",
              isDark ? "bg-bone text-ink" : "bg-ink text-bone",
            )}
          >
            View
          </span>
        }
      />
    </section>
  );
}
