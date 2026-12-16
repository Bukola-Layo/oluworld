"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { SanityImage } from "@/components/media/SanityImage";
import type { SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type HeroSlideshowProps = {
  images?: SanityImageType[] | null;
  intervalMs?: number;
  className?: string;
};

export function HeroSlideshow({
  images,
  intervalMs = 5000,
  className,
}: HeroSlideshowProps) {
  const slides = (images ?? []).filter(
    (image) => image.asset?._id || image.asset?.url,
  );
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  const goTo = useCallback(
    (next: number) => {
      if (slides.length === 0) return;
      setIndex((next + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    if (reduceMotion || slides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, reduceMotion, slides.length]);

  if (slides.length === 0) return null;

  const current = slides[index] ?? slides[0];

  return (
    <div
      className={cn("absolute inset-0 overflow-hidden bg-ink", className)}
      aria-roledescription="carousel"
      aria-label="Hero images"
    >
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={current.asset?._id ?? current.asset?.url ?? index}
          className="absolute inset-0"
          initial={reduceMotion ? false : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.8, ease: "easeOut" }}
        >
          <SanityImage
            image={current}
            alt={current.alt ?? ""}
            sizes="100vw"
            fill
            priority={index === 0}
            objectPosition="50% 28%"
            mobileObjectPosition="50% 24%"
          />
        </motion.div>
      </AnimatePresence>

      {slides.length > 1 ? (
        <>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous slide"
            className="group absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-bone/30 bg-ink/25 text-bone backdrop-blur-sm transition-colors hover:bg-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone sm:left-6"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next slide"
            className="group absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-bone/30 bg-ink/25 text-bone backdrop-blur-sm transition-colors hover:bg-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone sm:right-6"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-2 sm:bottom-7">
            {slides.map((slide, i) => {
              const active = i === index;
              return (
                <button
                  key={slide.asset?._id ?? slide.asset?.url ?? i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone",
                    active ? "w-7 bg-bone" : "w-2.5 bg-bone/45 hover:bg-bone/70",
                  )}
                />
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
