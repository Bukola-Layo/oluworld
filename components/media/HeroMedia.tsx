import type { Hero } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";
import { SanityImage } from "./SanityImage";
import { VideoPlayer } from "./VideoPlayer";

type HeroMediaProps = {
  hero?: Hero | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function HeroMedia({
  hero,
  className,
  sizes = "100vw",
  priority = false,
}: HeroMediaProps) {
  if (!hero) return null;

  const hasVideo =
    hero.mediaType === "video" && Boolean(hero.video?.asset?.url);

  if (hasVideo) {
    return (
      <div className={cn("relative h-full w-full", className)}>
        <VideoPlayer
          video={hero.video}
          poster={hero.poster ?? hero.desktopImage}
          sizes={sizes}
          fill
          autoPlay
          loop
          muted
          className="h-full w-full"
        />
      </div>
    );
  }

  const desktopImage = hero.desktopImage ?? hero.mobileImage;
  const mobileImage = hero.mobileImage ?? desktopImage;
  const hasDistinctMobileImage =
    Boolean(mobileImage?.asset?._id) &&
    mobileImage?.asset?._id !== desktopImage?.asset?._id;

  return (
    <div className={cn("relative h-full w-full", className)}>
      {hasDistinctMobileImage ? (
        <SanityImage
          image={mobileImage}
          alt={mobileImage?.alt ?? ""}
          sizes={sizes}
          fill
          priority={priority}
          objectPosition="50% 24%"
          mobileObjectPosition="50% 22%"
          className="sm:hidden"
        />
      ) : null}
      <SanityImage
        image={desktopImage}
        alt={desktopImage?.alt ?? ""}
        sizes={sizes}
        fill
        priority={priority}
        objectPosition="50% 28%"
        mobileObjectPosition="50% 24%"
        className={hasDistinctMobileImage ? "hidden sm:block" : undefined}
      />
    </div>
  );
}
