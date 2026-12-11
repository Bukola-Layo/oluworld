"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import type { Category, WorkImage } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type PortfolioWorkProps = {
  description?: string | null;
  images?: WorkImage[] | null;
  categories?: Category[] | null;
  initialCategory?: string | null;
};

const PAGE_SIZE = 9;
const FILTER_ID = "portfolio-filter-thumb";
const BENTO_SPANS = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-2 row-span-1",
] as const;

function imageHref(image: WorkImage) {
  const categorySlug = image.category?.slug;
  if (categorySlug && image.projectSlug) {
    return `/portfolio/${categorySlug}/${image.projectSlug}`;
  }
  return "/portfolio";
}

export function PortfolioWork({
  description,
  images,
  categories,
  initialCategory,
}: PortfolioWorkProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(() => {
    if (!initialCategory) return null;
    return (categories ?? []).some(
      (category) => category.slug === initialCategory,
    )
      ? initialCategory
      : null;
  });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const filterRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const work = useMemo(() => images ?? [], [images]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const image of work) {
      const slug = image.category?.slug;
      if (!slug) continue;
      map.set(slug, (map.get(slug) ?? 0) + 1);
    }
    return map;
  }, [work]);

  const filters = useMemo(
    () => [
      { label: "All", slug: null as string | null },
      ...(categories ?? []).flatMap((category) => {
        if (!category.slug || !category.title) return [];
        const count = counts.get(category.slug) ?? 0;
        if (count === 0) return [];
        return [{ label: category.title, slug: category.slug }];
      }),
    ],
    [categories, counts],
  );

  const activeCategory = activeSlug
    ? (categories ?? []).find((category) => category.slug === activeSlug)
    : null;

  const filtered = activeSlug
    ? work.filter((image) => image.category?.slug === activeSlug)
    : work;

  const shown = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  const heroImage =
    (activeCategory
      ? activeCategory.coverImage ?? filtered.find((item) => item.image)?.image
      : work[0]?.image) ?? null;
  const heroAlt =
    activeCategory?.coverImage?.alt ??
    activeCategory?.title ??
    "Oluworld Photography portfolio";

  const title = activeCategory?.title
    ? `${activeCategory.title} Portfolio`
    : "The work";
  const subtitle =
    activeCategory?.description ||
    description ||
    "Recent photographs from the studio and on location.";

  function selectFilter(slug: string | null) {
    setActiveSlug(slug);
    setVisibleCount(PAGE_SIZE);
  }

  function handleFilterKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();

    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % filters.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index - 1 + filters.length) % filters.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = filters.length - 1;
    }

    selectFilter(filters[next].slug);
    filterRefs.current[next]?.focus();
  }

  return (
    <>
      <section
        aria-label="Portfolio hero"
        className="relative isolate flex min-h-[68vh] flex-col justify-end overflow-hidden sm:min-h-[78vh]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlug ?? "all"}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute inset-0 -z-10"
          >
            {heroImage ? (
              <SanityImage
                image={heroImage}
                alt={heroAlt}
                sizes="100vw"
                fill
                fit="cover"
                priority
                className="object-cover"
              />
            ) : (
              <div className="bg-ink absolute inset-0" />
            )}
          </motion.div>
        </AnimatePresence>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/40 to-black/20"
        />

        <Container className="relative pb-10 pt-32 sm:pb-14 sm:pt-40">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-3xl">
              <p className="text-bone/70 text-[0.7rem] font-medium tracking-[0.3em] uppercase">
                Portfolio
              </p>
              <h1 className="font-display mt-5 text-5xl leading-[0.95] font-semibold tracking-tight text-balance text-bone sm:text-7xl lg:text-8xl">
                {title}
              </h1>
              <p className="text-bone/75 mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
                {subtitle}
              </p>
            </div>

            <Link
              href="/book-a-session"
              className="bg-bone text-ink hover:bg-gold inline-flex shrink-0 items-center justify-center rounded-full px-7 py-3.5 text-xs font-medium tracking-[0.16em] uppercase transition-colors"
            >
              Book a session
            </Link>
          </div>
        </Container>
      </section>

      <section aria-label="Portfolio work" className="pb-20 sm:pb-28">
        <Container>
          <div className="flex justify-center py-8 sm:py-10">
            <div
              role="radiogroup"
              aria-label="Filter portfolio by category"
              className="border-ash/60 bg-card/80 flex w-full max-w-full flex-row items-center gap-1 overflow-x-auto rounded-full border p-1 shadow-sm backdrop-blur-lg [scrollbar-width:none] sm:inline-flex sm:w-auto [&::-webkit-scrollbar]:hidden"
            >
              {filters.map((filter, index) => {
                const isActive = filter.slug === activeSlug;
                return (
                  <button
                    key={filter.slug ?? "all"}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    tabIndex={isActive ? 0 : -1}
                    ref={(element) => {
                      filterRefs.current[index] = element;
                    }}
                    onClick={() => selectFilter(filter.slug)}
                    onKeyDown={(event) => handleFilterKeyDown(event, index)}
                    className="relative shrink-0 rounded-full px-5 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {isActive ? (
                      <motion.span
                        layoutId={FILTER_ID}
                        className="bg-fg absolute inset-0 rounded-full"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-10",
                        isActive ? "text-paper" : "text-stone hover:text-fg",
                      )}
                    >
                      {filter.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="text-stone text-sm">Projects will be shared here soon.</p>
          ) : (
            <div className="grid grid-flow-row-dense grid-cols-2 gap-3 auto-rows-[9rem] sm:gap-4 sm:auto-rows-[12rem] lg:grid-cols-4 lg:auto-rows-[15rem]">
              {shown.map((image, index) => (
                <article
                  key={image._key}
                  className={cn(
                    "group bg-ash/30 relative overflow-hidden rounded-xl sm:rounded-2xl",
                    BENTO_SPANS[index % BENTO_SPANS.length],
                  )}
                >
                  <Link
                    href={imageHref(image)}
                    className="block h-full w-full"
                    aria-label={
                      image.projectTitle ? `View ${image.projectTitle}` : "View project"
                    }
                  >
                    <SanityImage
                      image={image.image}
                      alt={image.alt ?? image.projectTitle ?? ""}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      fill
                      fit="cover"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transform-none"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
                    {image.category?.title ? (
                      <p className="text-bone absolute bottom-3 left-4 text-[0.65rem] font-medium tracking-[0.16em] uppercase sm:bottom-4 sm:left-5">
                        {image.category.title}
                      </p>
                    ) : null}
                  </Link>
                </article>
              ))}
            </div>
          )}

          {hasMore ? (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                className="bg-black text-bone hover:bg-ink inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-medium tracking-[0.16em] uppercase transition-colors"
              >
                Load more
              </button>
            </div>
          ) : null}
        </Container>
      </section>
    </>
  );
}
