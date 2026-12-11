import { ADDITIONAL_SERVICES } from "@/lib/content/services";
import { siteContent } from "@/lib/content/site";
import { sanityFetch } from "./client";
import { queries, SANITY_TAGS, withSanityTags } from "./queries";
import type {
  AboutPage,
  Article,
  Category,
  CategoryReference,
  Client,
  GalleryItem,
  HomePage,
  Project,
  ProjectSummary,
  SanityImage,
  Service,
  SiteSettings,
  Testimonial,
  WorkImage,
} from "./types";

export type HomeMedia = {
  heroDesktop?: SanityImage | null;
  heroMobile?: SanityImage | null;
  featuredProjectCovers?: SanityImage[] | null;
  categoryCovers?:
    | Array<{ slug?: string | null; coverImage?: SanityImage | null }>
    | null;
  aboutImage?: SanityImage | null;
};

export type CategoryMedia = {
  slug?: string | null;
  coverImage?: SanityImage | null;
};

export type ProjectMedia = {
  slug?: string | null;
  category?: string | null;
  coverImage?: SanityImage | null;
};

export type ProjectDetailMedia = {
  coverImage?: SanityImage | null;
  gallery?: GalleryItem[] | null;
};

export async function getSiteSettings(): Promise<SiteSettings | null> {
  return sanityFetch<SiteSettings | null>({
    query: queries.siteSettingsQuery,
    tags: withSanityTags(SANITY_TAGS.siteSettings),
    fallback: null,
  });
}

export async function getHomePage(): Promise<HomePage | null> {
  return sanityFetch<HomePage | null>({
    query: queries.homePageQuery,
    tags: withSanityTags(
      SANITY_TAGS.homePage,
      SANITY_TAGS.project,
      SANITY_TAGS.category,
    ),
    fallback: null,
  });
}

export async function getHomeMedia(): Promise<HomeMedia> {
  return sanityFetch<HomeMedia>({
    query: queries.homeMediaQuery,
    tags: withSanityTags(
      SANITY_TAGS.homePage,
      SANITY_TAGS.project,
      SANITY_TAGS.category,
    ),
    fallback: {},
  });
}

export async function getCategoryMedia(): Promise<CategoryMedia[]> {
  return sanityFetch<CategoryMedia[]>({
    query: queries.categoryMediaQuery,
    tags: withSanityTags(SANITY_TAGS.category),
    fallback: [],
  });
}

export async function getProjectMedia(): Promise<ProjectMedia[]> {
  return sanityFetch<ProjectMedia[]>({
    query: queries.projectMediaQuery,
    tags: withSanityTags(SANITY_TAGS.project, SANITY_TAGS.category),
    fallback: [],
  });
}

export async function getProjectDetailMedia(options: {
  category: string;
  slug: string;
}): Promise<ProjectDetailMedia | null> {
  return sanityFetch<ProjectDetailMedia | null>({
    query: queries.projectDetailMediaQuery,
    params: { slug: options.slug, category: options.category },
    tags: withSanityTags(SANITY_TAGS.project, SANITY_TAGS.category),
    fallback: null,
  });
}

export async function getAboutPage(): Promise<AboutPage | null> {
  return sanityFetch<AboutPage | null>({
    query: queries.aboutPageQuery,
    tags: withSanityTags(SANITY_TAGS.aboutPage, SANITY_TAGS.client),
    fallback: null,
  });
}

export async function getCategories(): Promise<Category[]> {
  return sanityFetch<Category[]>({
    query: queries.categoriesQuery,
    tags: withSanityTags(SANITY_TAGS.category),
    fallback: [],
  });
}

export async function getCategoryBySlug(
  slug: string,
): Promise<Category | null> {
  return sanityFetch<Category | null>({
    query: queries.categoryBySlugQuery,
    params: { slug },
    tags: withSanityTags(SANITY_TAGS.category),
    fallback: null,
  });
}

export async function getProjects(
  options: { category?: string } = {},
): Promise<ProjectSummary[]> {
  return sanityFetch<ProjectSummary[]>({
    query: queries.projectsQuery,
    params: { category: options.category ?? "" },
    tags: withSanityTags(SANITY_TAGS.project, SANITY_TAGS.category),
    fallback: [],
  });
}

type WorkProjectRow = {
  _id?: string;
  title?: string | null;
  slug?: string | null;
  category?: CategoryReference | null;
  coverImage?: SanityImage | null;
  gallery?: Array<{
    _key?: string;
    image?: SanityImage | null;
    imageAlt?: string | null;
  }> | null;
};

