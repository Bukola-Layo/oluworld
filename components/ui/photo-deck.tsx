"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  type PanInfo,
} from "motion/react";

import { SanityImage } from "@/components/media/SanityImage";
import type { SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

export type PhotoDeckItem = {
  key: string;
  image: SanityImageType;
  title: string;
  note?: string | null;
};

type PhotoDeckProps = {
  items: PhotoDeckItem[];
  className?: string;
};

function getStackTarget(position: number, direction: 1 | -1) {
  if (position === 0) {
    return { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 };
  }

  if (position === 1) {
    return { x: 18, y: -18, rotate: 2.4, scale: 0.965, opacity: 1 };
  }

  if (position === 2) {
    return { x: 36, y: -36, rotate: -1.6, scale: 0.93, opacity: 1 };
  }

  return {
    x: direction === 1 ? 420 : -420,
    y: -44,
    rotate: direction === 1 ? 12 : -12,
    scale: 0.9,
    opacity: 0,
  };
}

export function PhotoDeck({ items, className }: PhotoDeckProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const reduced = useReducedMotion();
  const deckRef = useRef<HTMLDivElement>(null);
  const inView = useInView(deckRef, { amount: 0.4 });

  const total = items.length;
  const safeIndex = total ? ((index % total) + total) % total : 0;
  const current = items[safeIndex];

  const go = useCallback(
    (dir: 1 | -1) => {
      setDirection(dir);
      setIndex((prev) => (prev + dir + total) % total);
    },
    [total],
  );

  useEffect(() => {
    if (!inView || total < 2) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, inView, total]);

  if (!total || !current) return null;

  const transition = reduced
    ? { duration: 0 }
    : {
        type: "spring" as const,
        stiffness: 240,
        damping: 28,
        mass: 0.9,
      };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 70 || info.velocity.x > 550) {
      go(1);
    } else if (info.offset.x < -70 || info.velocity.x < -550) {
      go(-1);
    }
  };

  return (
    <div className={cn("flex w-full flex-col", className)}>
      <div
        ref={deckRef}
        role="group"
        aria-roledescription="carousel"
        aria-label="Photo deck"
        className="relative mx-auto w-full max-w-[24rem]"
      >
        <div className="relative aspect-[3/4] w-full">
          {items.map((item, itemIndex) => {
            const position = (itemIndex - safeIndex + total) % total;
            const isTop = position === 0;
            const target = getStackTarget(position, direction);

            return (
              <motion.div
                key={item.key}
                initial={false}
                animate={target}
                transition={transition}
                drag={isTop ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                dragSnapToOrigin
                dragMomentum={false}
                dragTransition={{ bounceStiffness: 320, bounceDamping: 32 }}
                onDragEnd={isTop ? handleDragEnd : undefined}
                whileDrag={isTop ? { scale: 1.02, rotate: 1 } : undefined}
                aria-hidden={!isTop}
                className={cn(
                  "ring-ink/10 absolute inset-0 rounded-sm bg-white p-2 shadow-[0_24px_60px_-24px_rgba(28,27,25,0.5)] ring-1",
                  isTop
                    ? "cursor-grab touch-pan-y active:cursor-grabbing"
                    : "pointer-events-none",
                )}
                style={{ zIndex: total - position }}
              >
                <div className="bg-ash/30 relative h-full w-full overflow-hidden">
                  <SanityImage
                    image={item.image}
                    alt={isTop ? item.title : ""}
                    sizes="(min-width: 1024px) 24rem, 80vw"
                    fill
                    fit="cover"
                    className="pointer-events-none"
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="mt-7 flex items-end justify-between gap-6">
        <div className="min-w-0">
          <div
            aria-hidden="true"
            className="text-stone/70 flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.2em]"
          >
            <span className="relative inline-flex h-4 w-6 items-center justify-center overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={safeIndex}
                  initial={{ y: "100%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "-100%" }}
                  transition={{
                    duration: reduced ? 0 : 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  {String(safeIndex + 1).padStart(2, "0")}
                </motion.span>
              </AnimatePresence>
            </span>
            <span>/</span>
            <span>{String(total).padStart(2, "0")}</span>
          </div>

          <div aria-live="polite" className="mt-3 min-h-[5.5rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{
                  duration: reduced ? 0 : 0.24,
                  ease: "easeOut",
                }}
              >
                <p className="font-display text-2xl leading-tight tracking-tight">
                  {current.title}
                </p>
                {current.note ? (
                  <p className="text-stone mt-2 line-clamp-3 text-sm leading-relaxed">
                    {current.note}
                  </p>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={total < 2}
            aria-label="Previous photograph"
            className="border-ash text-ink hover:border-ink focus-visible:ring-ink/30 inline-flex h-11 w-11 items-center justify-center rounded-full border bg-white transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={total < 2}
            aria-label="Next photograph"
            className="bg-ink text-bone hover:bg-accent focus-visible:ring-ink/30 dark:bg-bone dark:text-ink dark:hover:bg-accent dark:hover:text-bone inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
