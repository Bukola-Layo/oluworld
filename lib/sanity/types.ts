import type { PortableTextBlock } from "@portabletext/types";

export type { PortableTextBlock };

export type SanityImage = {
  asset?: {
    _id?: string;
    url?: string;
    path?: string;
    mimeType?: string;
    metadata?: {
      dimensions?: { width?: number; height?: number };
      lqip?: string;
    };
  } | null;
  crop?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  } | null;
  hotspot?: {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
  } | null;
  alt?: string | null;
  focalPoint?: string | null;
};

export type SanityFile = {
  asset?: {
    _id?: string;
    url?: string;
    path?: string;
    mimeType?: string;
  } | null;
};

export type Cta = {
  label?: string | null;
  href?: string | null;
  visible?: boolean | null;
};

export type Seo = {
  title?: string | null;
  description?: string | null;
  image?: SanityImage | null;
};

export type Hero = {
  mediaType?: "image" | "video" | null;
  desktopImage?: SanityImage | null;
  mobileImage?: SanityImage | null;
  streamImages?: SanityImage[] | null;
  video?: SanityFile | null;
  poster?: SanityImage | null;
  headline?: string | null;
  supportingText?: string | null;
  ctas?: Cta[] | null;
};

export type GalleryItem = {
  _key?: string;
  mediaType?: "image" | "video" | null;
  image?: SanityImage | null;
  imageAlt?: string | null;
  isDecorative?: boolean | null;
  video?: SanityFile | null;
  poster?: SanityImage | null;
  caption?: string | null;
};

export type SectionVisibility = {
  showFeaturedProjects?: boolean | null;
  showCategories?: boolean | null;
  showAboutPreview?: boolean | null;
  showServices?: boolean | null;
  showTestimonials?: boolean | null;
  showFaqs?: boolean | null;
};

export type FaqItem = {
  _key?: string;
  question?: string | null;
  answer?: string | null;
};

export type Package = {
  name?: string | null;
  description?: string | null;
  price?: string | null;
  duration?: string | null;
  visible?: boolean | null;
};

export type Highlight = {
  title?: string | null;
  description?: string | null;
};

export type SiteSettings = {
  siteName?: string | null;
  tagline?: string | null;
  contactEmail?: string | null;
  phone?: string | null;
  whatsappNumber?: string | null;
  instagramUrl?: string | null;
  instagramWeddingsUrl?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  pinterestUrl?: string | null;
  tiktokUrl?: string | null;
  youtubeUrl?: string | null;
  enquiryCta?: Cta | null;
  footerNote?: string | null;
  bookingHeading?: string | null;
  bookingDescription?: string | null;
  bookingWelcomeMessage?: string | null;
  bookingPhotographerImage?: SanityImage | null;
  bookingCalendarUrl?: string | null;
  bookingPageVisible?: boolean | null;
  defaultSeo?: Seo | null;
};

export type HomePage = {
  hero?: Hero | null;
  introHeading?: string | null;
  introBody?: string | null;
  featuredProjects?: ProjectSummary[] | null;
  featuredCategories?: Category[] | null;
  aboutPreviewHeading?: string | null;
  aboutPreviewBody?: string | null;
  aboutPreviewImage?: SanityImage | null;
  servicesIntroHeading?: string | null;
  servicesIntroBody?: string | null;
  clientGalleryHeading?: string | null;
  clientGalleryBody?: string | null;
  clientGalleryImages?: SanityImage[] | null;
  faqHeading?: string | null;
  faqIntro?: string | null;
  faqImage?: SanityImage | null;
  faqs?: FaqItem[] | null;
  finalCta?: Cta | null;
  sectionVisibility?: SectionVisibility | null;
  seo?: Seo | null;
};

export type AboutPage = {
  name?: string | null;
  portrait?: SanityImage | null;
  gallery?: SanityImage[] | null;
  introHeadline?: string | null;
  introBody?: PortableTextBlock[] | null;
  story?: PortableTextBlock[] | null;
  philosophy?: PortableTextBlock[] | null;
  highlights?: Highlight[] | null;
  clients?: Client[] | null;
  finalCta?: Cta | null;
  seo?: Seo | null;
};

export type PriceCollection = {
  _key?: string;
  label?: string | null;
  name?: string | null;
  priceNgn?: string | null;
  priceUsd?: string | null;
  note?: string | null;
  features?: string[] | null;
  image?: SanityImage | null;
  cta?: Cta | null;
};

export type PriceRow = {
  _key?: string;
  service?: string | null;
  priceNgn?: string | null;
  priceUsd?: string | null;
};

export type PriceDetail = {
  _key?: string;
  title?: string | null;
  description?: string | null;
};

