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

const defaultFaqs: FaqItem[] = [
  {
    _key: "default-faq-1",
    question: "How do I book a session?",
    answer:
      "Send an enquiry through the contact page or WhatsApp with your date, location, and the kind of session you have in mind. We’ll confirm availability and guide you through the next steps.",
  },
  {
    _key: "default-faq-2",
    question: "Do you travel for shoots and events?",
    answer:
      "Yes. Oluworld Photography is available for sessions and events outside the base location. Travel details are discussed during booking so everything is planned clearly.",
  },
  {
    _key: "default-faq-3",
    question: "When will I receive my photos?",
    answer:
      "Delivery timelines depend on the type of session and coverage. We’ll share the expected timeline before your booking is confirmed, and your gallery will be delivered ready to view and download.",
  },
  {
    _key: "default-faq-4",
    question: "Can we choose the style or locations for our shoot?",
    answer:
      "Absolutely. We’ll talk through your ideas, preferred mood, outfits, and locations ahead of time so the session feels personal and comfortable.",
  },
];

export function FaqSection({
  heading = "Frequently Asked Questions",
  intro,
  faqs,
  className,
}: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const providedFaqs = (faqs ?? []).filter(
    (item) => item.question && item.answer,
  );
  const visibleFaqs = providedFaqs.length > 0 ? providedFaqs : defaultFaqs;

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
