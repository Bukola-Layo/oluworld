import type { ProjectSummary } from "@/lib/sanity/types";
import {
  PortfolioScrollGrid,
  type PortfolioScrollGridImage,
} from "./PortfolioScrollGrid";

type FeaturedWorkProps = {
  title: string;
  description?: string | null;
  projects?: ProjectSummary[] | null;
  className?: string;
};

export function FeaturedWork({
  title,
  description,
  projects,
  className,
}: FeaturedWorkProps) {
  const images: PortfolioScrollGridImage[] = (projects ?? []).flatMap(
    (project) => {
      const cover = project.coverImage;

      if (!project.slug || !cover || (!cover.asset?._id && !cover.asset?.url)) {
        return [];
      }

      return [
        {
          key: project._id ?? project.slug,
          image: cover,
          alt: cover.alt ?? project.title ?? "",
          href: project.category?.slug
            ? `/portfolio/${project.category.slug}/${project.slug}`
            : "/portfolio",
        },
      ];
    },
  );

  if (images.length === 0) return null;

  return (
    <PortfolioScrollGrid
      title={title}
      description={description}
      images={images}
      rows={4}
      className={className}
    />
  );
}
