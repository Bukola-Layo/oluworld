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
  hidden: { opacity: 0, y: 28, scale: 0.94 },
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

  const sections: ProjectSummary[][] = [];
  for (let i = 0; i < visibleProjects.length; i += 5) {
    sections.push(visibleProjects.slice(i, i + 5));
  }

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
    <section className={cn("py-12 sm:py-16", className)}>
      <Container>
        <div className="mb-10 flex flex-col gap-6 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <h2 className="font-display text-4xl leading-tight tracking-tight text-balance sm:text-5xl">
              {title}
            </h2>
            {description ? (
              <p className="text-stone mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
                {description}
              </p>
            ) : null}
          </div>
          {nav ? <div className="sm:ml-auto">{nav}</div> : null}
        </div>

        {visibleProjects.length === 0 ? (
          <p className="text-stone text-sm">
            No projects in this category yet.
          </p>
        ) : (
          <div className="space-y-3 sm:space-y-5">
            {sections.map((section, sectionIndex) => {
              const featured = section[0];
              const gridItems = section.slice(1);

              return (
                <motion.div
                  key={`${activeSlug ?? "all"}-${sectionIndex}`}
                  variants={gridVariants}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-60px" }}
                  className="grid gap-3 sm:gap-5 md:grid-cols-2"
                >
                  {featured ? (
                    <GalleryTile
                      project={featured}
                      priority={sectionIndex === 0}
                      featured
                    />
                  ) : null}
                  <div
                    className={cn(
                      "grid grid-cols-2 gap-3 sm:gap-5 md:h-full",
                      gridItems.length > 2 ? "grid-rows-2" : "grid-rows-1",
                    )}
                  >
                    {gridItems.map((project, itemIndex) => (
                      <GalleryTile
                        key={project._id ?? project.slug ?? itemIndex}
                        project={project}
                        priority={sectionIndex === 0 && itemIndex < 2}
                      />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}

function GalleryTile({
  project,
  priority = false,
  featured = false,
}: {
  project: ProjectSummary;
  priority?: boolean;
  featured?: boolean;
}) {
  return (
    <motion.div
      variants={tileVariants}
      className={cn(
        "relative w-full",
        featured ? "aspect-[4/5]" : "aspect-square md:aspect-auto md:h-full",
      )}
    >
      <Link
        href={projectHref(project)}
        className="group relative block h-full w-full overflow-hidden"
        aria-label={`View ${project.title}`}
      >
        <SanityImage
          image={project.coverImage}
          alt={project.coverImage?.alt ?? project.title ?? ""}
          sizes={
            featured
              ? "(min-width: 768px) 50vw, 100vw"
              : "(min-width: 768px) 25vw, 50vw"
          }
          fill
          fit="cover"
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transform-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        />
        <div className="absolute inset-x-0 bottom-0 translate-y-3 p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:p-5">
          {project.category?.title ? (
            <p className="text-bone/75 text-[0.65rem] font-medium tracking-[0.2em] uppercase">
              {project.category.title}
            </p>
          ) : null}
          <p className="font-display mt-2 text-xl leading-tight text-bone sm:text-2xl">
            {project.title}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
