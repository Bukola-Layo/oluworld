import { defineQuery } from "next-sanity";

export const publishedFilter = defineQuery(`!(_id in path("drafts.**"))`);

export const imageFragment = defineQuery(`{
  asset->{_id, url, path, mimeType, metadata{dimensions, lqip}},
  crop,
  hotspot,
  alt,
  focalPoint
}`);

export const fileFragment = defineQuery(`{
  asset->{_id, url, path, mimeType}
}`);

export const seoFragment = defineQuery(`{
  title,
  description,
  image${imageFragment}
}`);

export const ctaFragment = defineQuery(`{
  label,
  href,
  visible
}`);

export const heroFragment = defineQuery(`{
  mediaType,
  desktopImage${imageFragment},
  mobileImage${imageFragment},
  streamImages[]${imageFragment},
  video${fileFragment},
  poster${imageFragment},
  headline,
  supportingText,
  ctas[]${ctaFragment}
}`);

export const galleryImageItemFragment = defineQuery(`{
  _key,
  "mediaType": "image",
  "image": @${imageFragment},
  "imageAlt": alt,
  isDecorative,
  caption
}`);

export const galleryVideoItemFragment = defineQuery(`{
  _key,
  "mediaType": "video",
  video${fileFragment},
  poster${imageFragment},
  caption
}`);

export const sectionVisibilityFragment = defineQuery(`{
  showFeaturedProjects,
  showCategories,
  showAboutPreview,
  showServices,
  showTestimonials,
  showFaqs
}`);

export const faqItemFragment = defineQuery(`{
  _key,
  question,
  answer
}`);

export const packageFragment = defineQuery(`{
  name,
  description,
  price,
  duration,
  visible
}`);

export const priceCollectionFragment = defineQuery(`{
  _key,
  label,
  name,
  priceNgn,
  priceUsd,
  note,
  features,
  image${imageFragment},
  cta${ctaFragment}
}`);

export const priceRowFragment = defineQuery(`{
  _key,
  service,
  priceNgn,
  priceUsd
}`);

export const priceDetailFragment = defineQuery(`{
  _key,
  title,
  description
}`);

export const highlightFragment = defineQuery(`{
  title,
  description
}`);

export const categoryFragment = defineQuery(`{
  _id,
  title,
  "slug": slug.current,
  description,
  coverImage${imageFragment},
  order,
  seo${seoFragment}
}`);

export const projectSummaryFragment = defineQuery(`{
  _id,
  title,
  "slug": slug.current,
  summary,
  coverImage${imageFragment},
  "category": category->{title, "slug": slug.current},
  featured,
  "date": eventDate
}`);

export const projectFragment = defineQuery(`{
  _id,
  title,
  "slug": slug.current,
  summary,
  coverImage${imageFragment},
  "category": category->{title, "slug": slug.current},
  clientName,
  location,
  "date": eventDate,
  featured,
  story,
  "gallery": coalesce(gallery[]${galleryImageItemFragment}, []) + coalesce(galleryVideos[]${galleryVideoItemFragment}, []),
  relatedProjects[]->${projectSummaryFragment},
  order,
  seo${seoFragment}
}`);

export const serviceFragment = defineQuery(`{
  _id,
  title,
  "slug": slug.current,
  summary,
  description,
  "coverImage": coalesce(
    coverImage,
    *[_type == "project" && ${publishedFilter} && category->slug.current == ^.slug.current] | order(order asc, eventDate desc, _createdAt desc)[0].coverImage,
    *[_type == "category" && ${publishedFilter} && slug.current == ^.slug.current][0].coverImage
  )${imageFragment},
  "gallery": select(
    count(gallery) > 0 || count(galleryVideos) > 0 => (
      coalesce(gallery[]${galleryImageItemFragment}, []) + coalesce(galleryVideos[]${galleryVideoItemFragment}, [])
    ),
    coalesce(
      *[_type == "project" && ${publishedFilter} && category->slug.current == ^.slug.current] | order(order asc, eventDate desc, _createdAt desc)[0].gallery[]${galleryImageItemFragment},
      []
    ) + coalesce(
      *[_type == "project" && ${publishedFilter} && category->slug.current == ^.slug.current] | order(order asc, eventDate desc, _createdAt desc)[0].galleryVideos[]${galleryVideoItemFragment},
      []
    )
  ),
  packages[]${packageFragment},
  cta${ctaFragment},
  visible,
  order,
  seo${seoFragment}
}`);

export const testimonialFragment = defineQuery(`{
  _id,
  quote,
  clientName,
  role,
  company,
  source,
  "relatedProject": relatedProject->{_id, title, "slug": slug.current},
  image${imageFragment},
  rating,
  featured,
  visible,
  order
}`);

export const clientFragment = defineQuery(`{
  _id,
  name,
  logo${imageFragment},
  websiteUrl,
  visible,
  order
}`);

export const articleFragment = defineQuery(`{
  _id,
  title,
  "slug": slug.current,
  summary,
  coverImage${imageFragment},
  body,
  category,
  author,
  publishedAt,
  "relatedProject": relatedProject->{_id, title, "slug": slug.current},
  featured,
  visible,
  seo${seoFragment}
}`);
