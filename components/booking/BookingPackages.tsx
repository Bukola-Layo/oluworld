import type { PackageGroup } from "@/lib/content/booking-packages";
import { CtaLink } from "@/components/ui/CtaLink";
import { cn } from "@/lib/utils/cn";

type BookingPackagesProps = {
  groups: PackageGroup[];
};

export function BookingPackages({ groups }: BookingPackagesProps) {
  return (
    <div className="space-y-14 sm:space-y-16">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`pkg-${group.id}`} className="scroll-mt-28">
          <div className="max-w-2xl">
            <p className="text-gold text-[0.65rem] font-medium tracking-[0.22em] uppercase">Packages</p>
            <h2 id={`pkg-${group.id}`} className="font-display mt-3 text-3xl leading-tight tracking-tight text-balance sm:text-4xl">
              {group.title}
            </h2>
            <p className="text-stone mt-3 text-sm leading-relaxed sm:text-base">{group.subtitle}</p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {group.tiers.map((tier) => (
              <article
                key={`${group.id}-${tier.name}`}
                className={cn(
                  "border-ash/60 bg-card/40 flex h-full flex-col border p-5 sm:p-6",
                  tier.highlighted && "border-gold/50 bg-bone/60 ring-1 ring-gold/20",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-stone text-[0.65rem] font-medium tracking-[0.18em] uppercase">{tier.name}</p>
                  {tier.highlighted ? (
                    <span className="text-gold border-gold/30 bg-gold/5 rounded-full border px-2.5 py-1 text-[10px] tracking-[0.12em] uppercase">
                      Popular
                    </span>
                  ) : null}
                </div>
                <p className="font-display mt-4 text-2xl leading-none tracking-tight sm:text-3xl">{tier.price}</p>
                {tier.note ? <p className="text-stone mt-2 text-xs leading-relaxed">{tier.note}</p> : null}
                <ul className="mt-5 space-y-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="text-stone flex gap-2.5 text-sm leading-relaxed">
                      <span aria-hidden="true" className="bg-gold/70 mt-2 h-1 w-1 shrink-0 rounded-full" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-2">
                  <p className="text-stone text-xs">Select a time above, then share this package in your booking note.</p>
                </div>
              </article>
            ))}
          </div>

          {group.footnote ? <p className="text-stone mt-5 max-w-3xl text-xs leading-relaxed">{group.footnote}</p> : null}
        </section>
      ))}
      <div className="border-ash/60 bg-paper/60 flex flex-col gap-4 border p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="font-display text-xl leading-tight tracking-tight sm:text-2xl">Need a custom quote?</p>
          <p className="text-stone mt-2 max-w-xl text-sm leading-relaxed">For travel, custom coverage, videography add-ons, or a tailored package, send an enquiry.</p>
        </div>
        <CtaLink href="/contact" variant="secondary">Send an enquiry</CtaLink>
      </div>
    </div>
  );
}
