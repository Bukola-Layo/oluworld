import { defineQuery } from "next-sanity";
import { publishedFilter, serviceFragment } from "./fragments";

export const servicesQuery = defineQuery(`*[_type == "service" && ${publishedFilter} && visible != false] | order(order asc, title asc)${serviceFragment}`);

export const serviceBySlugQuery = defineQuery(`*[_type == "service" && ${publishedFilter} && visible != false && slug.current == $slug][0]${serviceFragment}`);
