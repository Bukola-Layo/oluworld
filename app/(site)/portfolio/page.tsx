import type { Metadata } from "next";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PortfolioWork } from "@/components/sections/PortfolioWork";
import { SessionsWithOluworld } from "@/components/sections/SessionsWithOluworld";
import {
  getCategories,
  getProjectByCategoryAndSlug,
  getProjectById,
  getProjects,
  getSiteSettings,
  getWorkImages,
} from "@/lib/sanity/data";
import { buildMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();

  return buildMetadata({
    title: "Portfolio",
    siteSettings,
    path: "/portfolio",
  });
}

type PortfolioPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PortfolioPage({ searchParams }: PortfolioPageProps) {
  const [categories, workImages, siteSettings, params] = await Promise.all([
    getCategories(),
    getWorkImages(),
    getSiteSettings(),
    searchParams,
  ]);

  const requestedCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const initialCategory =
    requestedCategory &&
    categories.some((category) => category.slug === requestedCategory)
      ? requestedCategory
      : null;

  const sessionsCategory = categories.find((category) => {
    const slug = category.slug?.toLowerCase() ?? "";
    const title = category.title?.toLowerCase() ?? "";
    return (
      slug === "sessions-with-oluworld" ||
      slug === "sessions-to-oluworld" ||
      (title.includes("session") && title.includes("oluworld"))
    );
  });

  const sessionProjectSummaries = sessionsCategory?.slug
    ? await getProjects({ category: sessionsCategory.slug })
    : [];

  const sessionProjects = (
    await Promise.all(
      sessionProjectSummaries.slice(0, 4).map((project) => {
        const category = project.category?.slug ?? sessionsCategory?.slug;
        const slug = project.slug;
        if (!category || !slug) return Promise.resolve(null);
        return getProjectByCategoryAndSlug({ category, slug });
      }),
    )
  ).filter((project): project is NonNullable<typeof project> => Boolean(project));

  const sessionsSourceProject =
    (await getProjectById("project-a-day-entirely-yours")) ??
    sessionProjects[0] ??
    null;

  return (
    <>
      <PortfolioWork
        key={initialCategory ?? "all"}
        description={siteSettings?.tagline}
        images={workImages}
        categories={categories}
        initialCategory={initialCategory}
      />
      <SessionsWithOluworld
        category={sessionsCategory}
        projects={sessionsSourceProject ? [sessionsSourceProject] : sessionProjects}
      />
      <ClosingCta siteSettings={siteSettings} />
    </>
  );
}
