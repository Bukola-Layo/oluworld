import type { PortableTextBlock } from "@portabletext/types";

import { Container } from "@/components/layout/Container";
import { AboutIntro } from "@/components/sections/AboutIntro";
import { AwardsMarquee } from "@/components/sections/AwardsMarquee";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { ClientGalleryPromo } from "@/components/sections/ClientGalleryPromo";
import { FaqSection } from "@/components/sections/FaqSection";
import { HeroSection } from "@/components/sections/Hero";
import { ScrollExpansionMedia } from "@/components/sections/ScrollExpansionMedia";
import { ServicesArcGallery } from "@/components/sections/ServicesArcGallery";
import { TestimonialsSection } from "@/components/sections/Testimonials";
import { JsonLd } from "@/components/seo/JsonLd";
import { getImageUrl } from "@/lib/sanity/image";
import {
  faqJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo/jsonld";
import { getSiteUrl } from "@/lib/utils/site";
import {
  getAboutPage,
  getCategories,
  getFeaturedTestimonials,
  getHomePage,
  getProjectByCategoryAndSlug,
  getProjectById,
  getProjects,
  getServices,
  getSiteSettings,
  getTestimonials,
} from "@/lib/sanity/data";
import type { HomePage as HomePageData, SanityImage } from "@/lib/sanity/types";

function portableTextToPlainText(blocks?: PortableTextBlock[] | null) {
  return (blocks ?? [])
    .map((block) => {
      const children = (block as { children?: Array<{ text?: string }> })
        .children;
      return Array.isArray(children)
        ? children.map((child) => child.text ?? "").join("")
        : "";
    })
    .filter(Boolean)
    .join("\n\n");
}

function getCorridorImages(homePage: HomePageData): SanityImage[] {
  const candidates: Array<SanityImage | null | undefined> = [
    ...(homePage.hero?.streamImages ?? []),
    ...(homePage.featuredProjects ?? []).map((project) => project.coverImage),
    ...(homePage.featuredCategories ?? []).map(
      (category) => category.coverImage,
    ),
    homePage.aboutPreviewImage,
  ];
  const seen = new Set<string>();
  const images: SanityImage[] = [];

  for (const image of candidates) {
    if (!image) continue;

    const id = image.asset?._id ?? image.asset?.url;
    if (!id || seen.has(id)) continue;

    seen.add(id);
    images.push(image);
  }

  return images;
}

export default async function HomePage() {
  const [homePage, siteSettings, services, testimonials, featuredTestimonials, aboutPage, projects, categories] =
    await Promise.all([
      getHomePage(),
      getSiteSettings(),
      getServices(),
      getTestimonials(),
      getFeaturedTestimonials(),
      getAboutPage(),
      getProjects(),
      getCategories(),
    ]);
  const visibleTestimonials = testimonials.length > 0 ? testimonials : featuredTestimonials;

  if (!homePage) {
    return (
      <section className="flex min-h-[60vh] items-center py-24">
        <Container>
          <h1 className="font-display text-5xl tracking-tight">
            {siteSettings?.siteName ?? "Oluworld Photography"}
          </h1>
          <p className="text-stone mt-6 max-w-prose">
            Homepage content has not been published in Sanity yet.
          </p>
        </Container>
      </section>
    );
  }

  const visibility = homePage.sectionVisibility;
  const corridorImages = getCorridorImages(homePage);

  const hero = homePage.hero;
  const aboutHeading = homePage.aboutPreviewHeading ?? aboutPage?.introHeadline;
  const aboutBody =
    homePage.aboutPreviewBody || portableTextToPlainText(aboutPage?.introBody);
  const aboutDeckItems = corridorImages.slice(0, 6).map((image, index) => {
    const service = services?.[index];
    return {
      key: image.asset?._id ?? image.asset?.url ?? `about-deck-${index}`,
      image,
      title:
        service?.title ??
        image.alt ??
        `Plate ${String(index + 1).padStart(2, "0")}`,
      note: service?.summary ?? null,
    };
  });

  const sessionsCategory = categories.find((category) => {
    const slug = category.slug?.toLowerCase() ?? "";
    const title = category.title?.toLowerCase() ?? "";
    return (
      slug === "sessions-with-oluworld" ||
      slug === "sessions-to-oluworld" ||
      (title.includes("session") && title.includes("oluworld"))
    );
  });
  const sessionProjectSummaries = sessionsCategory?.slug
    ? await getProjects({ category: sessionsCategory.slug })
    : [];
  const sessionProjects = (
    await Promise.all(
      sessionProjectSummaries.slice(0, 4).map((project) => {
        const category = project.category?.slug ?? sessionsCategory?.slug;
        const slug = project.slug;
        if (!category || !slug) return Promise.resolve(null);
        return getProjectByCategoryAndSlug({ category, slug });
      }),
    )
  ).filter((project): project is NonNullable<typeof project> => Boolean(project));
  const sessionsSourceProject =
    (await getProjectById("project-a-day-entirely-yours")) ??
    sessionProjects[0] ??
    null;
  const sessionsVideo = [sessionsSourceProject, ...sessionProjects]
    .filter((project): project is NonNullable<typeof project> => Boolean(project))
    .flatMap((project) => project.gallery ?? [])
    .find((item) => item.mediaType === "video" && item.video?.asset?.url);

  const heroVideoUrl = hero?.video?.asset?.url ?? null;
  const transitionImage =
    sessionsVideo?.poster ?? hero?.poster ?? hero?.desktopImage ?? corridorImages[0] ?? null;
  const transitionMediaSrc = sessionsVideo?.video?.asset?.url ?? heroVideoUrl ?? getImageUrl(transitionImage);
  const transitionPosterSrc = getImageUrl(
    sessionsVideo?.poster ?? hero?.poster ?? hero?.desktopImage ?? transitionImage,
  );
  // Stories-in-motion background uses a fixed local image per design request.

  const siteUrl = getSiteUrl();
  const faqData = faqJsonLd(homePage.faqs);

  return (
    <>
      <JsonLd data={organizationJsonLd({ siteUrl, siteSettings })} />
      <JsonLd data={websiteJsonLd({ siteUrl, siteSettings })} />
      {faqData ? <JsonLd data={faqData} /> : null}
      <HeroSection hero={homePage.hero} corridorImages={corridorImages} />
      <AwardsMarquee
        items={[
          "2021 — Awarded The Iconic Documentary Photographer of the Year under the Oluworld Photography brand",
          "Nationwide — Oluworld Photography has rendered services in not less than one-third of states across Nigeria",
          "2022 — Nominated as Prominent Photographer of the Year by O2ace",
          "2024 — Outstanding Event Photography Award, Ibadan Market Square",
        ]}
      />
      <AboutIntro
        heading={aboutHeading}
        body={aboutBody}
        items={aboutDeckItems}
        cta={{ label: "Explore the portfolio", href: "/portfolio" }}
      />
      {transitionMediaSrc ? (
        <ScrollExpansionMedia
          mediaType={sessionsVideo?.video?.asset?.url || heroVideoUrl ? "video" : "image"}
          mediaSrc={transitionMediaSrc}
          posterSrc={transitionPosterSrc}
          bgImageSrc="/stories-in-motion-bg.jpeg"
          alt={transitionImage?.alt ?? ""}
          title="Stories in motion"
          scrollHint="Scroll to expand"
        />
      ) : null}
      {visibility?.showServices !== false ? (
        <ServicesArcGallery
          heading={homePage.servicesIntroHeading}
          body={homePage.servicesIntroBody}
          services={services}
          images={corridorImages}
        />
      ) : null}
      <ClientGalleryPromo
        heading={
          homePage.clientGalleryHeading ??
          homePage.introHeading ??
          "Your story, seen and preserved with intention"
        }
        body={
          homePage.clientGalleryBody ??
          homePage.introBody ??
          "Open the link we send you and your photos are right there. Enter your gallery code to view, favourite, and relive your moments."
        }
        images={(() => {
          const pool: Array<SanityImage | null | undefined> = [
            ...(homePage.clientGalleryImages ?? []),
            ...projects.map((project) => project.coverImage),
            ...categories.map((category) => category.coverImage),
            ...(homePage.featuredProjects ?? []).map((project) => project.coverImage),
            ...(homePage.featuredCategories ?? []).map((category) => category.coverImage),
            ...(homePage.hero?.streamImages ?? []),
            homePage.aboutPreviewImage,
          ];
          const seen = new Set<string>();
          return pool
            .filter((image): image is SanityImage => {
              const id = image?.asset?._id ?? image?.asset?.url;
              if (!id || seen.has(id)) return false;
              seen.add(id);
              return true;
            })
            .slice(0, 3);
        })()}
      />
      {visibility?.showFaqs !== false ? (
        <FaqSection
          heading={homePage.faqHeading}
          intro={homePage.faqIntro}
          image={
            homePage.faqImage ?? homePage.aboutPreviewImage ?? corridorImages[0]
          }
          faqs={homePage.faqs}
        />
      ) : null}
      {visibility?.showTestimonials !== false ? (
        <TestimonialsSection testimonials={visibleTestimonials} />
      ) : null}
      <ClosingCta cta={homePage.finalCta} siteSettings={siteSettings} />
    </>
  );
}
