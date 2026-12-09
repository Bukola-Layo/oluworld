import { sanityFetch } from "./client";
import { queries, SANITY_TAGS, withSanityTags } from "./queries";
import type {
  AboutPage,
  Article,
  Category,
  Client,
  GalleryItem,
  HomePage,
  Project,
  ProjectSummary,
  SanityImage,
  Service,
  SiteSettings,
  Testimonial,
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

export async function getServices(): Promise<Service[]> {
  return sanityFetch<Service[]>({
    query: queries.servicesQuery,
    tags: withSanityTags(SANITY_TAGS.service),
    fallback: [],
  });
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  return sanityFetch<Service | null>({
    query: queries.serviceBySlugQuery,
    params: { slug },
    tags: withSanityTags(SANITY_TAGS.service),
    fallback: null,
  });
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return sanityFetch<Testimonial[]>({
    query: queries.testimonialsQuery,
    tags: withSanityTags(SANITY_TAGS.testimonial),
    fallback: [],
  });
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
