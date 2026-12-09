import { Container } from "@/components/layout/Container";
import { HeroMedia } from "@/components/media/HeroMedia";
import { CtaLink } from "@/components/ui/CtaLink";
import type { Hero, SanityImage } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";
import { EndlessHero } from "./EndlessHero";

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
  const hasBackgroundImage = Boolean(
    hero.desktopImage?.asset?._id ||
    hero.desktopImage?.asset?.url ||
    hero.mobileImage?.asset?._id ||
    hero.mobileImage?.asset?.url,
  );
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
        "bg-ink text-bone relative -mt-[5rem] min-h-[100svh] overflow-hidden",
        className,
      )}
    >
      <div className="absolute inset-0">
        {hasVideo || hasBackgroundImage ? (
          <HeroMedia hero={hero} sizes="100vw" priority />
        ) : null}
        {!hasVideo ? <EndlessHero images={corridorImages} /> : null}
      </div>
      <div
        aria-hidden="true"
        className="via-ink/15 to-ink/45 absolute inset-0 bg-gradient-to-b from-transparent"
      />
      <div className="relative z-10 flex min-h-[100svh] flex-col justify-between pt-24 pb-10 sm:pt-28 sm:pb-12">
        <Container className="text-center">
          <h1
            id="home-hero-heading"
            className="text-bone font-display mx-auto max-w-xs text-2xl leading-[1.1] tracking-tight text-balance sm:max-w-sm sm:text-3xl lg:text-4xl"
          >
            {hero.headline}
          </h1>
        </Container>
        <Container className="text-center">
          {hero.supportingText ? (
            <p className="text-bone/85 mx-auto max-w-md text-xs leading-relaxed sm:max-w-lg sm:text-sm">
              {hero.supportingText}
            </p>
          ) : null}
          {visibleCtas.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {visibleCtas.map((cta, index) => (
                <CtaLink
                  key={`${cta.label}-${cta.href}`}
                  href={cta.href}
                  variant={index === 0 ? "light" : "light-outline"}
                >
                  {cta.label}
                </CtaLink>
              ))}
            </div>
          ) : null}
        </Container>
      </div>
    </section>
  );
}
