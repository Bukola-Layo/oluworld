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
  { label: "Price Package", href: "/price-package" },
  { label: "Book a Session", href: "/book-a-session" },
  { label: "Contact", href: "/contact" },
];

type SocialPlatform =
  | "facebook"
  | "twitter"
  | "instagram"
  | "instagramWeddings"
  | "pinterest"
  | "tiktok"
  | "youtube";

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-4 w-4",
    "aria-hidden": true,
  };

  switch (platform) {
    case "facebook":
      return (
        <svg {...common}>
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case "twitter":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-3.5 w-3.5"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "instagram":
    case "instagramWeddings":
      return (
        <svg {...common}>
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case "pinterest":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.637 7.868 6.354 9.327-.088-.792-.167-2.008.035-2.874.182-.78 1.175-4.978 1.175-4.978s-.3-.6-.3-1.486c0-1.392.807-2.431 1.812-2.431.854 0 1.267.641 1.267 1.41 0 .859-.547 2.143-.829 3.333-.236.996.5 1.809 1.482 1.809 1.779 0 3.147-1.876 3.147-4.584 0-2.397-1.723-4.073-4.183-4.073-2.849 0-4.521 2.137-4.521 4.346 0 .861.331 1.784.745 2.286a.3.3 0 0 1 .069.288c-.076.316-.245.996-.278 1.135-.044.183-.146.222-.337.134-1.258-.585-2.044-2.423-2.044-3.899 0-3.175 2.307-6.091 6.652-6.091 3.492 0 6.206 2.488 6.206 5.814 0 3.469-2.187 6.26-5.224 6.26-1.02 0-1.979-.53-2.308-1.157l-.628 2.393c-.227.875-.842 1.971-1.253 2.639.943.292 1.945.45 2.984.45 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.18 8.18 0 0 0 4.76 1.52V6.84a4.84 4.84 0 0 1-1-.15z" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common}>
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3v6Z" />
        </svg>
      );
  }
}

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
  if (siteSettings?.phone) {
    connectLinks.push({
      label: siteSettings.phone,
      href: `tel:${siteSettings.phone.replace(/\s+/g, "")}`,
    });
  }

  const socialLinks: Array<{
    platform: SocialPlatform;
    label: string;
    badge?: string;
    href: string;
  }> = [];

  if (siteSettings?.facebookUrl) {
    socialLinks.push({
      platform: "facebook",
      label: "Oluworld Photography on Facebook",
      href: siteSettings.facebookUrl,
    });
  }
  if (siteSettings?.twitterUrl) {
    socialLinks.push({
      platform: "twitter",
      label: "Oluworld Photography on X (Twitter)",
      href: siteSettings.twitterUrl,
    });
  }
  if (siteSettings?.instagramUrl) {
    socialLinks.push({
      platform: "instagram",
      label: "Oluworld Photography on Instagram",
      href: siteSettings.instagramUrl,
    });
  }
  if (siteSettings?.instagramWeddingsUrl) {
    socialLinks.push({
      platform: "instagramWeddings",
      label: "Oluworld Weddings on Instagram",
      badge: "Weddings",
      href: siteSettings.instagramWeddingsUrl,
    });
  }
  if (siteSettings?.pinterestUrl) {
    socialLinks.push({
      platform: "pinterest",
      label: "Oluworld Photography on Pinterest",
      href: siteSettings.pinterestUrl,
    });
  }
  if (siteSettings?.tiktokUrl) {
    socialLinks.push({
      platform: "tiktok",
      label: "Oluworld Photography on TikTok",
      href: siteSettings.tiktokUrl,
    });
  }
  if (siteSettings?.youtubeUrl) {
    socialLinks.push({
      platform: "youtube",
      label: "Oluworld Films on YouTube",
      href: siteSettings.youtubeUrl,
    });
  }

  const wordmark = siteName.split(" ")[0] || siteName;

  return (
    <footer className="border-bone/15 text-bone overflow-hidden border-t bg-black pt-16 sm:pt-20">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label={`${siteName}, home`}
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
            {socialLinks.length > 0 ? (
              <div
                aria-label="Social media"
                className="mt-6 flex flex-wrap items-center gap-2.5"
              >
                {socialLinks.map((social) => (
                  <TrackedAnchor
                    key={social.platform}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    trackProps={{ location: "footer", platform: social.platform }}
                    className="border-bone/15 text-bone/75 hover:border-gold/60 hover:text-gold inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-2.5 transition-colors"
                  >
                    <SocialIcon platform={social.platform} />
                    {social.badge ? (
                      <span className="text-[0.65rem] tracking-wider uppercase">
                        {social.badge}
                      </span>
                    ) : null}
                  </TrackedAnchor>
                ))}
              </div>
            ) : null}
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
        className="pointer-events-none mt-10 overflow-hidden px-4 text-center select-none sm:mt-12"
      >
        <p className="font-display from-bone/15 via-bone/5 bg-gradient-to-b to-transparent bg-clip-text text-[22vw] leading-[0.78] tracking-tight text-transparent sm:text-[18vw]">
          {wordmark}
        </p>
      </div>
    </footer>
  );
}
