export const SANITY_TAGS = {
  all: "sanity",
  siteSettings: "siteSettings",
  homePage: "homePage",
  aboutPage: "aboutPage",
  pricePackagePage: "pricePackagePage",
  project: "project",
  category: "category",
  service: "service",
  testimonial: "testimonial",
  clientGallery: "clientGallery",
} as const;

export function withSanityTags(...tags: string[]): string[] {
  return [SANITY_TAGS.all, ...new Set(tags)];
}
