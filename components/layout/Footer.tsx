import Image from "next/image";
import Link from "next/link";

import { TrackedAnchor } from "@/components/analytics/TrackedAnchor";
import { Container } from "@/components/layout/Container";
import { getCategories, getSiteSettings } from "@/lib/sanity/data";

const STUDIO_LINKS = [
  { label: "Home", href: "/" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Book a Session", href: "/book-a-session" },
  { label: "Contact", href: "/contact" },
];

export async function Footer() {
  const [siteSettings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories(),
  ]);

  const siteName = siteSettings?.siteName ?? "Oluworld Photography";
  const description = siteSettings?.footerNote ?? siteSettings?.tagline ?? null;
  const year = new Date().getFullYear();

  const portfolioLinks = categories
    .filter((c) => c.slug && c.title)
    .slice(0, 5)
    .map((c) => ({
      label: c.title as string,
      href: `/portfolio/${c.slug}`,
    }));

  const connectLinks: Array<{
    label: string;
    href: string;
    external?: boolean;
  }> = [];

  if (siteSettings?.contactEmail) {
    connectLinks.push({
      label: "Email",
      href: `mailto:${siteSettings.contactEmail}`,
    });
  }
  if (siteSettings?.whatsappNumber) {
    connectLinks.push({
      label: "WhatsApp",
      href: `https://wa.me/${siteSettings.whatsappNumber}`,
      external: true,
    });
  }
  if (siteSettings?.instagramUrl) {
    connectLinks.push({
      label: "Instagram",
      href: siteSettings.instagramUrl,
      external: true,
    });
  }
  if (siteSettings?.facebookUrl) {
    connectLinks.push({
      label: "Facebook",
      href: siteSettings.facebookUrl,
      external: true,
    });
  }
  if (siteSettings?.youtubeUrl) {
    connectLinks.push({
      label: "YouTube",
      href: siteSettings.youtubeUrl,
      external: true,
    });
  }
  if (siteSettings?.phone) {
    connectLinks.push({
      label: siteSettings.phone,
      href: `tel:${siteSettings.phone.replace(/\s+/g, "")}`,
    });
  }

  const wordmark = siteName.split(" ")[0] || siteName;

  return (
    <footer className="border-bone/15 overflow-hidden border-t bg-black pt-16 text-bone sm:pt-20">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label={`${siteName} — home`}
              className="inline-flex items-center transition-opacity hover:opacity-85 focus-visible:opacity-85"
            >
              <Image
                src="/oluworld-logo.png"
                alt={siteName}
                width={694}
                height={531}
                className="h-16 w-auto sm:h-20"
              />
            </Link>
            {description ? (
              <p className="text-bone/70 mt-4 max-w-sm text-sm leading-relaxed">
                {description}
              </p>
            ) : null}
            <p className="text-bone/70 mt-6 flex items-center gap-2 text-xs">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-emerald-500"
              />
              Now booking sessions &amp; weddings
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {portfolioLinks.length > 0 ? (
              <div>
                <h2 className="text-bone/55 text-[0.7rem] font-medium tracking-[0.2em] uppercase">
                  Portfolio
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {portfolioLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-bone/80 hover:text-bone transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div>
              <h2 className="text-bone/55 text-[0.7rem] font-medium tracking-[0.2em] uppercase">
                Studio
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {STUDIO_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-bone/80 hover:text-bone transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {connectLinks.length > 0 ? (
              <div>
                <h2 className="text-bone/55 text-[0.7rem] font-medium tracking-[0.2em] uppercase">
                  Connect
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {connectLinks.map((item) => (
                    <li key={item.label}>
                      <TrackedAnchor
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noreferrer" : undefined}
                        trackProps={{ location: "footer" }}
                        className="text-bone/80 hover:text-bone transition-colors"
                      >
                        {item.label}
                      </TrackedAnchor>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <div className="text-bone/60 mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <span>
            &copy; {year} {siteName}.
          </span>
          {siteSettings?.contactEmail ? (
            <TrackedAnchor
              href={`mailto:${siteSettings.contactEmail}`}
              trackProps={{ location: "footer" }}
              className="hover:text-bone transition-colors"
            >
              {siteSettings.contactEmail}
            </TrackedAnchor>
          ) : null}
        </div>
      </Container>

      <div
        aria-hidden="true"
        className="pointer-events-none mt-10 select-none overflow-hidden px-4 text-center sm:mt-12"
      >
        <p className="font-display from-bone/15 via-bone/5 to-transparent bg-gradient-to-b bg-clip-text text-[22vw] leading-[0.78] tracking-tight text-transparent sm:text-[18vw]">
          {wordmark}
        </p>
      </div>
    </footer>
  );
}
