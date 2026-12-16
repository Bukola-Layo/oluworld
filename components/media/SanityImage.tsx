import Image from "next/image";
import {
  getImageAspectRatio,
  getImageObjectPosition,
  getImageUrl,
} from "@/lib/sanity/image";
import type { SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type SanityImageProps = {
  image?: SanityImageType | null;
  alt?: string;
  sizes: string;
  className?: string;
  fallbackClassName?: string;
  fill?: boolean;
  fit?: "cover" | "contain";
  priority?: boolean;
  quality?: number;
  aspectRatio?: number;
  objectPosition?: string;
  mobileObjectPosition?: string;
};

export function SanityImage({
  image,
  alt,
  sizes,
  className,
  fallbackClassName,
  fill = false,
  fit = "cover",
  priority = false,
  quality,
  aspectRatio,
  objectPosition,
  mobileObjectPosition,
}: SanityImageProps) {
  const src = getImageUrl(image);
  const ratio = aspectRatio ?? getImageAspectRatio(image);
  const width = image?.asset?.metadata?.dimensions?.width ?? 1600;
  const height =
    image?.asset?.metadata?.dimensions?.height ?? Math.round(width / ratio);
  const altText = alt ?? image?.alt ?? "";
  const lqip = image?.asset?.metadata?.lqip;
  const blurDataURL = lqip
    ? lqip.startsWith("data:")
      ? lqip
      : `data:image/jpeg;base64,${lqip}`
    : undefined;
  const resolvedObjectPosition = getImageObjectPosition(image, objectPosition);
  const resolvedMobileObjectPosition = mobileObjectPosition
    ? getImageObjectPosition(image, mobileObjectPosition)
    : resolvedObjectPosition;
  const hasResponsivePosition =
    fill && fit === "cover" && resolvedMobileObjectPosition !== resolvedObjectPosition;

  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "bg-ash/40 text-stone flex items-center justify-center overflow-hidden",
          fill && "absolute inset-0",
          fallbackClassName,
        )}
        style={{ aspectRatio: ratio }}
      >
        <span className="flex flex-col items-center gap-2">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            className="h-7 w-7 opacity-40"
          >
            <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" />
            <circle cx="9" cy="10" r="1.5" />
            <path d="M4 17l5-4 4 3 3-2 4 3" />
          </svg>
          <span className="text-[10px] tracking-[0.16em] uppercase opacity-60">
            Image
          </span>
        </span>
      </span>
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={altText}
        fill
        priority={priority}
        quality={quality}
        sizes={sizes}
        placeholder={blurDataURL ? "blur" : "empty"}
        blurDataURL={blurDataURL}
        className={cn(
          "object-cover",
          fit === "contain" && "object-contain",
          className,
        )}
        style={
          hasResponsivePosition
            ? {
                objectPosition: resolvedMobileObjectPosition,
                ["--hero-object-position" as string]: resolvedObjectPosition,
              }
            : { objectPosition: resolvedObjectPosition }
        }
      />
    );
  }

  return (
    <Image
      src={src}
      alt={altText}
      width={width}
      height={height}
      priority={priority}
      quality={quality}
      sizes={sizes}
      placeholder={blurDataURL ? "blur" : "empty"}
      blurDataURL={blurDataURL}
      className={cn("h-auto w-full", className)}
    />
  );
}
