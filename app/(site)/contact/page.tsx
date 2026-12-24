import type { Metadata } from "next";
import Image from "next/image";
import { TrackedAnchor } from "@/components/analytics/TrackedAnchor";
import { Container } from "@/components/layout/Container";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { getSiteSettings } from "@/lib/sanity/data";
import { buildMetadata } from "@/lib/seo/metadata";

function digitsOnly(value?: string | null) {
  if (!value) return "";
  return value.replace(/[^\d]/g, "");
}

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();
  return buildMetadata({
    title: "Contact",
    description:
      siteSettings?.tagline ??
      "Enquire about weddings, portraits, and editorial photography with Oluworld.",
    siteSettings,
    path: "/contact",
  });
}

export default async function ContactPage() {
  const siteSettings = await getSiteSettings();

  const whatsappDigits = digitsOnly(siteSettings?.whatsappNumber);
  const whatsappMessage = `Hi ${siteSettings?.siteName ?? "Oluworld"}, I'd like to enquire about a photography session.`;
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappMessage)}`
    : null;

  const email = siteSettings?.contactEmail ?? null;
  const phone = siteSettings?.phone ?? null;
  const instagramUrl = siteSettings?.instagramUrl ?? null;

  return (
    <section className="pt-14 pb-16 sm:pt-20 lg:pb-24">
      <Container>
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h1 className="font-display text-fg text-5xl font-bold tracking-tight lg:text-7xl">
            Let&apos;s Get in Touch
          </h1>
          <p className="text-stone mt-4 font-sans text-base md:text-lg">
            For wedding inquiries, please fill in the form below. For anything
            else, email us at{" "}
            {email ? (
              <TrackedAnchor
                href={`mailto:${email}`}
                trackProps={{ location: "contact" }}
                className="text-fg underline underline-offset-4 transition hover:opacity-70"
              >
                {email}
              </TrackedAnchor>
            ) : (
              "our direct contact options below"
            )}
            .
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <EnquiryForm
              contactEmail={email}
              whatsappUrl={whatsappUrl}
              botChallengeSiteKey={
                process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null
              }
            />
          </div>

          <div className="hidden lg:block">
            <div className="relative h-full min-h-[640px] w-full overflow-hidden rounded-2xl bg-bone">
              <Image
                src="/contact.jpeg"
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {(email || phone || whatsappUrl || instagramUrl) ? (
          <div className="border-ash/60 mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t pt-8 font-sans text-sm">
            {email ? (
              <TrackedAnchor
                href={`mailto:${email}`}
                trackProps={{ location: "contact" }}
                className="text-stone hover:text-fg transition-colors"
              >
                {email}
              </TrackedAnchor>
            ) : null}
            {phone ? (
              <TrackedAnchor
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                trackProps={{ location: "contact" }}
                className="text-stone hover:text-fg transition-colors"
              >
                {phone}
              </TrackedAnchor>
            ) : null}
            {whatsappUrl ? (
              <TrackedAnchor
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                trackProps={{ location: "contact" }}
                className="text-stone hover:text-fg transition-colors"
              >
                WhatsApp
              </TrackedAnchor>
            ) : null}
            {instagramUrl ? (
              <TrackedAnchor
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                trackProps={{ location: "contact" }}
                className="text-stone hover:text-fg transition-colors"
              >
                Instagram
              </TrackedAnchor>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
