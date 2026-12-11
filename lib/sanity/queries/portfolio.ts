import { defineQuery } from "next-sanity";
import {
  categoryFragment,
  galleryImageItemFragment,
  imageFragment,
  projectFragment,
  projectSummaryFragment,
  publishedFilter,
} from "./fragments";

export const categoriesQuery = defineQuery(
  `*[_type == "category" && ${publishedFilter}] | order(order asc, title asc)${categoryFragment}`,
);

export const categoryBySlugQuery = defineQuery(
  `*[_type == "category" && ${publishedFilter} && slug.current == $slug][0]${categoryFragment}`,
);

export const projectsQuery = defineQuery(
  `*[_type == "project" && ${publishedFilter} && ($category == "" || category->slug.current == $category)] | order(order asc, eventDate desc, _createdAt desc)${projectSummaryFragment}`,
);

export const featuredProjectsQuery = defineQuery(
  `*[_type == "project" && ${publishedFilter} && featured == true] | order(order asc, _createdAt desc)[0...12]${projectSummaryFragment}`,
);

export const workImagesQuery = defineQuery(
  `*[_type == "project" && ${publishedFilter}] | order(order asc, eventDate desc, _createdAt desc){
    _id,
    title,
    "slug": slug.current,
    "category": category->{title, "slug": slug.current},
    coverImage${imageFragment},
    "gallery": coalesce(gallery[]${galleryImageItemFragment}, [])
  }`,
);

export const projectBySlugQuery = defineQuery(
  `*[_type == "project" && ${publishedFilter} && slug.current == $slug][0]${projectFragment}`,
);

export const projectByCategoryAndSlugQuery = defineQuery(
  `*[_type == "project" && ${publishedFilter} && slug.current == $slug && category->slug.current == $category][0]${projectFragment}`,
);

export const relatedProjectsQuery = defineQuery(
  `*[_type == "project" && ${publishedFilter} && slug.current != $slug && category->slug.current == $category] | order(order asc, _createdAt desc)[0...3]${projectSummaryFragment}`,
);

export const projectByIdQuery = defineQuery(
  `*[_type == "project" && ${publishedFilter} && _id == $id][0]${projectFragment}`,
);
