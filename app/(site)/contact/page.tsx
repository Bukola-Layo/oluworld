import type { Metadata } from "next";
import { TrackedAnchor } from "@/components/analytics/TrackedAnchor";
import { Container } from "@/components/layout/Container";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { getServices, getSiteSettings } from "@/lib/sanity/data";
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
  const [siteSettings, services] = await Promise.all([
    getSiteSettings(),
    getServices(),
  ]);

  const whatsappDigits = digitsOnly(siteSettings?.whatsappNumber);
  const whatsappMessage = `Hi ${siteSettings?.siteName ?? "Oluworld"}, I'd like to enquire about a photography session.`;
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappMessage)}`
    : null;

  const email = siteSettings?.contactEmail ?? null;
  const phone = siteSettings?.phone ?? null;
  const instagramUrl = siteSettings?.instagramUrl ?? null;

  return (
    <section className="pt-16 pb-24 sm:pt-24 sm:pb-32">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-stone text-[0.7rem] font-medium tracking-[0.3em] uppercase">
              Contact
            </p>
            <h1 className="font-display mt-5 max-w-lg text-5xl leading-[0.95] tracking-tight text-balance sm:text-7xl">
              Tell me about the moment you want to remember.
            </h1>
            <p className="text-stone mt-6 max-w-md text-base leading-relaxed sm:text-lg">
              Share a few details and I&apos;ll reply with availability and next
              steps. Direct contact options are below if you prefer.
            </p>

            <ul className="mt-10 space-y-5">
              {email ? (
                <li>
                  <TrackedAnchor
                    href={`mailto:${email}`}
                    trackProps={{ location: "contact" }}
                    className="border-ash/60 hover:border-fg grid gap-1 border-t pt-4 transition-colors"
                  >
                    <span className="text-stone text-[0.7rem] font-medium tracking-[0.2em] uppercase">
                      Email
                    </span>
                    <span className="text-fg text-base">{email}</span>
                  </TrackedAnchor>
                </li>
              ) : null}
              {phone ? (
                <li>
                  <TrackedAnchor
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                    trackProps={{ location: "contact" }}
                    className="border-ash/60 hover:border-fg grid gap-1 border-t pt-4 transition-colors"
                  >
                    <span className="text-stone text-[0.7rem] font-medium tracking-[0.2em] uppercase">
                      Phone
                    </span>
                    <span className="text-fg text-base">{phone}</span>
                  </TrackedAnchor>
                </li>
              ) : null}
              {whatsappUrl ? (
                <li>
                  <TrackedAnchor
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    trackProps={{ location: "contact" }}
                    className="border-ash/60 hover:border-fg grid gap-1 border-t pt-4 transition-colors"
                  >
                    <span className="text-stone text-[0.7rem] font-medium tracking-[0.2em] uppercase">
                      WhatsApp
                    </span>
                    <span className="text-fg text-base">
                      Message me directly
                    </span>
                  </TrackedAnchor>
                </li>
              ) : null}
              {instagramUrl ? (
                <li>
                  <TrackedAnchor
                    href={instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    trackProps={{ location: "contact" }}
                    className="border-ash/60 hover:border-fg grid gap-1 border-t pt-4 transition-colors"
                  >
                    <span className="text-stone text-[0.7rem] font-medium tracking-[0.2em] uppercase">
                      Instagram
                    </span>
                    <span className="text-fg text-base">
                      Follow the latest work
                    </span>
                  </TrackedAnchor>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="border-ash/60 bg-card/40 border p-6 sm:p-8">
              <h2 className="font-display text-2xl tracking-tight sm:text-3xl">
                Enquire
              </h2>
              <p className="text-stone mt-3 text-sm leading-relaxed">
                Fields marked with * are required. Your details are only used to
                respond to this enquiry.
              </p>
              <div className="mt-8">
                <EnquiryForm
                  services={services}
                  whatsappUrl={whatsappUrl}
                  botChallengeSiteKey={
                    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
