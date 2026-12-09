import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import { GoogleCalendarBooking } from "@/components/booking/GoogleCalendarBooking";
import { BookingPackages } from "@/components/booking/BookingPackages";
import { SlideIn } from "@/components/ui/slide-in";
import { ScrollToLink } from "@/components/ui/scroll-to-link";
import { DEFAULT_BOOKING_CONTENT, getConfiguredBookingUrl } from "@/lib/booking";
import { BOOKING_PACKAGES } from "@/lib/content/booking-packages";
import { getAboutPage, getSiteSettings } from "@/lib/sanity/data";
import { buildMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();
  return buildMetadata({
    title: "Book a Session",
    description:
      siteSettings?.bookingDescription ?? DEFAULT_BOOKING_CONTENT.description,
    siteSettings,
    path: "/book-a-session",
  });
}

export default async function BookASessionPage() {
  const [siteSettings, aboutPage] = await Promise.all([
    getSiteSettings(),
    getAboutPage(),
  ]);

  if (siteSettings?.bookingPageVisible === false) notFound();

  const heading = siteSettings?.bookingHeading?.trim() || DEFAULT_BOOKING_CONTENT.heading;
  const description =
    siteSettings?.bookingDescription?.trim() || DEFAULT_BOOKING_CONTENT.description;
  const welcome =
    siteSettings?.bookingWelcomeMessage?.trim() || DEFAULT_BOOKING_CONTENT.welcomeMessage;
  const bookingUrl = getConfiguredBookingUrl(siteSettings?.bookingCalendarUrl);
  const photographerImage = siteSettings?.bookingPhotographerImage ?? aboutPage?.portrait ?? null;
  const photographerName = aboutPage?.name ?? siteSettings?.siteName ?? "Oluworld Photography";

  return (
    <>
      <section className="pt-16 pb-10 sm:pt-24 sm:pb-14">
        <Container className="max-w-4xl">
          <p className="text-gold flex items-center gap-3 text-[0.7rem] font-medium tracking-[0.3em] uppercase">
            <span aria-hidden="true" className="bg-gold/60 h-px w-8" />
            Book a Session
          </p>
          <h1 className="font-display mt-5 max-w-4xl text-5xl leading-[0.95] tracking-tight text-balance sm:text-6xl lg:text-7xl">
            {heading}
          </h1>
          <p className="text-stone mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <ScrollToLink
              href="#packages"
              targetId="packages"
              className="text-fg hover:text-accent underline decoration-ash underline-offset-4 transition-colors"
            >
              View packages
            </ScrollToLink>
            <Link href="/portfolio" className="text-stone hover:text-fg underline decoration-ash underline-offset-4 transition-colors">
              View portfolio
            </Link>
            <Link href="/" className="text-stone hover:text-fg underline decoration-ash underline-offset-4 transition-colors">
              Back to home
            </Link>
          </div>
        </Container>
      </section>

      <section aria-label="Booking calendar" className="pb-20 sm:pb-28">
        <Container>
          <SlideIn>
            <div className="border-ash/60 bg-card/40 grid overflow-hidden border lg:grid-cols-12">
              <div className="border-ash/60 border-b p-6 sm:p-8 lg:col-span-3 lg:border-r lg:border-b-0">
                <p className="text-stone text-[0.65rem] font-medium tracking-[0.22em] uppercase">
                  Your photographer
                </p>
                <div className="bg-ash/30 relative mt-6 aspect-[4/5] overflow-hidden">
                  {photographerImage ? (
                    <SanityImage
                      image={photographerImage}
                      alt={photographerImage.alt ?? photographerName}
                      sizes="(min-width: 1024px) 22vw, 70vw"
                      fill
                      fit="cover"
                    />
                  ) : (
                    <div className="text-stone flex h-full items-center justify-center px-6 text-center text-sm">
                      {photographerName}
                    </div>
                  )}
                </div>
                <p className="font-display mt-6 text-2xl leading-tight tracking-tight">
                  {photographerName}
                </p>
                <p className="text-stone mt-4 text-sm leading-relaxed">{welcome}</p>

                <div className="border-ash/60 mt-8 border-t pt-6">
                  <p className="text-stone text-[0.65rem] font-medium tracking-[0.22em] uppercase">
                    Session details
                  </p>
                  <p className="text-fg mt-4 text-sm font-medium">{DEFAULT_BOOKING_CONTENT.bookingTitle}</p>
                  <p className="text-stone mt-2 text-sm leading-relaxed">
                    Session duration and availability are shown in the calendar once a time is selected.
                  </p>
                </div>

                <div className="border-ash/60 mt-8 border-t pt-6">
                  <p className="text-stone text-[0.65rem] font-medium tracking-[0.22em] uppercase">
                    How it works
                  </p>
                  <ol className="mt-4 space-y-3">
                    {DEFAULT_BOOKING_CONTENT.instructions.map((step, index) => (
                      <li key={step} className="flex gap-3 text-sm leading-relaxed">
                        <span className="text-gold mt-0.5 text-xs font-medium tracking-[0.12em]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-stone">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="lg:col-span-9">
                <div className="border-ash/60 border-b px-6 py-5 sm:px-8">
                  <p className="font-display text-xl leading-tight tracking-tight sm:text-2xl">
                    Select a date &amp; time
                  </p>
                  <p className="text-stone mt-2 max-w-2xl text-sm leading-relaxed">
                    Available appointments are shown in real time. If you don’t see a suitable slot, you can also{" "}
                    <Link href="/contact" className="text-fg hover:text-accent underline decoration-ash underline-offset-4 transition-colors">
                      send an enquiry
                    </Link>
                    .
                  </p>
                </div>
                <GoogleCalendarBooking bookingUrl={bookingUrl} title={`Book a session with ${photographerName}`} />
              </div>
            </div>
          </SlideIn>

          <p className="text-stone mt-6 max-w-2xl text-xs leading-relaxed">
            By booking, you’ll confirm details through Google Calendar. For custom requests, travel sessions, or weddings, feel free to{" "}
            <Link href="/contact" className="text-fg hover:text-accent underline decoration-ash underline-offset-4 transition-colors">
              contact the studio
            </Link>
            .
          </p>
        </Container>
      </section>

      <section id="packages" aria-label="Pricing packages" className="border-ash/60 border-t bg-[#fffae5]/40 py-16 sm:py-24 dark:bg-paper/40">
        <Container>
          <SlideIn>
            <div className="max-w-3xl">
              <p className="text-gold flex items-center gap-3 text-[0.7rem] font-medium tracking-[0.3em] uppercase">
                <span aria-hidden="true" className="bg-gold/60 h-px w-8" />
                Investment
              </p>
              <h2 className="font-display mt-5 text-4xl leading-tight tracking-tight text-balance sm:text-5xl">
                Packages for every moment
              </h2>
              <p className="text-stone mt-5 max-w-2xl text-base leading-relaxed">
                Choose a package that fits your session, then pick an available date in the calendar above. Prices are a guide — final details are confirmed during consultation.
              </p>
            </div>
          </SlideIn>
          <div className="mt-12">
            <BookingPackages groups={BOOKING_PACKAGES} />
          </div>
        </Container>
      </section>
    </>
  );
}
