import { aboutPageType } from "./documents/about-page";
import { articleType } from "./documents/article";
import { categoryType } from "./documents/category";
import { clientType } from "./documents/client";
import { clientGalleryType } from "./documents/client-gallery";
import { homePageType } from "./documents/home-page";
import { projectType } from "./documents/project";
import { serviceType } from "./documents/service";
import { siteSettingsType } from "./documents/site-settings";
import { testimonialType } from "./documents/testimonial";
import { ctaType } from "./objects/cta";
import { faqItemType } from "./objects/faq-item";
import { galleryVideoType } from "./objects/gallery-video";
import { highlightType } from "./objects/highlight";
import { heroType } from "./objects/hero";
import { packageType } from "./objects/package";
import { sectionVisibilityType } from "./objects/section-visibility";
import { seoType } from "./objects/seo";

export const schemaTypes = [
  siteSettingsType,
  homePageType,
  aboutPageType,
  categoryType,
  projectType,
  serviceType,
  clientGalleryType,
  testimonialType,
  clientType,
  articleType,
  heroType,
  galleryVideoType,
  ctaType,
  faqItemType,
  seoType,
  packageType,
  highlightType,
  sectionVisibilityType,
];
