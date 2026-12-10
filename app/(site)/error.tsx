"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Container } from "@/components/layout/Container";

type SiteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function SiteError({ error, reset }: SiteErrorProps) {
  useEffect(() => {
    console.error("[site] route error", error);
  }, [error]);

  return (
    <section className="flex min-h-[70vh] items-center py-24">
      <Container>
        <p className="text-gold text-[0.7rem] font-medium tracking-[0.3em] uppercase">
          Something went wrong
        </p>
        <h1 className="font-display mt-5 max-w-2xl text-5xl leading-[0.95] tracking-tight text-balance sm:text-7xl">
          We couldn&apos;t load this page.
        </h1>
        <p className="text-stone mt-6 max-w-md text-base leading-relaxed">
          Please try again. If it keeps happening, head back home or get in
          touch and we&apos;ll help you find what you need.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-ink text-bone hover:bg-accent focus-visible:bg-accent dark:bg-bone dark:text-ink dark:hover:bg-accent dark:hover:text-bone inline-flex min-h-11 items-center justify-center px-6 py-3 text-sm font-medium transition-colors motion-reduce:transition-none"
          >
            Try again
          </button>
          <Link
            href="/"
            className="border-ash text-fg hover:border-fg inline-flex min-h-11 items-center justify-center border px-6 py-3 text-sm font-medium transition-colors motion-reduce:transition-none"
          >
            Back home
          </Link>
          <Link
            href="/contact"
            className="border-ash text-fg hover:border-fg inline-flex min-h-11 items-center justify-center border px-6 py-3 text-sm font-medium transition-colors motion-reduce:transition-none"
          >
            Contact
          </Link>
        </div>
      </Container>
    </section>
  );
}
