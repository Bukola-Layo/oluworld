import { defineQuery } from "next-sanity";
import {
  categoryFragment,
  ctaFragment,
  faqItemFragment,
  highlightFragment,
  heroFragment,
  imageFragment,
  projectSummaryFragment,
  publishedFilter,
  sectionVisibilityFragment,
  seoFragment,
  clientFragment,
} from "./fragments";

export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings" && ${publishedFilter}][0]{
  siteName,
  tagline,
  contactEmail,
  phone,
  whatsappNumber,
  instagramUrl,
  facebookUrl,
  youtubeUrl,
  enquiryCta${ctaFragment},
  footerNote,
  bookingHeading,
  bookingDescription,
  bookingWelcomeMessage,
  bookingPhotographerImage${imageFragment},
  bookingCalendarUrl,
  bookingPageVisible,
  defaultSeo${seoFragment}
}`);

export const homePageQuery = defineQuery(`*[_type == "homePage" && ${publishedFilter}][0]{
  "hero": hero${heroFragment},
  introHeading,
  introBody,
  featuredProjects[]->${projectSummaryFragment},
  featuredCategories[]->${categoryFragment},
  aboutPreviewHeading,
  aboutPreviewBody,
  aboutPreviewImage${imageFragment},
  servicesIntroHeading,
  servicesIntroBody,
  clientGalleryHeading,
  clientGalleryBody,
  clientGalleryImages[]${imageFragment},
  faqHeading,
  faqIntro,
  faqImage${imageFragment},
  faqs[]${faqItemFragment},
  finalCta${ctaFragment},
  sectionVisibility${sectionVisibilityFragment},
  seo${seoFragment}
}`);

export const aboutPageQuery = defineQuery(`*[_type == "aboutPage" && ${publishedFilter}][0]{
  name,
  portrait${imageFragment},
  gallery[]${imageFragment},
  introHeadline,
  introBody,
  story,
  philosophy,
  highlights[]${highlightFragment},
  clients[]->${clientFragment},
  finalCta${ctaFragment},
  seo${seoFragment}
}`);
