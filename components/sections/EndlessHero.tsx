"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { SanityImage } from "@/components/media/SanityImage";
import type { SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

const PLANE_COUNT = 12;
const Z_FAR = -2400;
const Z_NEAR = 780;
const RANGE = Z_NEAR - Z_FAR;
const DURATION = 16;
const FADE_IN = 0.06;
const FADE_OUT = 0.04;

const css = `
.endless-root,
.endless-root *,
.endless-root *::before,
.endless-root *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.endless-root {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: transparent;
  color: var(--color-bone);
  user-select: none;
  pointer-events: none;
}

.endless-root .endless-scene {
  position: absolute;
  inset: 0;
  -webkit-perspective: 1100px;
  perspective: 1100px;
  -webkit-perspective-origin: 50% 50%;
  perspective-origin: 50% 50%;
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
}

.endless-root .endless-world {
  position: absolute;
  inset: 0;
  -webkit-transform: translate3d(0, 0, 0);
  transform: translate3d(0, 0, 0);
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
}

.endless-root .endless-plane {
  position: absolute;
  top: 50%;
  left: 50%;
  background-color: var(--color-ink);
  -webkit-transform-style: preserve-3d;
  transform-style: preserve-3d;
  transform-origin: 50% 50%;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  will-change: transform;
}

.endless-root .endless-plane img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
}

@supports (-webkit-touch-callout: none) {
  .endless-root {
    overflow: visible;
    -webkit-clip-path: inset(0);
    clip-path: inset(0);
  }
}
`;

function opacityForProgress(progress: number) {
  if (progress < FADE_IN) return Math.max(0, progress / FADE_IN);
  if (progress > 1 - FADE_OUT) return Math.max(0, (1 - progress) / FADE_OUT);
  return 1;
}

function getLayout() {
  const width = window.innerWidth;
  const planeW =
    width < 768 ? Math.min(width * 0.26, 200) : Math.min(width * 0.26, 440);

  return {
    planeW,
    planeH: planeW * (4 / 3),
    offsetX: width * 0.33,
    angle: 24,
  };
}

type EndlessHeroProps = {
  images?: SanityImageType[] | null;
  className?: string;
};

export function EndlessHero({ images, className }: EndlessHeroProps) {
  const worldRef = useRef<HTMLDivElement>(null);
  const renderableImages = (images ?? []).filter(
    (image) => image.asset?._id || image.asset?.url,
  );
  const planes =
    renderableImages.length > 0
      ? Array.from(
          { length: PLANE_COUNT },
          (_, index) => renderableImages[index % renderableImages.length],
        )
      : [];

  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;

    const elements = Array.from(
      world.querySelectorAll<HTMLElement>(".endless-plane"),
    );
    if (elements.length === 0) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const tweens: gsap.core.Tween[] = [];

    gsap.ticker.lagSmoothing(0);
    gsap.set(world, { force3D: true });

    const applyLayout = () => {
      const { planeW, planeH, offsetX, angle } = getLayout();

      elements.forEach((plane, index) => {
        const isLeft = index % 2 === 0;
        plane.style.width = `${planeW}px`;
        plane.style.height = `${planeH}px`;
        gsap.set(plane, {
          xPercent: -50,
          yPercent: -50,
          x: isLeft ? -offsetX : offsetX,
          y: 0,
          rotationY: isLeft ? angle : -angle,
          force3D: true,
        });
      });
    };

    applyLayout();

    elements.forEach((plane, index) => {
      const image = plane.querySelector("img");
      const startProgress = index / elements.length;

      gsap.set(plane, { z: Z_FAR + startProgress * RANGE });
      if (image)
        image.style.opacity = String(opacityForProgress(startProgress));
      plane.style.zIndex = String(Math.round(startProgress * 1000));

      if (reduceMotion) return;

      const tween = gsap.fromTo(
        plane,
        { z: Z_FAR },
        {
          z: Z_NEAR,
          duration: DURATION,
          ease: "none",
          repeat: -1,
          immediateRender: false,
          onUpdate() {
            const progress = this.progress();
            if (image) {
              image.style.opacity = String(opacityForProgress(progress));
            }
            plane.style.zIndex = String(Math.round(progress * 1000));
          },
        },
      );

      tween.progress(startProgress);
      tweens.push(tween);
    });

    window.addEventListener("resize", applyLayout);

    return () => {
      window.removeEventListener("resize", applyLayout);
      tweens.forEach((tween) => tween.kill());
      gsap.killTweensOf(elements);
    };
  }, [planes.length]);

  return (
    <div
      aria-hidden="true"
      className={cn("endless-root", className)}
      data-endless-hero
    >
      <style>{css}</style>
      <div className="endless-scene">
        <div className="endless-world" ref={worldRef}>
          {planes.map((image, index) => (
            <div
              className="endless-plane"
              key={`${image.asset?._id ?? "plane"}-${index}`}
            >
              <SanityImage
                image={image}
                alt=""
                sizes="(min-width: 768px) 26vw, 26vw"
                fill
                priority={index < 4}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
