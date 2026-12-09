import type { ProjectSummary } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";
import { ProjectCard } from "./ProjectCard";

type ProjectGridProps = {
  projects?: ProjectSummary[] | null;
  emptyMessage?: string;
  className?: string;
};

export function ProjectGrid({
  projects,
  emptyMessage = "No projects have been published yet.",
  className,
}: ProjectGridProps) {
  const visibleProjects = (projects ?? []).flatMap((project) => {
    if (!project.slug || !project.title) return [];
    return [project];
  });

  if (visibleProjects.length === 0) {
    return <p className="text-stone text-sm">{emptyMessage}</p>;
  }

  return (
    <div
      className={cn(
        "grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {visibleProjects.map((project, index) => (
        <ProjectCard
          key={project._id ?? project.slug}
          project={project}
          priority={index < 3}
        />
      ))}
    </div>
  );
}
