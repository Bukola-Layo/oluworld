import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { CtaLink } from "@/components/ui/CtaLink";
import { getServices, getSiteSettings } from "@/lib/sanity/data";
import { buildMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();

  return buildMetadata({
    title: "Services",
    description:
      siteSettings?.tagline ?? "Photography services shaped around your story.",
    siteSettings,
    path: "/services",
  });
}

export default async function ServicesPage() {
  const [services, siteSettings] = await Promise.all([
    getServices(),
    getSiteSettings(),
  ]);

  return (
    <>
      <section className="pt-16 pb-10 sm:pt-24 sm:pb-14">
        <Container className="max-w-4xl">
          <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">
            Services
          </p>
          <h1 className="font-display mt-5 text-5xl leading-[0.95] tracking-tight text-balance sm:text-7xl">
            Thoughtful photography for meaningful moments
          </h1>
          <p className="text-stone mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
            {siteSettings?.tagline ??
              "Each service is shaped around real people, real stories, and images that feel honest and lasting."}
          </p>
          <div className="mt-8">
            <CtaLink href="/book-a-session" variant="primary">
              Book a session
            </CtaLink>
          </div>
        </Container>
      </section>

      <section aria-label="Service list" className="pb-20 sm:pb-28">
        <Container>
          {services.length === 0 ? (
            <p className="text-stone text-sm">Services will be shared here soon.</p>
          ) : (
            <div className="space-y-10 sm:space-y-14">
              {services.map((service, index) => {
                const href = service.slug ? `/services/${service.slug}` : "/contact";
                const ctaLabel =
                  service.cta?.visible !== false && service.cta?.label
                    ? service.cta.label
                    : "View service";

                return (
                  <article
                    key={service._id ?? service.slug ?? index}
                    className="border-ash/60 grid gap-6 border-t pt-8 lg:grid-cols-12 lg:items-start lg:gap-10"
                  >
                    <Link
                      href={href}
                      className="group block lg:col-span-6"
                      aria-label={service.title ? `View ${service.title}` : "View service"}
                    >
                      <div className="bg-ash/30 relative aspect-[4/5] overflow-hidden sm:aspect-[5/4]">
                        {service.coverImage ? (
                          <SanityImage
                            image={service.coverImage}
                            alt={service.coverImage.alt ?? service.title ?? "Service"}
                            sizes="(min-width: 1024px) 48vw, 92vw"
                            fill
                            fit="cover"
                            className="transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transform-none"
                          />
                        ) : null}
                      </div>
                    </Link>
                    <div className="lg:col-span-5 lg:col-start-8">
                      <p className="text-stone text-xs tracking-[0.16em] uppercase">
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      {service.title ? (
                        <h2 className="font-display mt-4 text-3xl leading-tight tracking-tight text-balance sm:text-4xl">
                          <Link href={href} className="hover:text-accent transition-colors">
                            {service.title}
                          </Link>
                        </h2>
                      ) : null}
                      {service.summary ? (
                        <p className="text-stone mt-4 max-w-xl text-base leading-relaxed">
                          {service.summary}
                        </p>
                      ) : null}
                      <div className="mt-8">
                        <CtaLink href={href} variant="secondary">
                          {ctaLabel}
                        </CtaLink>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      <ClosingCta siteSettings={siteSettings} />
    </>
  );
}
