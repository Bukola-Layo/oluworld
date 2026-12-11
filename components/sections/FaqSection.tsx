"use client";

import { useState } from "react";

import { Container } from "@/components/layout/Container";
import type { FaqItem, SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type FaqSectionProps = {
  heading?: string | null;
  intro?: string | null;
  image?: SanityImageType | null;
  faqs?: FaqItem[] | null;
  className?: string;
};

export function FaqSection({
  heading = "Frequently Asked Questions",
  intro,
  faqs,
  className,
}: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const visibleFaqs = (faqs ?? []).filter(
    (item) => item.question && item.answer,
  );

  if (visibleFaqs.length === 0) return null;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className={cn("bg-paper text-fg py-20 sm:py-28", className)}
    >
      <Container className="max-w-4xl">
        <div className="text-center">
          <p className="text-gold text-[11px] font-medium tracking-[0.22em] uppercase">
            FAQs
          </p>
          <h2
            id="faq-heading"
            className="font-display mt-4 text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl"
          >
            {heading}
          </h2>
          {intro ? (
            <p className="text-stone mx-auto mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
              {intro}
            </p>
          ) : null}
        </div>

        <div className="mt-12">
          {visibleFaqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const buttonId = `faq-trigger-${index}`;
            const panelId = `faq-panel-${index}`;

            return (
              <div
                key={faq._key ?? `${faq.question}-${index}`}
                className="border-ash/60 border-b"
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full cursor-pointer items-start justify-between gap-6 py-6 text-left"
                >
                  <span className="text-fg font-display text-xl leading-snug sm:text-2xl">
                    {faq.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-stone mt-1 flex h-6 w-6 shrink-0 items-center justify-center"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="h-5 w-5"
                    >
                      <path d="M12 5v14" className={cn("origin-center transition-transform duration-300 motion-reduce:transition-none", isOpen && "scale-y-0")} />
                      <path d="M5 12h14" />
                    </svg>
                  </span>
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={cn(
                    "grid transition-all duration-300 ease-in-out motion-reduce:transition-none",
                    isOpen
                      ? "grid-rows-[1fr] pb-6 opacity-100"
                      : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="text-stone max-w-3xl text-sm leading-relaxed sm:text-base">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