export type PricePackagePage = {
  title?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  location?: string | null;
  heroImage?: SanityImage | null;
  heroCta?: Cta | null;
  collectionsEyebrow?: string | null;
  collectionsHeading?: string | null;
  collectionsIntro?: string | null;
  collections?: PriceCollection[] | null;
  motionEyebrow?: string | null;
  motionHeading?: string | null;
  motionItems?: PriceDetail[] | null;
  motionNote?: string | null;
  motionCta?: Cta | null;
  enhancementsEyebrow?: string | null;
  enhancementsHeading?: string | null;
  enhancements?: PriceRow[] | null;
  printsHeading?: string | null;
  prints?: PriceRow[] | null;
  enhancementsNote?: string | null;
  galleryHeading?: string | null;
  galleryImages?: SanityImage[] | null;
  termsEyebrow?: string | null;
  termsHeading?: string | null;
  bookingProcess?: string | null;
  bookingTerms?: string | null;
  deliveryHeading?: string | null;
  deliveryRows?: PriceDetail[] | null;
  deliveryNote?: string | null;
  faqHeading?: string | null;
  faqs?: FaqItem[] | null;
  finalEyebrow?: string | null;
  finalHeading?: string | null;
  finalCta?: Cta | null;
  contactLinks?: Cta[] | null;
  currencyNote?: string | null;
  seo?: Seo | null;
};

export type Category = {
  _id?: string;
  title?: string | null;
  slug?: string | null;
  description?: string | null;
  coverImage?: SanityImage | null;
  order?: number | null;
  seo?: Seo | null;
};

export type CategoryReference = Pick<Category, "title" | "slug">;

export type ProjectSummary = {
  _id?: string;
  title?: string | null;
  slug?: string | null;
  summary?: string | null;
  coverImage?: SanityImage | null;
  category?: CategoryReference | null;
  featured?: boolean | null;
  date?: string | null;
};

export type WorkImage = {
  _key: string;
  image?: SanityImage | null;
  alt?: string | null;
  category?: CategoryReference | null;
  projectTitle?: string | null;
  projectSlug?: string | null;
};

export type Project = ProjectSummary & {
  clientName?: string | null;
  location?: string | null;
  story?: PortableTextBlock[] | null;
  gallery?: GalleryItem[] | null;
  relatedProjects?: ProjectSummary[] | null;
  order?: number | null;
  seo?: Seo | null;
};

export type Service = {
  _id?: string;
  title?: string | null;
  slug?: string | null;
  summary?: string | null;
  description?: PortableTextBlock[] | null;
  coverImage?: SanityImage | null;
  gallery?: GalleryItem[] | null;
  packages?: Package[] | null;
  cta?: Cta | null;
  visible?: boolean | null;
  order?: number | null;
  seo?: Seo | null;
};

export type Testimonial = {
  _id?: string;
  quote?: string | null;
  clientName?: string | null;
  role?: string | null;
  company?: string | null;
  source?: string | null;
  relatedProject?: Pick<ProjectSummary, "_id" | "title" | "slug"> | null;
  image?: SanityImage | null;
  rating?: number | null;
  featured?: boolean | null;
  visible?: boolean | null;
  order?: number | null;
};

export type ClientGalleryStatus = "draft" | "published" | "archived";

export type ClientGalleryImage = {
  _key?: string;
  asset?: SanityImage["asset"];
  alt?: string | null;
  isDecorative?: boolean | null;
  hotspot?: SanityImage["hotspot"];
  crop?: SanityImage["crop"];
};

export type ClientGalleryCategory = {
  _key?: string;
  name?: string | null;
  slug?: string | null;
  coverImage?: SanityImage | null;
  description?: string | null;
  images?: ClientGalleryImage[] | null;
};

export type ClientGalleryAccessRecord = {
  _id: string;
  title?: string | null;
  slug?: string | null;
  status?: ClientGalleryStatus | null;
  expiryDate?: string | null;
  accessCode?: string | null;
};

export type ClientGallery = {
  _id: string;
  clientName?: string | null;
  title?: string | null;
  slug?: string | null;
  introduction?: string | null;
  coverImage?: SanityImage | null;
  galleryCategories?: ClientGalleryCategory[] | null;
  images?: ClientGalleryImage[] | null;
  eventDate?: string | null;
  allowImageDownloads?: boolean | null;
  allowZipDownloads?: boolean | null;
  expiryDate?: string | null;
  status?: ClientGalleryStatus | null;
};

export type Client = {
  _id?: string;
  name?: string | null;
  logo?: SanityImage | null;
  websiteUrl?: string | null;
  visible?: boolean | null;
  order?: number | null;
};

export type Article = {
  _id?: string;
  title?: string | null;
  slug?: string | null;
  summary?: string | null;
  coverImage?: SanityImage | null;
  body?: PortableTextBlock[] | null;
  category?: string | null;
  author?: string | null;
  publishedAt?: string | null;
  relatedProject?: Pick<ProjectSummary, "_id" | "title" | "slug"> | null;
  featured?: boolean | null;
  visible?: boolean | null;
  seo?: Seo | null;
};
