import Link from "next/link";
import { SanityImage } from "@/components/media/SanityImage";
import type { ProjectSummary } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type ProjectCardProps = {
  project: ProjectSummary;
  priority?: boolean;
  className?: string;
};

export function ProjectCard({
  project,
  priority = false,
  className,
}: ProjectCardProps) {
  const categorySlug = project.category?.slug;
  const href =
    categorySlug && project.slug
      ? `/portfolio/${categorySlug}/${project.slug}`
      : "/portfolio";

  return (
    <article className={cn("group", className)}>
      <Link href={href} className="block">
        <div className="bg-ash/30 relative aspect-[3/2] overflow-hidden">
          <SanityImage
            image={project.coverImage}
            alt={project.coverImage?.alt ?? project.title ?? ""}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
            fill
            priority={priority}
            className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl leading-tight">
            {project.title}
          </h3>
          {project.category?.title ? (
            <span className="text-stone shrink-0 pt-1 text-xs tracking-[0.16em] uppercase">
              {project.category.title}
            </span>
          ) : null}
        </div>
        {project.summary ? (
          <p className="text-stone mt-2 line-clamp-2 text-sm leading-relaxed">
            {project.summary}
          </p>
        ) : null}
      </Link>
    </article>
  );
}
