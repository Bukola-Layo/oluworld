import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { CtaLink } from "@/components/ui/CtaLink";
import { SanityImage } from "@/components/media/SanityImage";
import { getImageAspectRatio, getImageUrl } from "@/lib/sanity/image";
import type {
  SanityImage as SanityImageType,
  Service,
} from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type ServicesArcGalleryProps = {
  heading?: string | null;
  body?: string | null;
  services?: Service[] | null;
  images?: SanityImageType[] | null;
  className?: string;
};

type ServiceTile = {
  key: string;
  title: string;
  summary?: string | null;
  href: string;
  image: SanityImageType;
};

const BENTO_LAYOUT = [
  "md:col-span-2 md:row-span-2 md:row-start-1 md:col-start-1",
  "md:col-span-1 md:row-span-1 md:row-start-1 md:col-start-3",
  "md:col-span-1 md:row-span-1 md:row-start-2 md:col-start-3",
  "md:col-span-1 md:row-span-1 md:row-start-3 md:col-start-1",
  "md:col-span-1 md:row-span-1 md:row-start-3 md:col-start-2",
  "md:col-span-1 md:row-span-1 md:row-start-3 md:col-start-3",
];

function buildItems(
  services: Service[] | null | undefined,
  images: SanityImageType[] | null | undefined,
): ServiceTile[] {
  const visibleServices = (services ?? []).filter(
    (service) => service.visible !== false && service.title,
  );
  const fallbackImages = (images ?? []).filter((image) =>
    Boolean(getImageUrl(image)),
  );

  return visibleServices.flatMap((service, index) => {
    const image =
      (service.coverImage && getImageUrl(service.coverImage)
        ? service.coverImage
        : null) ??
      fallbackImages[index % Math.max(fallbackImages.length, 1)] ??
      null;

    if (!image) return [];

    return [
      {
        key: service._id ?? service.slug ?? String(index),
        title: service.title as string,
        summary: service.summary,
        href: service.slug ? `/services/${service.slug}` : "/services",
        image,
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
  const items = buildItems(services, images).slice(0, 6);

  if (items.length === 0) return null;

  return (
    <section
      id="services"
      aria-labelledby={heading ? "services-preview-heading" : undefined}
      aria-label={heading ? undefined : "Photography services"}
      className={cn("bg-paper text-fg py-20 sm:py-24", className)}
    >
      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <p className="text-gold text-[0.7rem] font-medium tracking-[0.3em] uppercase">
              Services
            </p>
            {heading ? (
              <h2
                id="services-preview-heading"
                className="font-display mt-4 max-w-3xl text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
              >
                {heading}
              </h2>
            ) : null}
            {body ? (
              <p className="text-stone mt-4 max-w-lg text-sm leading-relaxed whitespace-pre-line sm:text-base">
                {body}
              </p>
            ) : null}
          </div>
          <CtaLink href="/services" variant="gold">
            View all services
          </CtaLink>
        </div>

        <div className="mt-10 grid auto-rows-[280px] grid-cols-1 gap-4 sm:auto-rows-[300px] md:grid-flow-dense md:grid-cols-3 md:auto-rows-[300px] lg:auto-rows-[340px]">
          {items.map((item, index) => (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                "group relative min-h-0 overflow-hidden bg-ash/20",
                BENTO_LAYOUT[index] ?? "md:col-span-1 md:row-span-1",
              )}
            >
              <SanityImage
                image={item.image}
                alt={item.title}
                fill
                fit="cover"
                objectPosition={
                  getImageAspectRatio(item.image) < 1 ? "50% 28%" : "50% 50%"
                }
                sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
                className="transition duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20 group-focus-visible:bg-black/20"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0">
                <p className="font-display text-base leading-tight tracking-tight text-bone">
                  {item.title}
                </p>
                <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-bone/85 uppercase">
                  Explore
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
