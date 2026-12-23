import { defineQuery } from "next-sanity";
import {
  publishedFilter,
  testimonialFragment,
} from "./fragments";

export const testimonialsQuery = defineQuery(`*[_type == "testimonial" && ${publishedFilter} && visible != false] | order(order asc, _createdAt desc)${testimonialFragment}`);

export const featuredTestimonialsQuery = defineQuery(`*[_type == "testimonial" && ${publishedFilter} && visible != false && featured == true] | order(order asc, _createdAt desc)[0...6]${testimonialFragment}`);
