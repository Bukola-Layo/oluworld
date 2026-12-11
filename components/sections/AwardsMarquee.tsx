import { Container } from "@/components/layout/Container";
import { cn } from "@/lib/utils/cn";

const DEFAULT_ITEMS = [
  "Award-Winning Photography",
  "Recognized for Visual Storytelling",
  "Trusted by Couples & Brands",
  "Timeless Wedding Moments",
  "Portrait & Lifestyle Excellence",
  "Celebrated Creative Studio",
];

type AwardsMarqueeProps = {
  items?: string[] | null;
  label?: string;
  className?: string;
};

export function AwardsMarquee({
  items,
  label = "Awards & Recognition",
  className,
}: AwardsMarqueeProps) {
  const list = (items ?? []).map((item) => item.trim()).filter(Boolean);
  const display = list.length > 0 ? list : DEFAULT_ITEMS;
  const loop = [...display, ...display];

  return (
    <section
      aria-label={label}
      className={cn("border-y border-ash/50 bg-paper py-5 sm:py-6", className)}
    >
      <Container className="mb-4 flex items-center gap-4">
        <span className="text-stone text-[11px] font-medium tracking-[0.22em] uppercase">
          {label}
        </span>
        <span aria-hidden="true" className="bg-ash/70 h-px flex-1" />
      </Container>

      <div className="group relative overflow-hidden">
        <div className="from-paper pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r to-transparent sm:w-16" />
        <div className="from-paper pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l to-transparent sm:w-16" />

        <div className="motion-reduce:animate-none flex w-max animate-[awards-marquee_28s_linear_infinite] items-center gap-8 group-hover:[animation-play-state:paused] sm:gap-12">
          {loop.map((item, index) => (
            <span
              key={`${item}-${index}`}
              aria-hidden={index >= display.length}
              className="text-fg/85 font-display inline-flex items-center gap-8 text-xl tracking-tight sm:gap-12 sm:text-2xl"
            >
              <span>{item}</span>
              <span
                aria-hidden="true"
                className="bg-gold/70 inline-block h-1.5 w-1.5 rotate-45"
              />
            </span>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes awards-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
