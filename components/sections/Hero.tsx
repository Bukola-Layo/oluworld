import { Container } from "@/components/layout/Container";
import { HeroMedia } from "@/components/media/HeroMedia";
import { CtaLink } from "@/components/ui/CtaLink";
import type { Hero, SanityImage } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";
import { HeroSlideshow } from "./HeroSlideshow";

type HeroSectionProps = {
  hero?: Hero | null;
  corridorImages?: SanityImage[] | null;
  className?: string;
};

export function HeroSection({
  hero,
  corridorImages,
  className,
}: HeroSectionProps) {
  if (!hero) return null;

  const hasVideo =
    hero.mediaType === "video" && Boolean(hero.video?.asset?.url);

  const streamSlides = (hero.streamImages ?? []).filter(
    (image) => image.asset?._id || image.asset?.url,
  );
  const legacySlides = [hero.desktopImage, hero.mobileImage].filter(
    (image): image is NonNullable<typeof image> =>
      Boolean(image?.asset?._id || image?.asset?.url),
  );
  const fallbackSlides = (corridorImages ?? []).filter(
    (image) => image.asset?._id || image.asset?.url,
  );
  const sourceSlides =
    streamSlides.length > 0
      ? streamSlides
      : legacySlides.length > 0
        ? legacySlides
        : fallbackSlides;
  const imageSlides = sourceSlides.slice(0, 4);

  const visibleCtas = (hero.ctas ?? [])
    .filter((cta) => cta.visible !== false && cta.label && cta.href)
    .map((cta) =>
      /book\s+(a\s+)?session/i.test(cta.label ?? "")
        ? { ...cta, href: "/book-a-session" }
        : cta,
    );

  return (
    <section
      aria-labelledby="home-hero-heading"
      className={cn(
        "bg-ink text-bone relative -mt-24 min-h-[82svh] overflow-hidden sm:min-h-[100svh]",
        className,
      )}
    >
      <div className="absolute inset-0">
        {hasVideo ? (
          <HeroMedia hero={hero} sizes="100vw" priority />
        ) : (
          <HeroSlideshow images={imageSlides} />
        )}
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/25 to-ink/20"
      />
      <div className="relative z-10 flex min-h-[82svh] items-end sm:min-h-[100svh]">
        <Container className="w-full pb-8 pt-40 sm:pb-14 sm:pt-56 lg:pt-64">
          <div className="max-w-3xl">
            <p className="text-bone/80 mb-4 text-[11px] font-medium tracking-[0.22em] uppercase">
              Oluworld Photography
            </p>
            <h1
              id="home-hero-heading"
              className="text-bone font-display max-w-4xl text-[2.75rem] leading-[0.95] tracking-tight text-balance sm:text-5xl lg:text-7xl"
            >
              {hero.headline}
            </h1>
            {hero.supportingText ? (
              <p className="text-bone/85 mt-5 max-w-xl text-sm leading-relaxed sm:text-base">
                {hero.supportingText}
              </p>
            ) : null}
            {visibleCtas.length > 0 ? (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {visibleCtas.map((cta, index) => (
                  <CtaLink
                    key={`${cta.label}-${cta.href}`}
                    href={cta.href}
                    variant={index === 0 ? "gold" : "light-outline"}
                  >
                    {cta.label}
                  </CtaLink>
                ))}
              </div>
            ) : null}
          </div>
        </Container>
      </div>
    </section>
  );
}
