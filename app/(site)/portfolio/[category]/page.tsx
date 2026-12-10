import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTracker } from "@/components/analytics/ViewTracker";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import { CategoryNav } from "@/components/portfolio/CategoryNav";
import { ProjectGrid } from "@/components/portfolio/ProjectGrid";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getCategories,
  getCategoryBySlug,
  getProjects,
  getSiteSettings,
} from "@/lib/sanity/data";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getSiteUrl } from "@/lib/utils/site";

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export async function generateStaticParams() {
  const categories = await getCategories();

  return categories.flatMap((category) =>
    category.slug ? [{ category: category.slug }] : [],
  );
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const [category, siteSettings] = await Promise.all([
    getCategoryBySlug(slug),
    getSiteSettings(),
  ]);

  if (!category) return {};

  return buildMetadata({
    title: category.title,
    description: category.description,
    image: category.coverImage,
    seo: category.seo,
    siteSettings,
    path: `/portfolio/${slug}`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: slug } = await params;
  const [category, categories, projects, siteSettings] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
    getProjects({ category: slug }),
    getSiteSettings(),
  ]);

  if (!category) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd({
          siteUrl: getSiteUrl(),
          items: [
            { name: "Home", path: "/" },
            { name: "Portfolio", path: "/portfolio" },
            { name: category.title ?? "Category", path: `/portfolio/${slug}` },
          ],
        })}
      />
      <ViewTracker
        event="category_view"
        props={{ category: slug, title: category.title ?? undefined }}
      />
      <section className="pt-16 pb-10 sm:pt-24">
        <Container>
          <h1 className="font-display text-5xl leading-none tracking-tight text-balance sm:text-7xl">
            {category.title}
          </h1>
          {category.description ? (
            <p className="text-stone mt-6 max-w-xl text-base leading-relaxed">
              {category.description}
            </p>
          ) : null}
          <CategoryNav
            categories={categories}
            activeSlug={slug}
            className="mt-10"
          />
        </Container>
      </section>
      {category.coverImage ? (
        <Container>
          <div className="bg-ash/30 relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[16/9] lg:min-h-[620px]">
            <SanityImage
              image={category.coverImage}
              alt={category.coverImage.alt ?? category.title ?? ""}
              sizes="(min-width: 1280px) 1200px, 100vw"
              fill
              priority
              objectPosition="50% 50%"
              className="object-cover object-center"
            />
          </div>
        </Container>
      ) : null}
      <section
        aria-label={`${category.title ?? "Category"} projects`}
        className="py-16 sm:py-24"
      >
        <Container>
          <ProjectGrid
            projects={projects}
            emptyMessage="No projects have been published in this category yet."
          />
        </Container>
      </section>
      <ClosingCta siteSettings={siteSettings} />
    </>
  );
}
