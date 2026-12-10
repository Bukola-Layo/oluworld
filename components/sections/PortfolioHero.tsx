import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";
import { getImageUrl } from "@/lib/sanity/image";
import type { SanityImage } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type PortfolioHeroProps = {
  title?: string | null;
  description?: string | null;
  images?: SanityImage[] | null;
  className?: string;
};

export function PortfolioHero({
  title = "Portfolio",
  description,
  images,
  className,
}: PortfolioHeroProps) {
  const heroImages = (images ?? [])
    .filter((image) => image.asset?._id || image.asset?.url)
    .flatMap((image) => {
      const src = getImageUrl(image);
      if (!src) return [];
      return [{ src, alt: image.alt ?? title ?? "Portfolio image" }];
    });

  return (
    <section
      aria-label={title ?? "Portfolio"}
      className={cn(
        "bg-ink text-bone relative -mt-[5rem] overflow-hidden",
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image
          src="/bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="bg-ink/75 absolute inset-0" />
      </div>
      <TiltedGridHero
        images={heroImages}
        speed={4.5}
        tileHeight={24}
        aspectRatio={4 / 5}
        gap={5}
        axis={60}
        curve={72}
        fade={10}
        className="relative h-[84svh] min-h-[620px] sm:h-[94svh] lg:min-h-[760px]"
      >
        <div className="relative z-10 flex h-full flex-col justify-between pt-28 pb-10 sm:pt-32 sm:pb-14">
          <Container className="text-center">
            <Image
              src="/oluworld-logo.png"
              alt="Oluworld Photography"
              width={694}
              height={531}
              priority
              className="mx-auto h-12 w-auto sm:h-14"
            />
            <h1 className="font-display mx-auto mt-5 max-w-3xl text-5xl leading-[0.95] tracking-tight text-balance text-bone sm:text-6xl lg:text-7xl">
              {title}
            </h1>
          </Container>
          {description ? (
            <Container className="text-center">
              <p className="text-bone/80 mx-auto max-w-md text-sm leading-relaxed sm:text-base">
                {description}
              </p>
            </Container>
          ) : null}
        </div>
      </TiltedGridHero>
    </section>
  );
}
