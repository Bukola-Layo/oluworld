import { defineQuery } from "next-sanity";
import {
  galleryImageItemFragment,
  galleryVideoItemFragment,
  imageFragment,
  publishedFilter,
} from "./fragments";

export const homeMediaQuery = defineQuery(`{
  "heroDesktop": *[_type == "homePage" && ${publishedFilter}][0].hero.desktopImage${imageFragment},
  "heroMobile": *[_type == "homePage" && ${publishedFilter}][0].hero.mobileImage${imageFragment},
  "featuredProjectCovers": *[_type == "project" && ${publishedFilter} && featured == true] | order(order asc, _createdAt desc)[0...6].coverImage${imageFragment},
  "categoryCovers": *[_type == "category" && ${publishedFilter}] | order(order asc, title asc)[0...5]{
    "slug": slug.current,
    coverImage${imageFragment}
  },
  "aboutImage": *[_type == "homePage" && ${publishedFilter}][0].aboutPreviewImage${imageFragment}
}`);

export const categoryMediaQuery = defineQuery(`*[_type == "category" && ${publishedFilter}] | order(order asc, title asc){
  "slug": slug.current,
  coverImage${imageFragment}
}`);

export const projectMediaQuery = defineQuery(`*[_type == "project" && ${publishedFilter}] | order(order asc, eventDate desc, _createdAt desc){
  "slug": slug.current,
  "category": category->slug.current,
  coverImage${imageFragment}
}`);

export const projectDetailMediaQuery = defineQuery(`*[_type == "project" && ${publishedFilter} && slug.current == $slug && category->slug.current == $category][0]{
  coverImage${imageFragment},
  "gallery": coalesce(gallery[]${galleryImageItemFragment}, []) + coalesce(galleryVideos[]${galleryVideoItemFragment}, [])
}`);
