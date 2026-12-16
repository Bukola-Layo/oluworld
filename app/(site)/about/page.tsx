import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableTextContent } from "@/components/content/PortableText";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { CtaLink } from "@/components/ui/CtaLink";
import { SlideIn } from "@/components/ui/slide-in";
import { getAboutPage, getSiteSettings } from "@/lib/sanity/data";
import { buildMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [aboutPage, siteSettings] = await Promise.all([
    getAboutPage(),
    getSiteSettings(),
  ]);

  return buildMetadata({
    title: aboutPage?.name ?? "About",
    description: aboutPage?.introHeadline,
    image: aboutPage?.portrait,
    seo: aboutPage?.seo,
    siteSettings,
    path: "/about",
  });
}

const values = [
  { title: "Gently guided", text: "No stiff poses. We direct softly so you can relax and simply be yourself." },
  { title: "Timeless, not trendy", text: "Natural colour and honest light, so your images still feel right years from now." },
  { title: "Cared for after", text: "A carefully edited gallery, ready to favourite, download and share." },
];

const steps = [
  { title: "Enquire", text: "Tell us about your moment through the contact form or WhatsApp." },
  { title: "Plan", text: "We agree the date, location, outfits and the shots that matter to you." },
  { title: "Shoot", text: "A relaxed session, at your venue, in studio or wherever your story is." },
  { title: "Receive", text: "Your carefully edited gallery arrives, ready to relive, download and share." },
];

