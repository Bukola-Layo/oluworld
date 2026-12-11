import { Container } from "@/components/layout/Container";
import { CtaLink } from "@/components/ui/CtaLink";
import { SanityImage } from "@/components/media/SanityImage";
import { getImageUrl } from "@/lib/sanity/image";
import type { SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type ClientGalleryPromoProps = {
  eyebrow?: string;
  heading?: string | null;
  body?: string | null;
  images?: SanityImageType[] | null;
  className?: string;
};

export function ClientGalleryPromo({
  eyebrow = "For our clients",
  heading = "Your story, seen and preserved with intention",
  body = "Open the link we send you and your photos are right there. Enter your gallery code to view, favourite, and relive your moments.",
  images,
  className,
}: ClientGalleryPromoProps) {
  const picks = (images ?? [])
    .filter((image) => Boolean(getImageUrl(image)))
    .slice(0, 3);

  return (
    <section
      aria-labelledby="client-gallery-promo-heading"
      className={cn("bg-ink text-bone py-16 sm:py-20", className)}
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          <div className="max-w-xl">
            <p className="text-bone/65 text-[11px] font-medium tracking-[0.22em] uppercase">
              {eyebrow}
            </p>
            <h2
              id="client-gallery-promo-heading"
              className="font-display mt-4 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl"
            >
              {heading}
            </h2>
            {body ? (
              <p className="text-bone/75 mt-5 max-w-lg text-sm leading-relaxed sm:text-base">
                {body}
              </p>
            ) : null}
            <div className="mt-8">
              <CtaLink href="/client-gallery" variant="light" className="gap-2">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Client galleries
              </CtaLink>
            </div>
          </div>

          {picks.length > 0 ? (
            <div className="grid w-full grid-cols-3 gap-3 sm:gap-4 lg:max-w-[34rem] lg:justify-self-end">
              {picks.map((image, index) => (
                <div
                  key={image.asset?._id ?? image.asset?.url ?? index}
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-ash/10"
                >
                  <SanityImage
                    image={image}
                    alt={image.alt ?? ""}
                    fill
                    sizes="(max-width: 1024px) 33vw, 180px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
