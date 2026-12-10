import { Container } from "@/components/layout/Container";
import { CtaLink } from "@/components/ui/CtaLink";

export function NotFoundContent() {
  return (
    <section className="flex min-h-[70vh] items-center py-24">
      <Container>
        <p className="text-gold text-[0.7rem] font-medium tracking-[0.3em] uppercase">
          404 — Not found
        </p>
        <h1 className="font-display mt-5 max-w-2xl text-5xl leading-[0.95] tracking-tight text-balance sm:text-7xl">
          This page has moved out of frame.
        </h1>
        <p className="text-stone mt-6 max-w-md text-base leading-relaxed">
          The page you were looking for doesn&apos;t exist or is no longer
          available. Let&apos;s get you back to the work.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <CtaLink href="/" variant="primary">
            Back home
          </CtaLink>
          <CtaLink href="/portfolio" variant="secondary">
            View portfolio
          </CtaLink>
          <CtaLink href="/contact" variant="secondary">
            Get in touch
          </CtaLink>
        </div>
      </Container>
    </section>
  );
}
