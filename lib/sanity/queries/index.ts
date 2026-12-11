import {
  articleBySlugQuery,
  articlesQuery,
  featuredArticlesQuery,
} from "./articles";
import {
  clientGalleryByCodeQuery,
  clientGalleryBySlugQuery,
} from "./client-gallery";
import * as fragments from "./fragments";
import {
  categoriesQuery,
  categoryBySlugQuery,
  featuredProjectsQuery,
  projectByIdQuery,
  projectBySlugQuery,
  projectByCategoryAndSlugQuery,
  projectsQuery,
  relatedProjectsQuery,
  workImagesQuery,
} from "./portfolio";
import {
  categoryMediaQuery,
  homeMediaQuery,
  projectDetailMediaQuery,
  projectMediaQuery,
} from "./media";
import { serviceBySlugQuery, servicesQuery } from "./services";
import { aboutPageQuery, homePageQuery, siteSettingsQuery } from "./site";
import {
  clientsQuery,
  featuredTestimonialsQuery,
  testimonialsQuery,
} from "./social-proof";

export * from "./tags";
export { fragments };

export const queries = {
  siteSettingsQuery,
  homePageQuery,
  homeMediaQuery,
  aboutPageQuery,
  categoriesQuery,
  categoryBySlugQuery,
  projectsQuery,
  workImagesQuery,
  projectMediaQuery,
  projectDetailMediaQuery,
  categoryMediaQuery,
  featuredProjectsQuery,
  projectByIdQuery,
  projectBySlugQuery,
  projectByCategoryAndSlugQuery,
  relatedProjectsQuery,
  servicesQuery,
  serviceBySlugQuery,
  clientGalleryByCodeQuery,
  clientGalleryBySlugQuery,
  testimonialsQuery,
  featuredTestimonialsQuery,
  clientsQuery,
  articlesQuery,
  featuredArticlesQuery,
  articleBySlugQuery,
};
