import type { Metadata } from "next";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { PortfolioGallery } from "@/components/sections/PortfolioGallery";
import { PortfolioHero } from "@/components/sections/PortfolioHero";
import { SessionsWithOluworld } from "@/components/sections/SessionsWithOluworld";
import {
  getCategories,
  getHomeMedia,
  getProjectByCategoryAndSlug,
  getProjectById,
  getProjects,
  getSiteSettings,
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

export default async function PortfolioPage() {
  const [categories, projects, siteSettings, homeMedia] = await Promise.all([
    getCategories(),
    getProjects(),
    getSiteSettings(),
    getHomeMedia(),
  ]);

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

  const heroImages = [
    ...projects.map((project) => project.coverImage),
    ...categories.map((category) => category.coverImage),
    ...(homeMedia.featuredProjectCovers ?? []),
    ...(homeMedia.categoryCovers?.map((item) => item.coverImage) ?? []),
    homeMedia.heroDesktop,
    homeMedia.heroMobile,
    homeMedia.aboutImage,
  ].filter(
    (image): image is NonNullable<typeof image> =>
      Boolean(image?.asset?._id || image?.asset?.url),
  );

  return (
    <>
      <PortfolioHero
        title="Portfolio"
        description={siteSettings?.tagline}
        images={heroImages}
      />
      <PortfolioGallery
        title="Selected works"
        projects={projects}
        categories={categories}
      />
      <SessionsWithOluworld
        category={sessionsCategory}
        projects={sessionsSourceProject ? [sessionsSourceProject] : sessionProjects}
      />
      <ClosingCta siteSettings={siteSettings} />
    </>
  );
}

