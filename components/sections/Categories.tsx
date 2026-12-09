import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import type { Category } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type CategoriesSectionProps = {
  categories?: Category[] | null;
  className?: string;
};

export function CategoriesSection({
  categories,
  className,
}: CategoriesSectionProps) {
  const visibleCategories = (categories ?? []).flatMap((category) => {
    if (!category.slug || !category.title) return [];
    return [category];
  });

  if (visibleCategories.length === 0) return null;

  return (
    <section
      aria-labelledby="categories-heading"
      className={cn("py-20 sm:py-28", className)}
    >
      <Container>
        <h2 id="categories-heading" className="sr-only">
          Portfolio categories
        </h2>
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCategories.map((category, index) => (
            <Link
              key={category._id ?? category.slug}
              href={`/portfolio/${category.slug}`}
              className={cn("group block", index % 2 === 1 && "lg:mt-16")}
            >
              <div className="bg-ash/30 relative aspect-[3/4] overflow-hidden">
                <SanityImage
                  image={category.coverImage}
                  alt={category.coverImage?.alt ?? category.title ?? ""}
                  sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
                  fill
                  className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
                />
              </div>
              <h3 className="font-display mt-4 text-2xl leading-tight">
                {category.title}
              </h3>
              {category.description ? (
                <p className="text-stone mt-2 line-clamp-2 text-sm leading-relaxed">
                  {category.description}
                </p>
              ) : null}
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
