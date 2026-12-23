import type { MetadataRoute } from "next";
import {
  getCategories,
  getProjects,
  getServices,
} from "@/lib/sanity/data";
import { getSiteUrl } from "@/lib/utils/site";

const STATIC_PATHS: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/portfolio", changeFrequency: "weekly", priority: 0.9 },
  { path: "/services", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/price-package", changeFrequency: "monthly", priority: 0.8 },
  { path: "/book-a-session", changeFrequency: "monthly", priority: 0.8 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [categories, projects, services] = await Promise.all([
    getCategories(),
    getProjects(),
    getServices(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((entry) => ({
    url: `${siteUrl}${entry.path === "/" ? "" : entry.path}`,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.flatMap(
    (category) =>
      category.slug
        ? [
            {
              url: `${siteUrl}/portfolio/${category.slug}`,
              changeFrequency: "weekly" as const,
              priority: 0.7,
            },
          ]
        : [],
  );

  const projectEntries: MetadataRoute.Sitemap = projects.flatMap((project) =>
    project.category?.slug && project.slug
      ? [
          {
            url: `${siteUrl}/portfolio/${project.category.slug}/${project.slug}`,
            changeFrequency: "monthly" as const,
            priority: 0.6,
          },
        ]
      : [],
  );

  const serviceEntries: MetadataRoute.Sitemap = services.flatMap((service) =>
    service.slug
      ? [
          {
            url: `${siteUrl}/services/${service.slug}`,
            changeFrequency: "monthly" as const,
            priority: 0.7,
          },
        ]
      : [],
  );

  return [
    ...staticEntries,
    ...categoryEntries,
    ...projectEntries,
    ...serviceEntries,
  ];
}