export default async function AboutPage() {
  const [aboutPage, siteSettings] = await Promise.all([
    getAboutPage(),
    getSiteSettings(),
  ]);

  if (!aboutPage) notFound();

  const portrait = aboutPage.portrait;
  const hasPortrait = Boolean(portrait?.asset?._id || portrait?.asset?.url);
  const gallery = (aboutPage.gallery ?? []).filter((img) => img?.asset?._id || img?.asset?.url);
  const highlights = (aboutPage.highlights ?? []).filter((item) => item.title || item.description);
  const rawCta =
    aboutPage.finalCta?.visible !== false && aboutPage.finalCta?.href && aboutPage.finalCta?.label
      ? aboutPage.finalCta
      : siteSettings?.enquiryCta?.visible !== false &&
          siteSettings?.enquiryCta?.href &&
          siteSettings?.enquiryCta?.label
        ? siteSettings.enquiryCta
        : null;
  const finalCta =
    rawCta && /book\s+(a\s+)?session/i.test(rawCta.label ?? "")
      ? { ...rawCta, href: "/book-a-session" }
      : rawCta;

  return (
    <>
      <section className="pt-16 pb-14 sm:pt-24 sm:pb-20">
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <SlideIn className={hasPortrait ? "lg:col-span-6" : "lg:col-span-8"}>
            <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">
              About Oluworld Photography
            </p>
            {aboutPage.name ? (
              <p className="mt-5 text-sm tracking-[0.18em] uppercase text-stone">
                {aboutPage.name}
              </p>
            ) : null}
            {aboutPage.introHeadline ? (
              <h1 className="font-display mt-5 max-w-3xl text-5xl leading-[0.95] tracking-tight text-balance sm:text-7xl">
                {aboutPage.introHeadline}
              </h1>
            ) : null}
            {aboutPage.introBody?.length ? (
              <div className="mt-8 max-w-2xl">
                <PortableTextContent value={aboutPage.introBody} />
              </div>
            ) : null}
            {finalCta ? (
              <div className="mt-10">
                <CtaLink href={finalCta.href} variant="primary">
                  {finalCta.label}
                </CtaLink>
              </div>
            ) : null}
          </SlideIn>
          {hasPortrait ? (
            <SlideIn className="lg:col-span-5 lg:col-start-8" delay={0.1}>
              <div className="bg-ash/30 relative aspect-[4/5] overflow-hidden">
                <SanityImage
                  image={portrait}
                  alt={portrait?.alt ?? aboutPage.name ?? "Studio portrait"}
                  sizes="(min-width: 1024px) 38vw, 92vw"
                  fill
                  fit="cover"
                  priority
                />
              </div>
            </SlideIn>
          ) : null}
        </Container>
      </section>

      {aboutPage.story?.length ? (
        <section aria-labelledby="about-story-heading" className="border-ash/60 border-t py-16 sm:py-24">
          <Container>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <SlideIn className="lg:col-span-4">
                <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">
                  The story
                </p>
                <h2 id="about-story-heading" className="font-display mt-4 text-3xl leading-tight tracking-tight sm:text-4xl">
                  Behind the work
                </h2>
                {gallery[0] ? (
                  <div className="bg-ash/30 relative mt-8 aspect-[4/5] overflow-hidden">
                    <SanityImage image={gallery[0]} alt={gallery[0].alt ?? "Oluworld Photography"} sizes="(min-width: 1024px) 30vw, 92vw" fill fit="cover" />
                  </div>
                ) : null}
              </SlideIn>
              <SlideIn className="lg:col-span-7 lg:col-start-6" delay={0.1}>
                <PortableTextContent value={aboutPage.story} />
                {gallery.length > 1 ? (
                  <div className="mt-10 grid grid-cols-2 gap-4">
                    {gallery.slice(1, 3).map((img, i) => (
                      <div key={img.asset?._id ?? i} className="bg-ash/30 relative aspect-[4/5] overflow-hidden">
                        <SanityImage image={img} alt={img.alt ?? "Oluworld Photography"} sizes="(min-width: 1024px) 20vw, 45vw" fill fit="cover" />
                      </div>
                    ))}
                  </div>
                ) : null}
              </SlideIn>
            </div>
          </Container>
        </section>
      ) : null}

      <section aria-labelledby="about-approach-heading" className="border-ash/60 border-t py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <SlideIn className="lg:col-span-4">
            <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">Approach</p>
            <h2 id="about-approach-heading" className="font-display mt-4 text-3xl leading-tight tracking-tight sm:text-4xl">
              How we work with you
            </h2>
            {aboutPage.philosophy?.length ? (
              <div className="mt-6">
                <PortableTextContent value={aboutPage.philosophy} />
              </div>
            ) : null}
          </SlideIn>
          <div className="lg:col-span-7 lg:col-start-6 grid gap-8 sm:grid-cols-3">
            {values.map((item, index) => (
              <SlideIn key={item.title} delay={index * 0.06} className="border-ash/60 border-t pt-5">
                <h3 className="font-display text-2xl leading-tight">{item.title}</h3>
                <p className="text-stone mt-3 text-sm leading-relaxed">{item.text}</p>
              </SlideIn>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="about-steps-heading" className="border-ash/60 border-t bg-bone py-16 text-ink sm:py-24 dark:bg-card dark:text-fg">
        <Container>
          <SlideIn>
            <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">What to expect</p>
            <h2 id="about-steps-heading" className="font-display mt-4 max-w-2xl text-3xl leading-tight tracking-tight sm:text-4xl">
              From first message to final gallery
            </h2>
          </SlideIn>
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <SlideIn key={step.title} delay={index * 0.06} className="border-ash/60 border-t pt-5">
                <p className="text-gold text-xs font-medium tracking-[0.2em]">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="font-display mt-3 text-2xl leading-tight">{step.title}</h3>
                <p className="text-stone mt-3 text-sm leading-relaxed">{step.text}</p>
              </SlideIn>
            ))}
          </div>
        </Container>
      </section>

      {highlights.length > 0 ? (
        <section aria-labelledby="about-highlights-heading" className="border-ash/60 border-t py-16 sm:py-24">
          <Container>
            <SlideIn>
              <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">Milestones</p>
              <h2 id="about-highlights-heading" className="font-display mt-4 max-w-2xl text-3xl leading-tight tracking-tight sm:text-4xl">
                Recognition &amp; experience
              </h2>
            </SlideIn>
            <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((item, index) => (
                <SlideIn key={`${item.title}-${index}`} delay={index * 0.05} className="border-ash/60 border-t pt-5">
                  {item.title ? <h3 className="font-display text-2xl leading-tight">{item.title}</h3> : null}
                  {item.description ? <p className="text-stone mt-3 text-sm leading-relaxed">{item.description}</p> : null}
                </SlideIn>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <ClosingCta cta={aboutPage.finalCta} siteSettings={siteSettings} />
    </>
  );
}
