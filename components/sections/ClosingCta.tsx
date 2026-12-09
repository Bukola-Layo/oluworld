import { Container } from "@/components/layout/Container";
import { CtaLink } from "@/components/ui/CtaLink";
import type { Cta, SiteSettings } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type ClosingCtaProps = {
  cta?: Cta | null;
  siteSettings?: SiteSettings | null;
  className?: string;
};

function CornerPlus({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn(
        "text-bone/40 pointer-events-none absolute size-4",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

export function ClosingCta({ cta, siteSettings, className }: ClosingCtaProps) {
  const homeCta = cta?.visible !== false ? cta : null;
  const label = homeCta?.label ?? "Book a Session";
  const isBookingCta = /book\s+(a\s+)?session/i.test(label);
  const href = isBookingCta ? "/book-a-session" : (homeCta?.href ?? "/book-a-session");
  const heading = siteSettings?.tagline ?? siteSettings?.siteName;
  const body = siteSettings?.footerNote;
  const email = siteSettings?.contactEmail;

  if (!label || !href) return null;

  return (
    <section
      aria-labelledby={heading ? "closing-cta-heading" : undefined}
      aria-label={heading ? undefined : "Enquire"}
      className={cn("bg-black text-bone py-24 sm:py-32", className)}
    >
      <Container>
        <div className="border-bone/20 relative mx-auto flex w-full max-w-3xl flex-col justify-between gap-y-5 border-y bg-[radial-gradient(35%_80%_at_25%_0%,rgba(246,245,243,0.07),transparent)] px-6 py-10 sm:px-10 sm:py-12">
          <CornerPlus className="-top-2 -left-2" />
          <CornerPlus className="-top-2 -right-2" />
          <CornerPlus className="-bottom-2 -left-2" />
          <CornerPlus className="-bottom-2 -right-2" />

          <div className="border-bone/20 pointer-events-none absolute -inset-y-6 -left-px w-px border-l" />
          <div className="border-bone/20 pointer-events-none absolute -inset-y-6 -right-px w-px border-r" />

          <div className="border-bone/15 pointer-events-none absolute top-0 left-1/2 -z-10 h-full border-l border-dashed" />

          {heading ? (
            <h2
              id="closing-cta-heading"
              className="font-display text-center text-2xl leading-tight tracking-tight text-balance sm:text-3xl"
            >
              {heading}
            </h2>
          ) : null}

          {body ? (
            <p className="text-bone/70 mx-auto max-w-xl text-center text-sm font-medium text-balance sm:text-base">
              {body}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-3">
            {email ? (
              <CtaLink href={`mailto:${email}`} variant="light-outline">
                Email
              </CtaLink>
            ) : null}
            <CtaLink href={href} variant="light" className="gap-2">
              {label}
              <svg
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </CtaLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
