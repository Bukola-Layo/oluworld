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
                  tier.highlighted &&
                    "border-gold/50 bg-ink text-bone ring-1 ring-gold/25 dark:border-ink/20 dark:bg-gold dark:text-ink dark:ring-ink/20",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <p
                    className={cn(
                      "text-stone text-[0.65rem] font-medium tracking-[0.18em] uppercase",
                      tier.highlighted && "text-bone/70 dark:text-ink/70",
                    )}
                  >
                    {tier.name}
                  </p>
                  {tier.highlighted ? (
                    <span className="text-gold border-gold/40 bg-gold/10 rounded-full border px-2.5 py-1 text-[10px] tracking-[0.12em] uppercase dark:border-ink/25 dark:bg-ink/10 dark:text-ink">
                      Popular
                    </span>
                  ) : null}
                </div>
                <p className="font-display mt-4 text-2xl leading-none tracking-tight sm:text-3xl">
                  {tier.price}
                </p>
                {tier.note ? (
                  <p
                    className={cn(
                      "text-stone mt-2 text-xs leading-relaxed",
                      tier.highlighted && "text-bone/70 dark:text-ink/70",
                    )}
                  >
                    {tier.note}
                  </p>
                ) : null}
                <ul className="mt-5 space-y-2.5">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className={cn(
                        "text-stone flex gap-2.5 text-sm leading-relaxed",
                        tier.highlighted && "text-bone/80 dark:text-ink/80",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "bg-gold/70 mt-2 h-1 w-1 shrink-0 rounded-full",
                          tier.highlighted && "bg-gold dark:bg-ink/60",
                        )}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-2">
                  <p
                    className={cn(
                      "text-stone text-xs",
                      tier.highlighted && "text-bone/60 dark:text-ink/60",
                    )}
                  >
                    Select a time above, then share this package in your booking
                    note.
                  </p>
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
