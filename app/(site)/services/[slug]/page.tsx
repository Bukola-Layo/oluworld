import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableTextContent } from "@/components/content/PortableText";
import { Gallery } from "@/components/gallery/Gallery";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import { ProjectGrid } from "@/components/portfolio/ProjectGrid";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { JsonLd } from "@/components/seo/JsonLd";
import { CtaLink } from "@/components/ui/CtaLink";
import { SlideIn } from "@/components/ui/slide-in";
import {
  getProjects,
  getServiceBySlug,
  getServices,
  getSiteSettings,
} from "@/lib/sanity/data";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getSiteUrl } from "@/lib/utils/site";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const services = await getServices();

  return services.flatMap((service) => (service.slug ? [{ slug: service.slug }] : []));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [service, siteSettings] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSettings(),
  ]);

  if (!service) return {};

  return buildMetadata({
    title: service.title,
    description: service.summary,
    image: service.coverImage,
    seo: service.seo,
    siteSettings,
    path: `/services/${slug}`,
  });
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const [service, siteSettings, projects] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSettings(),
    getProjects({ category: slug }),
  ]);

  if (!service) notFound();

  const packages = (service.packages ?? []).filter(
    (pkg) => pkg.visible !== false && (pkg.name || pkg.description || pkg.price),
  );
  const rawCta =
    service.cta?.visible !== false && service.cta?.href && service.cta?.label
      ? service.cta
      : siteSettings?.enquiryCta?.visible !== false &&
          siteSettings?.enquiryCta?.href &&
          siteSettings?.enquiryCta?.label
        ? siteSettings.enquiryCta
        : null;
  const cta = rawCta
    ? /book\s+(a\s+)?session|book\s+this\s+service/i.test(rawCta.label ?? "")
      ? { ...rawCta, href: "/book-a-session" }
      : rawCta
    : { label: "Book a Session", href: "/book-a-session", visible: true };

  const siteUrl = getSiteUrl();
  const path = `/services/${slug}`;

  return (
    <>
      <JsonLd data={serviceJsonLd({ siteUrl, service, path })} />
      <JsonLd
        data={breadcrumbJsonLd({
          siteUrl,
          items: [
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: service.title ?? "Service", path },
          ],
        })}
      />
      <article>
        <Container className="pt-16 pb-10 sm:pt-24">
          <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">
            Service
          </p>
          {service.title ? (
            <h1 className="font-display mt-5 max-w-4xl text-5xl leading-[0.95] tracking-tight text-balance sm:text-7xl">
              {service.title}
            </h1>
          ) : null}
          {service.summary ? (
            <p className="text-stone mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
              {service.summary}
            </p>
          ) : null}
          {cta ? (
            <div className="mt-8">
              <CtaLink href={cta.href} variant="primary">
                Book this service
              </CtaLink>
            </div>
          ) : null}
        </Container>

        {service.coverImage ? (
          <div className="bg-ash/30 relative h-[62vh] max-h-[920px] min-h-[360px] w-full overflow-hidden sm:h-[78vh] lg:h-[84vh]">
            <SanityImage
              image={service.coverImage}
              alt={service.coverImage.alt ?? service.title ?? "Service cover"}
              sizes="100vw"
              fill
              priority
              className="object-cover"
            />
          </div>
        ) : null}

        {(service.description?.length || service.summary) ? (
          <Container className="py-16 sm:py-24">
            <SlideIn className="mx-auto max-w-2xl">
              {service.description?.length ? (
                <PortableTextContent
                  value={
                    service.description
                      .filter((block) => (block as { style?: string }).style === "normal")
                      .slice(0, 1).length
                      ? service.description
                          .filter((block) => (block as { style?: string }).style === "normal")
                          .slice(0, 1)
                      : service.description.slice(0, 1)
                  }
                />
              ) : (
                <p className="text-stone text-base leading-relaxed sm:text-lg">
                  {service.summary}
                </p>
              )}
            </SlideIn>
          </Container>
        ) : null}
      </article>

      {packages.length > 0 ? (
        <section aria-labelledby="service-packages-heading" className="border-ash/60 border-t py-16 sm:py-24">
          <Container>
            <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">
              Packages
            </p>
            <h2
              id="service-packages-heading"
              className="font-display mt-4 max-w-2xl text-3xl leading-tight tracking-tight sm:text-4xl"
            >
              Options, simply presented
            </h2>
            <div className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2">
              {packages.map((pkg, index) => (
                <div key={`${pkg.name}-${index}`} className="border-ash/60 border-t pt-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    {pkg.name ? (
                      <h3 className="font-display text-2xl leading-tight">{pkg.name}</h3>
                    ) : null}
                    {pkg.price ? <p className="text-sm text-stone">{pkg.price}</p> : null}
                  </div>
                  {pkg.duration ? (
                    <p className="text-stone mt-2 text-xs tracking-[0.16em] uppercase">
                      {pkg.duration}
                    </p>
                  ) : null}
                  {pkg.description ? (
                    <p className="text-stone mt-4 text-sm leading-relaxed whitespace-pre-line">
                      {pkg.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {projects.length > 0 ? (
        <section aria-labelledby="service-projects-heading" className="border-ash/60 border-t py-16 sm:py-24">
          <Container>
            <SlideIn>
              <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">
                Projects in this category
              </p>
              <h2
                id="service-projects-heading"
                className="font-display mt-4 max-w-2xl text-3xl leading-tight tracking-tight sm:text-4xl"
              >
                {service.title ?? "Service"} projects
              </h2>
              <ProjectGrid projects={projects} className="mt-10" />
            </SlideIn>
          </Container>
        </section>
      ) : service.gallery?.length ? (
        <section aria-label="Service gallery" className="border-ash/60 border-t py-16 sm:py-24">
          <Container>
            <SlideIn>
              <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">
                Sample work
              </p>
              <div className="mt-8">
                <Gallery items={service.gallery} ariaLabel={`${service.title ?? "Service"} gallery`} />
              </div>
            </SlideIn>
          </Container>
        </section>
      ) : null}

      <ClosingCta
        cta={{ ...(service.cta ?? siteSettings?.enquiryCta ?? {}), label: "Book this service" }}
        siteSettings={siteSettings}
      />
    </>
  );
}
