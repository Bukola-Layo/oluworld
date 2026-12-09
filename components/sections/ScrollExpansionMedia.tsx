"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

import { cn } from "@/lib/utils/cn";

type MediaContentProps = {
  mediaType: "video" | "image";
  mediaSrc: string;
  posterSrc?: string | null;
  alt: string;
  autoPlay: boolean;
  controls?: boolean;
};

function MediaContent({
  mediaType,
  mediaSrc,
  posterSrc,
  alt,
  autoPlay,
  controls = false,
}: MediaContentProps) {
  if (mediaType === "video") {
    return (
      <video
        src={mediaSrc}
        poster={posterSrc ?? undefined}
        autoPlay={autoPlay}
        muted
        loop
        playsInline
        controls={controls}
        preload="metadata"
        aria-hidden={controls ? undefined : true}
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <Image
      src={mediaSrc}
      alt={alt}
      fill
      sizes="(min-width: 768px) 60vw, 90vw"
      className="object-cover"
    />
  );
}

type ScrollExpansionMediaProps = {
  mediaType?: "video" | "image";
  mediaSrc: string;
  posterSrc?: string | null;
  bgImageSrc: string;
  title?: string;
  scrollHint?: string;
  alt?: string;
  className?: string;
};

export function ScrollExpansionMedia({
  mediaType = "video",
  mediaSrc,
  posterSrc,
  bgImageSrc,
  title = "Stories in motion",
  scrollHint = "Scroll to expand",
  alt = "",
  className,
}: ScrollExpansionMediaProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const expand = useTransform(scrollYProgress, [0, 0.6], [0, 1]);
  const width = useTransform(expand, [0, 1], ["56%", "100%"]);
  const height = useTransform(expand, [0, 1], ["64%", "100%"]);
  const backgroundOpacity = useTransform(expand, [0, 0.75], [1, 0]);
  const overlayOpacity = useTransform(expand, [0, 1], [0.45, 0]);
  const titleLeftX = useTransform(expand, [0, 0.7], ["0%", "-35%"]);
  const titleRightX = useTransform(expand, [0, 0.7], ["0%", "35%"]);
  const titleOpacity = useTransform(expand, [0, 0.55], [1, 0]);
  const hintOpacity = useTransform(expand, [0, 0.2], [1, 0]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);

  const [firstWord, ...restWords] = title.split(" ");
  const restOfTitle = restWords.join(" ");

  if (prefersReducedMotion) {
    return (
      <section
        aria-label={title || "Immersive media"}
        className={cn(
          "bg-ink relative h-[100svh] w-full overflow-hidden",
          className,
        )}
      >
        <MediaContent
          mediaType={mediaType}
          mediaSrc={mediaSrc}
          posterSrc={posterSrc}
          alt={alt}
          autoPlay={false}
          controls
        />
        <div aria-hidden="true" className="bg-ink/30 absolute inset-0" />
        {title ? (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <h2 className="font-display text-gold text-4xl leading-none tracking-tight sm:text-5xl lg:text-6xl">
              {title}
            </h2>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="scroll-expansion"
      aria-label={title || "Immersive media"}
      className={cn("relative h-[220svh]", className)}
    >
      <div className="bg-ink sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <motion.div
          aria-hidden="true"
          style={{ opacity: backgroundOpacity }}
          className="absolute inset-0"
        >
          <Image
            src={bgImageSrc}
            alt=""
            fill
            sizes="100vw"
            className="scale-110 object-cover blur-md"
          />
          <div className="bg-ink/55 absolute inset-0" />
        </motion.div>

        <motion.div
          style={{ width, height }}
          className="bg-ink relative z-10 overflow-hidden rounded-none shadow-[0_0_70px_rgba(0,0,0,0.45)]"
        >
          <motion.div
            style={{ scale: mediaScale }}
            className="absolute inset-0 rounded-none"
          >
            <MediaContent
              mediaType={mediaType}
              mediaSrc={mediaSrc}
              posterSrc={posterSrc}
              alt={alt}
              autoPlay
            />
          </motion.div>
          <motion.div
            aria-hidden="true"
            style={{ opacity: overlayOpacity }}
            className="bg-ink pointer-events-none absolute inset-0"
          />
        </motion.div>

        <motion.div
          style={{ opacity: titleOpacity }}
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1 px-6 text-center"
        >
          {firstWord ? (
            <motion.h2
              style={{ x: titleLeftX }}
              className="font-display text-gold text-4xl leading-none tracking-tight drop-shadow-[0_2px_24px_rgba(0,0,0,0.55)] sm:text-5xl lg:text-6xl"
            >
              {firstWord}
            </motion.h2>
          ) : null}
          {restOfTitle ? (
            <motion.h2
              style={{ x: titleRightX }}
              className="font-display text-gold text-4xl leading-none tracking-tight drop-shadow-[0_2px_24px_rgba(0,0,0,0.55)] sm:text-5xl lg:text-6xl"
            >
              {restOfTitle}
            </motion.h2>
          ) : null}
        </motion.div>

        <motion.div
          style={{ opacity: hintOpacity }}
          className="absolute inset-x-0 bottom-24 z-20 flex justify-center sm:bottom-10"
        >
          <span className="text-bone/70 flex items-center gap-2 text-[0.7rem] font-medium tracking-[0.3em] uppercase">
            {scrollHint}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              animate={{ y: [0, 5, 0] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <path d="m6 9 6 6 6-6" />
            </motion.svg>
          </span>
        </motion.div>
      </div>
    </section>
  );
}
