"use client";

import { useState, useSyncExternalStore } from "react";
import { getImageAspectRatio, getImageUrl } from "@/lib/sanity/image";
import type {
  SanityFile,
  SanityImage as SanityImageType,
} from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";
import { SanityImage } from "./SanityImage";
import { getImageObjectPosition } from "@/lib/sanity/image";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

type VideoPlayerProps = {
  video?: SanityFile | null;
  poster?: SanityImageType | null;
  caption?: string | null;
  className?: string;
  videoClassName?: string;
  sizes?: string;
  fill?: boolean;
  aspectRatio?: number;
  autoPlay?: boolean;
  controls?: boolean;
  loop?: boolean;
  muted?: boolean;
  preload?: "none" | "metadata" | "auto";
};

export function VideoPlayer({
  video,
  poster,
  caption,
  className,
  videoClassName,
  sizes = "100vw",
  fill = false,
  aspectRatio,
  autoPlay = false,
  controls = false,
  loop = false,
  muted = false,
  preload,
}: VideoPlayerProps) {
  const [failedVideoUrl, setFailedVideoUrl] = useState<string | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const videoUrl = video?.asset?.url ?? null;
  const posterUrl = getImageUrl(poster);
  const ratio = aspectRatio ?? getImageAspectRatio(poster);
  const shouldAutoplay = autoPlay && !prefersReducedMotion;
  const hasError = videoUrl !== null && failedVideoUrl === videoUrl;
  const wrapperClassName = cn(
    "relative overflow-hidden bg-ink",
    fill && "h-full w-full",
    className,
  );
  const wrapperStyle = fill ? undefined : { aspectRatio: ratio };

  if (!videoUrl || hasError) {
    if (posterUrl) {
      return (
        <div className={wrapperClassName} style={wrapperStyle}>
          <SanityImage
            image={poster}
            alt={poster?.alt ?? caption ?? ""}
            sizes={sizes}
            fill
            priority={autoPlay}
            className={videoClassName}
          />
        </div>
      );
    }

    return (
      <div
        aria-hidden="true"
        className={cn(wrapperClassName, "bg-ash/50")}
        style={wrapperStyle}
      />
    );
  }

  return (
    <div className={wrapperClassName} style={wrapperStyle}>
      <video
        controls={controls}
        autoPlay={shouldAutoplay}
        muted={shouldAutoplay || muted}
        loop={loop}
        playsInline
        preload={preload ?? (autoPlay ? "metadata" : "none")}
        poster={posterUrl ?? undefined}
        aria-label={controls ? (caption ?? "Video") : undefined}
        aria-hidden={controls ? undefined : true}
        onError={() => setFailedVideoUrl(videoUrl)}
        className={cn(
          "absolute inset-0 h-full w-full object-cover",
          videoClassName,
        )}
        style={{ objectPosition: getImageObjectPosition(poster, "50% 28%") }}
      >
        <source src={videoUrl} type={video?.asset?.mimeType || undefined} />
      </video>
    </div>
  );
}
