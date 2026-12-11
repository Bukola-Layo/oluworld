"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { SanityImage } from "@/components/media/SanityImage";
import { Container } from "@/components/layout/Container";
import { CategoryNav } from "@/components/portfolio/CategoryNav";
import type { Category, ProjectSummary } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type PortfolioGalleryProps = {
  title?: string | null;
  description?: string | null;
  projects?: ProjectSummary[] | null;
  categories?: Category[] | null;
  children?: ReactNode;
  className?: string;
};

function projectHref(project: ProjectSummary) {
  const categorySlug = project.category?.slug;
  if (categorySlug && project.slug) {
    return `/portfolio/${categorySlug}/${project.slug}`;
  }
  return "/portfolio";
}

const gridVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.02 },
  },
};

const tileVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export function PortfolioGallery({
  title = "Selected works",
  description,
  projects,
  categories,
  children,
  className,
}: PortfolioGalleryProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const allProjects = useMemo(
    () =>
      (projects ?? []).filter(
        (project) => project.slug && project.title && project.coverImage,
      ),
    [projects],
  );

  const visibleProjects = useMemo(() => {
    if (!activeSlug) return allProjects;
    return allProjects.filter(
      (project) => project.category?.slug === activeSlug,
    );
  }, [allProjects, activeSlug]);

  const displayProjects = visibleProjects.slice(0, 4);

  const nav =
    categories && categories.length > 0 ? (
      <CategoryNav
        categories={categories}
        activeSlug={activeSlug}
        onSelect={setActiveSlug}
      />
    ) : (
      children
    );

  if (allProjects.length === 0) {
    return null;
  }

  return (
    <section className={cn("bg-black py-16 text-bone sm:py-24", className)}>
      <Container>
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="text-gold text-[11px] font-medium tracking-[0.22em] uppercase">
              Portfolio
            </p>
            <h2 className="font-display mt-4 max-w-xl text-4xl leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {title}
            </h2>
            {description ? (
              <p className="text-bone/75 mt-5 max-w-xl text-sm leading-relaxed sm:text-base">
                {description}
              </p>
            ) : null}
            {nav ? <div className="mt-8">{nav}</div> : null}
            <Link
              href="/portfolio"
              className="text-bone mt-8 inline-flex items-center gap-2 text-sm font-medium tracking-wide underline decoration-bone/35 underline-offset-4 transition-colors hover:decoration-gold"
            >
              View full portfolio
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>

          {visibleProjects.length === 0 ? (
            <p className="text-bone/70 text-sm">No projects in this category yet.</p>
          ) : (
            <motion.div
              key={activeSlug ?? "all"}
              variants={gridVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2"
            >
              {displayProjects.map((project, index) => (
                <GalleryTile
                  key={project._id ?? project.slug ?? index}
                  project={project}
                  priority={index < 2}
                />
              ))}
            </motion.div>
          )}
        </div>
      </Container>
    </section>
  );
}

function GalleryTile({
  project,
  priority = false,
}: {
  project: ProjectSummary;
  priority?: boolean;
}) {
  const label = project.category?.title ?? project.title;

  return (
    <motion.div variants={tileVariants} className="relative w-full">
      <Link
        href={projectHref(project)}
        className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl"
        aria-label={`View ${project.title}`}
      >
        <SanityImage
          image={project.coverImage}
          alt={project.coverImage?.alt ?? project.title ?? ""}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          fill
          fit="cover"
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-black/20"
        />
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-bone/92 px-4 py-2 text-xs font-medium tracking-wide text-ink shadow-sm backdrop-blur-sm transition-transform duration-300 group-hover:scale-[0.98] sm:text-sm">
          {label}
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </span>
      </Link>
    </motion.div>
  );
}
