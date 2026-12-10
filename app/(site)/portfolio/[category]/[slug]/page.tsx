import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTracker } from "@/components/analytics/ViewTracker";
import { PortableTextContent } from "@/components/content/PortableText";
import { Gallery } from "@/components/gallery/Gallery";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import { ProjectGrid } from "@/components/portfolio/ProjectGrid";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getProjectByCategoryAndSlug,
  getProjects,
  getRelatedProjects,
  getSiteSettings,
} from "@/lib/sanity/data";
import { breadcrumbJsonLd, projectJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils/format";
import { getSiteUrl } from "@/lib/utils/site";

type ProjectPageProps = {
  params: Promise<{ category: string; slug: string }>;
};

export async function generateStaticParams() {
  const projects = await getProjects();

  return projects.flatMap((project) =>
    project.category?.slug && project.slug
      ? [{ category: project.category.slug, slug: project.slug }]
      : [],
  );
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const [project, siteSettings] = await Promise.all([
    getProjectByCategoryAndSlug({ category, slug }),
    getSiteSettings(),
  ]);

  if (!project) return {};

  return buildMetadata({
    title: project.title,
    description: project.summary,
    image: project.coverImage,
    seo: project.seo,
    siteSettings,
    path: `/portfolio/${category}/${slug}`,
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { category, slug } = await params;
  const [project, siteSettings] = await Promise.all([
    getProjectByCategoryAndSlug({ category, slug }),
    getSiteSettings(),
  ]);

  if (!project) notFound();

  const selectedRelatedProjects = (project.relatedProjects ?? []).filter(
    (relatedProject) => relatedProject.slug && relatedProject.category?.slug,
  );
  const relatedProjects =
    selectedRelatedProjects.length > 0
      ? selectedRelatedProjects
      : await getRelatedProjects({ slug, category });
  const displayDate = formatDate(project.date);
  const siteUrl = getSiteUrl();
  const path = `/portfolio/${category}/${slug}`;

  return (
    <>
      <JsonLd data={projectJsonLd({ siteUrl, project, path })} />
      <JsonLd
        data={breadcrumbJsonLd({
          siteUrl,
          items: [
            { name: "Home", path: "/" },
            { name: "Portfolio", path: "/portfolio" },
            ...(project.category?.title
              ? [
                  {
                    name: project.category.title,
                    path: `/portfolio/${project.category.slug ?? category}`,
                  },
                ]
              : []),
            { name: project.title ?? "Project", path },
          ],
        })}
      />
      <ViewTracker
        event="project_view"
        props={{
          slug,
          category,
          title: project.title ?? undefined,
        }}
      />
      <article>
        <Container className="pt-16 pb-10 sm:pt-24">
          {project.category?.slug && project.category.title ? (
            <Link
              href={`/portfolio/${project.category.slug}`}
              className="text-stone hover:text-fg text-xs tracking-[0.16em] uppercase transition-colors"
            >
              {project.category.title}
            </Link>
          ) : null}
          <h1 className="font-display mt-4 max-w-4xl text-5xl leading-[0.95] tracking-tight text-balance sm:text-7xl">
            {project.title}
          </h1>
          {project.summary ? (
            <p className="text-stone mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
              {project.summary}
            </p>
          ) : null}
          {project.clientName || project.location || displayDate ? (
            <dl className="border-ash/60 mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t pt-6">
              {project.clientName ? (
                <div>
                  <dt className="text-stone text-xs tracking-[0.16em] uppercase">
                    Client
                  </dt>
                  <dd className="mt-1 text-sm">{project.clientName}</dd>
                </div>
              ) : null}
              {project.location ? (
                <div>
                  <dt className="text-stone text-xs tracking-[0.16em] uppercase">
                    Location
                  </dt>
                  <dd className="mt-1 text-sm">{project.location}</dd>
                </div>
              ) : null}
              {displayDate ? (
                <div>
                  <dt className="text-stone text-xs tracking-[0.16em] uppercase">
                    Date
                  </dt>
                  <dd className="mt-1 text-sm">
                    <time dateTime={project.date ?? undefined}>
                      {displayDate}
                    </time>
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </Container>
        {project.coverImage ? (
          <div className="bg-ash/30 relative h-[62vh] max-h-[920px] min-h-[360px] w-full overflow-hidden sm:h-[78vh] lg:h-[84vh]">
            <SanityImage
              image={project.coverImage}
              alt={project.coverImage.alt ?? project.title ?? ""}
              sizes="100vw"
              fill
              priority
              objectPosition="50% 50%"
              className="object-cover object-center"
            />
          </div>
        ) : null}
        {project.story?.length ? (
          <Container className="py-16 sm:py-24">
            <div className="mx-auto max-w-2xl">
              <PortableTextContent value={project.story} />
            </div>
          </Container>
        ) : null}
        {project.gallery?.length ? (
          <section aria-label="Project gallery" className="pb-20 sm:pb-28">
            <Container>
              <Gallery items={project.gallery} ariaLabel="Project gallery" />
            </Container>
          </section>
        ) : null}
      </article>
      {relatedProjects.length > 0 ? (
        <section
          aria-labelledby="related-projects-heading"
          className="border-ash/60 border-t py-20 sm:py-28"
        >
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2
                id="related-projects-heading"
                className="font-display text-3xl leading-tight tracking-tight sm:text-4xl"
              >
                More {project.category?.title ?? "projects"}
              </h2>
              {project.category?.slug ? (
                <Link
                  href={`/portfolio/${project.category.slug}`}
                  className="text-stone hover:text-fg text-sm transition-colors"
                >
                  View the category
                </Link>
              ) : null}
            </div>
            <ProjectGrid projects={relatedProjects} className="mt-10" />
          </Container>
        </section>
      ) : null}
      <ClosingCta siteSettings={siteSettings} />
    </>
  );
}