export async function getWorkImages(): Promise<WorkImage[]> {
  const projects = await sanityFetch<WorkProjectRow[]>({
    query: queries.workImagesQuery,
    tags: withSanityTags(SANITY_TAGS.project, SANITY_TAGS.category),
    fallback: [],
  });

  const images: WorkImage[] = [];
  const seen = new Set<string>();

  for (const project of projects) {
    const category = project.category ?? null;
    const addImage = (
      image: SanityImage | null | undefined,
      key: string,
      alt?: string | null,
    ) => {
      const assetId = image?.asset?._id;
      if (!image || !assetId || seen.has(assetId)) return;
      seen.add(assetId);
      images.push({
        _key: key,
        image,
        alt: alt ?? image.alt ?? project.title ?? null,
        category,
        projectTitle: project.title ?? null,
        projectSlug: project.slug ?? null,
      });
    };

    const projectKey = project._id ?? project.slug ?? "project";
    addImage(project.coverImage, `${projectKey}-cover`, project.coverImage?.alt);
    for (const item of project.gallery ?? []) {
      addImage(
        item.image,
        `${projectKey}-${item._key ?? images.length}`,
        item.imageAlt ?? item.image?.alt,
      );
    }
  }

  return images;
}

export async function getFeaturedProjects(): Promise<ProjectSummary[]> {
  return sanityFetch<ProjectSummary[]>({
    query: queries.featuredProjectsQuery,
    tags: withSanityTags(SANITY_TAGS.project),
    fallback: [],
  });
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return sanityFetch<Project | null>({
    query: queries.projectBySlugQuery,
    params: { slug },
    tags: withSanityTags(SANITY_TAGS.project),
    fallback: null,
  });
}

export async function getProjectById(id: string): Promise<Project | null> {
  return sanityFetch<Project | null>({
    query: queries.projectByIdQuery,
    params: { id },
    tags: withSanityTags(SANITY_TAGS.project),
    fallback: null,
  });
}

export async function getProjectByCategoryAndSlug(options: {
  category: string;
  slug: string;
}): Promise<Project | null> {
  return sanityFetch<Project | null>({
    query: queries.projectByCategoryAndSlugQuery,
    params: { slug: options.slug, category: options.category },
    tags: withSanityTags(SANITY_TAGS.project, SANITY_TAGS.category),
    fallback: null,
  });
}

export async function getRelatedProjects(options: {
  slug: string;
  category: string;
}): Promise<ProjectSummary[]> {
  return sanityFetch<ProjectSummary[]>({
    query: queries.relatedProjectsQuery,
    params: { slug: options.slug, category: options.category },
    tags: withSanityTags(SANITY_TAGS.project),
    fallback: [],
  });
}

function withAdditionalServices(services: Service[]): Service[] {
  const existingSlugs = new Set(
    services.flatMap((service) => (service.slug ? [service.slug] : [])),
  );
  const extras = ADDITIONAL_SERVICES.filter(
    (service) => service.slug && !existingSlugs.has(service.slug),
  );

  return [...services, ...extras].sort(
    (a, b) =>
      (a.order ?? 100) - (b.order ?? 100) ||
      (a.title ?? "").localeCompare(b.title ?? ""),
  );
}

export async function getServices(): Promise<Service[]> {
  const services = await sanityFetch<Service[]>({
    query: queries.servicesQuery,
    tags: withSanityTags(SANITY_TAGS.service),
    fallback: [],
  });

  return withAdditionalServices(services);
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const service = await sanityFetch<Service | null>({
    query: queries.serviceBySlugQuery,
    params: { slug },
    tags: withSanityTags(SANITY_TAGS.service),
    fallback: null,
  });

  return (
    service ?? ADDITIONAL_SERVICES.find((item) => item.slug === slug) ?? null
  );
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const testimonials = await sanityFetch<Testimonial[]>({
    query: queries.testimonialsQuery,
    tags: withSanityTags(SANITY_TAGS.testimonial),
    fallback: [],
  });

  return testimonials.length > 0 ? testimonials : siteContent.testimonials;
}

export async function getFeaturedTestimonials(): Promise<Testimonial[]> {
  return sanityFetch<Testimonial[]>({
    query: queries.featuredTestimonialsQuery,
    tags: withSanityTags(SANITY_TAGS.testimonial),
    fallback: [],
  });
}

export async function getClients(): Promise<Client[]> {
  return sanityFetch<Client[]>({
    query: queries.clientsQuery,
    tags: withSanityTags(SANITY_TAGS.client),
    fallback: [],
  });
}

export async function getArticles(): Promise<Article[]> {
  return sanityFetch<Article[]>({
    query: queries.articlesQuery,
    tags: withSanityTags(SANITY_TAGS.article),
    fallback: [],
  });
}

export async function getFeaturedArticles(): Promise<Article[]> {
  return sanityFetch<Article[]>({
    query: queries.featuredArticlesQuery,
    tags: withSanityTags(SANITY_TAGS.article),
    fallback: [],
  });
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  return sanityFetch<Article | null>({
    query: queries.articleBySlugQuery,
    params: { slug },
    tags: withSanityTags(SANITY_TAGS.article),
    fallback: null,
  });
}
