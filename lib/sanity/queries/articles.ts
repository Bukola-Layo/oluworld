import { defineQuery } from "next-sanity";
import { articleFragment, publishedFilter } from "./fragments";

export const articlesQuery = defineQuery(`*[_type == "article" && ${publishedFilter} && visible != false] | order(publishedAt desc)${articleFragment}`);

export const featuredArticlesQuery = defineQuery(`*[_type == "article" && ${publishedFilter} && visible != false && featured == true] | order(publishedAt desc)[0...3]${articleFragment}`);

export const articleBySlugQuery = defineQuery(`*[_type == "article" && ${publishedFilter} && visible != false && slug.current == $slug][0]${articleFragment}`);
