"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import type { Testimonial } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type TestimonialsSectionProps = {
  testimonials?: Testimonial[] | null;
  className?: string;
};

export function TestimonialsSection({
  testimonials,
  className,
}: TestimonialsSectionProps) {
  const items = (testimonials ?? []).filter(
    (t) => t.visible !== false && Boolean(t.quote),
  );
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  if (items.length === 0) return null;

  const safeIndex = Math.min(index, items.length - 1);
  const current = items[safeIndex];
  const attribution = [current.clientName, current.role, current.company]
    .filter(Boolean)
    .join(", ");

  const go = (next: number) => setIndex((next + items.length) % items.length);

  return (
    <section
      aria-labelledby="testimonials-heading"
      className={cn("bg-paper text-fg py-16 sm:py-24", className)}
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ash/30">
            {current.image?.asset ? (
              <SanityImage
                image={current.image}
                alt={current.image.alt ?? current.clientName ?? "Client"}
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div className="bg-card text-stone flex h-full items-center justify-center p-10 text-center">
                <p className="font-display max-w-xs text-3xl leading-tight tracking-tight">
                  Moments that mean the most.
                </p>
              </div>
            )}
          </div>

          <div>
            <p className="text-stone text-[11px] font-medium tracking-[0.22em] uppercase">
              Kind words
            </p>
            <h2
              id="testimonials-heading"
              className="font-display mt-3 text-4xl tracking-tight sm:text-5xl lg:text-6xl"
            >
              Testimonials
            </h2>

            <div className="mt-8 min-h-[220px] sm:min-h-[200px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.figure
                  key={current._id ?? safeIndex}
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
                >
                  <span
                    aria-hidden="true"
                    className="font-display text-fg/15 block text-7xl leading-none"
                  >
                    “
                  </span>
                  <blockquote className="font-display text-fg/85 -mt-5 text-2xl leading-snug italic sm:text-[1.75rem]">
                    <p>{current.quote}</p>
                  </blockquote>
                  {attribution ? (
                    <figcaption className="text-fg mt-6 text-sm font-semibold">
                      &mdash; {attribution}
                    </figcaption>
                  ) : null}
                </motion.figure>
              </AnimatePresence>
            </div>

            {items.length > 1 ? (
              <div className="mt-10 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => go(safeIndex - 1)}
                  aria-label="Previous testimonial"
                  className="border-ash text-fg hover:bg-fg hover:text-paper flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5" aria-hidden="true">
                    <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => go(safeIndex + 1)}
                  aria-label="Next testimonial"
                  className="border-ash text-fg hover:bg-fg hover:text-paper flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="text-stone ml-2 text-sm tabular-nums">
                  {String(safeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
