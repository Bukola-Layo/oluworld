import { Container } from "@/components/layout/Container";
import { CtaLink } from "@/components/ui/CtaLink";
import { PhotoDeck, type PhotoDeckItem } from "@/components/ui/photo-deck";
import { SlideIn } from "@/components/ui/slide-in";
import type { SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type AboutIntroProps = {
  eyebrow?: string;
  heading?: string | null;
  body?: string | null;
  images?: SanityImageType[] | null;
  items?: PhotoDeckItem[] | null;
  cta?: {
    label?: string | null;
    href?: string | null;
  } | null;
  className?: string;
};

const fallbackTitles = [
  "A celebration in colour",
  "Veiled in red",
  "Quiet confidence",
  "Rooted in heritage",
  "Lace and light",
  "Held in a moment",
];

function buildDeckItems(
  images: SanityImageType[] | null | undefined,
): PhotoDeckItem[] {
  return (images ?? [])
    .filter((image) => image.asset?._id || image.asset?.url)
    .slice(0, 6)
    .map((image, index) => ({
      key: image.asset?._id ?? image.asset?.url ?? `about-deck-${index}`,
      image,
      title:
        image.alt && image.alt !== "Oluworld Photography portfolio highlight"
          ? image.alt
          : (fallbackTitles[index % fallbackTitles.length] ??
            "Studio photograph"),
      note: null,
    }));
}

export function AboutIntro({
  eyebrow = "About the studio",
  heading,
  body,
  images,
  items,
  cta,
  className,
}: AboutIntroProps) {
  const deckItems = items?.length ? items : buildDeckItems(images);
  const hasDeck = deckItems.length > 0;

  if (!heading && !body && !hasDeck) return null;

  return (
    <section
      id="about"
      aria-labelledby={heading ? "about-intro-heading" : undefined}
      aria-label={heading ? undefined : "About the studio"}
      className={cn("bg-paper text-fg py-20 sm:py-24 lg:py-28", className)}
    >
      <Container>
        <SlideIn>
          <div className="border-ash/70 bg-card relative overflow-hidden border p-6 shadow-[0_18px_50px_-40px_rgba(28,27,25,0.35)] sm:p-10 lg:p-14">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch lg:gap-16">
              <div>
                <p className="flex items-center gap-3 text-[0.7rem] font-medium tracking-[0.3em] text-[#d4af37] uppercase">
                  <span aria-hidden="true" className="h-px w-8 bg-[#d4af37]/40" />
                  {eyebrow}
                </p>
                {heading ? (
                  <h2
                    id="about-intro-heading"
                    className="font-display mt-5 max-w-xl text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl"
                  >
                    {heading}
                  </h2>
                ) : null}
                {body ? (
                  <p className="text-stone mt-6 max-w-xl text-sm leading-relaxed whitespace-pre-line sm:text-base">
                    {body}
                  </p>
                ) : null}
                {cta?.href && cta?.label ? (
                  <div className="mt-8 flex justify-start">
                    <CtaLink href={cta.href} variant="primary">
                      {cta.label}
                    </CtaLink>
                  </div>
                ) : null}
              </div>

              {hasDeck ? <PhotoDeck items={deckItems} /> : null}
            </div>
          </div>
        </SlideIn>
      </Container>
    </section>
  );
}
