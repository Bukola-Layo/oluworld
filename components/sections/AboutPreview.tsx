import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import { CtaLink } from "@/components/ui/CtaLink";
import type { SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type AboutPreviewProps = {
  heading?: string | null;
  body?: string | null;
  image?: SanityImageType | null;
  className?: string;
};

export function AboutPreview({
  heading,
  body,
  image,
  className,
}: AboutPreviewProps) {
  if (!heading && !body && !image) return null;

  const hasImage = Boolean(image?.asset?._id || image?.asset?.url);

  return (
    <section
      aria-labelledby={heading ? "about-preview-heading" : undefined}
      aria-label={heading ? undefined : "About the studio"}
      className={cn("border-ash/60 border-t py-24 sm:py-32", className)}
    >
      <Container className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
        {hasImage ? (
          <div className="bg-ash/30 relative aspect-[4/5] overflow-hidden lg:col-span-5">
            <SanityImage
              image={image}
              alt={image?.alt ?? heading ?? ""}
              sizes="(min-width: 1024px) 40vw, 92vw"
              fill
              fit="cover"
            />
          </div>
        ) : null}
        <div
          className={cn(
            hasImage ? "lg:col-span-6 lg:col-start-7" : "lg:col-span-8",
          )}
        >
          {heading ? (
            <h2
              id="about-preview-heading"
              className="font-display max-w-2xl text-4xl leading-tight tracking-tight text-balance sm:text-5xl"
            >
              {heading}
            </h2>
          ) : null}
          {body ? (
            <p className="text-stone mt-6 max-w-xl text-base leading-relaxed whitespace-pre-line">
              {body}
            </p>
          ) : null}
          <CtaLink href="/about" variant="secondary" className="mt-8">
            More about the studio
          </CtaLink>
        </div>
      </Container>
    </section>
  );
}
