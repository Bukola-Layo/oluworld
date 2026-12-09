"use client";

import { useState } from "react";

import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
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
  heading = "Looking for answers?",
  intro,
  image,
  faqs,
  className,
}: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const visibleFaqs = (faqs ?? []).filter(
    (item) => item.question && item.answer,
  );

  if (visibleFaqs.length === 0) return null;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className={cn("py-20 sm:py-28", className)}
    >
      <Container>
        <div className="flex flex-col items-center justify-center gap-10 md:flex-row md:items-start md:gap-14">
          {image ? (
            <div className="bg-ash/30 relative aspect-[4/5] w-full max-w-md shrink-0 overflow-hidden rounded-2xl">
              <SanityImage
                image={image}
                alt={image.alt ?? heading ?? "Frequently asked questions"}
                sizes="(min-width: 768px) 448px, 100vw"
                fill
                fit="cover"
                objectPosition={image.hotspot ? undefined : "50% 15%"}
              />
            </div>
          ) : null}

          <div className="w-full max-w-xl">
            <p className="text-accent text-xs font-medium tracking-[0.2em] uppercase">
              FAQ&apos;s
            </p>
            <h2
              id="faq-heading"
              className="font-display mt-2 text-3xl leading-tight tracking-tight text-balance sm:text-4xl lg:text-5xl"
            >
              {heading}
            </h2>
            {intro ? (
              <p className="text-stone mt-3 text-sm leading-relaxed sm:text-base">
                {intro}
              </p>
            ) : null}

            <div className="mt-6">
              {visibleFaqs.map((faq, index) => {
                const isOpen = openIndex === index;
                const buttonId = `faq-trigger-${index}`;
                const panelId = `faq-panel-${index}`;

                return (
                  <div
                    key={faq._key ?? `${faq.question}-${index}`}
                    className="border-ash/70 border-b py-4"
                  >
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                    >
                      <span className="text-fg text-base font-medium">
                        {faq.question}
                      </span>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        aria-hidden="true"
                        className={cn(
                          "text-stone shrink-0 transition-transform duration-300 motion-reduce:transition-none",
                          isOpen && "rotate-180",
                        )}
                      >
                        <path
                          d="m4.5 7.2 3.793 3.793a1 1 0 0 0 1.414 0L13.5 7.2"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className={cn(
                        "grid transition-all duration-300 ease-in-out motion-reduce:transition-none",
                        isOpen
                          ? "grid-rows-[1fr] pt-3 opacity-100"
                          : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="text-stone text-sm leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
