export const SANITY_TAGS = {
  all: "sanity",
  siteSettings: "siteSettings",
  homePage: "homePage",
  aboutPage: "aboutPage",
  project: "project",
  category: "category",
  service: "service",
  testimonial: "testimonial",
  client: "client",
  clientGallery: "clientGallery",
  article: "article",
} as const;

export function withSanityTags(...tags: string[]): string[] {
  return [SANITY_TAGS.all, ...new Set(tags)];
}
