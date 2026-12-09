import { Container } from "@/components/layout/Container";
import type { Testimonial } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type TestimonialsSectionProps = {
  testimonials?: Testimonial[] | null;
  className?: string;
};

export function TestimonialsSection({
  testimonials,
  className,
}: TestimonialsSectionProps) {
  const visibleTestimonials = (testimonials ?? []).flatMap((testimonial) => {
    if (testimonial.visible === false || !testimonial.quote) return [];
    return [testimonial];
  });

  if (visibleTestimonials.length === 0) return null;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className={cn("bg-ink text-bone py-24 sm:py-32", className)}
    >
      <Container>
        <h2 id="testimonials-heading" className="sr-only">
          Testimonials
        </h2>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {visibleTestimonials.map((testimonial) => {
            const attribution = [
              testimonial.clientName,
              testimonial.role,
              testimonial.company,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <figure
                key={testimonial._id ?? testimonial.quote}
                className="border-bone/30 border-t pt-6"
              >
                <blockquote className="font-display text-2xl leading-snug text-balance">
                  “{testimonial.quote}”
                </blockquote>
                {attribution ? (
                  <figcaption className="text-bone/70 mt-6 text-sm">
                    {attribution}
                  </figcaption>
                ) : null}
                {testimonial.relatedProject?.title ? (
                  <p className="text-bone/60 mt-2 text-xs tracking-[0.16em] uppercase">
                    {testimonial.relatedProject.title}
                  </p>
                ) : null}
              </figure>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
