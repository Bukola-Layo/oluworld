import { FaqSection } from "@/components/sections/FaqSection";
import { Container } from "@/components/layout/Container";
import { SanityImage } from "@/components/media/SanityImage";
import { CtaLink } from "@/components/ui/CtaLink";
import { SlideIn } from "@/components/ui/slide-in";
import type {
  Cta,
  PriceCollection,
  PriceDetail,
  PricePackagePage,
  PriceRow,
} from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type PricePackageProps = {
  page: PricePackagePage;
};

function visibleCta(cta?: Cta | null): Cta | null {
  if (!cta || cta.visible === false || !cta.label || !cta.href) return null;
  return cta;
}

function paragraphs(text?: string | null, className?: string) {
  if (!text?.trim()) return null;

  return text
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph, index) => (
      <p
        key={`${index}-${paragraph.slice(0, 24)}`}
        className={cn(
          "text-stone text-sm leading-relaxed sm:text-base",
          index > 0 && "mt-4",
          className,
        )}
      >
        {paragraph.replace(/\n/g, " ")}
      </p>
    ));
}

function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-gold text-[0.7rem] font-medium tracking-[0.3em] uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}

function PriceTable({
  rows,
  valueLabel,
}: {
  rows?: PriceRow[] | null;
  valueLabel: string;
}) {
  const visibleRows = (rows ?? []).filter(
    (row) => row.service && (row.priceNgn || row.priceUsd),
  );

  if (visibleRows.length === 0) return null;

  return (
    <div className="border-ash/60 overflow-x-auto border">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-ink text-bone">
            <th scope="col" className="px-4 py-3 font-medium sm:px-5">
              Service
            </th>
            <th scope="col" className="px-4 py-3 font-medium sm:px-5">
              {valueLabel}
            </th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row, index) => (
            <tr
              key={row._key ?? `${row.service}-${index}`}
              className="border-ash/60 border-t"
            >
              <td className="text-fg px-4 py-3.5 align-top sm:px-5">
                {row.service}
              </td>
              <td className="text-fg px-4 py-3.5 align-top font-medium sm:px-5">
                <span className="whitespace-nowrap">{row.priceNgn}</span>
                {row.priceUsd ? (
                  <span className="text-stone ml-2 whitespace-nowrap text-xs font-normal">
                    ({row.priceUsd})
                  </span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DetailTable({
  rows,
  valueLabel,
}: {
  rows?: PriceDetail[] | null;
  valueLabel: string;
}) {
  const visibleRows = (rows ?? []).filter((row) => row.title && row.description);

  if (visibleRows.length === 0) return null;

  return (
    <div className="border-ash/60 overflow-x-auto border">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-ink text-bone">
            <th scope="col" className="px-4 py-3 font-medium sm:px-5">
              Service
            </th>
            <th scope="col" className="px-4 py-3 font-medium sm:px-5">
              {valueLabel}
            </th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row, index) => (
            <tr
              key={row._key ?? `${row.title}-${index}`}
              className="border-ash/60 border-t"
            >
              <td className="text-fg px-4 py-3.5 align-top sm:px-5">
                {row.title}
              </td>
              <td className="text-fg px-4 py-3.5 align-top font-medium sm:px-5">
                {row.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CollectionArticle({
  collection,
  index,
}: {
  collection: PriceCollection;
  index: number;
}) {
  const cta = visibleCta(collection.cta);
  const hasImage = Boolean(
    collection.image?.asset?._id || collection.image?.asset?.url,
  );
  const features = (collection.features ?? []).filter(Boolean);

  return (
    <article className="border-ash/60 scroll-mt-24 grid gap-8 border-t py-10 md:grid-cols-2 md:gap-12 lg:gap-16">
      <SlideIn
        className={cn(
          "bg-ash/30 relative aspect-[4/5] overflow-hidden",
          index % 2 === 1 && "md:order-2",
        )}
        delay={0.05}
      >
        {hasImage ? (
          <SanityImage
            image={collection.image}
            alt={collection.image?.alt ?? collection.name ?? "Wedding portrait"}
            sizes="(min-width: 768px) 45vw, 100vw"
            fill
            fit="cover"
          />
        ) : null}
      </SlideIn>

      <SlideIn
        className={cn("flex flex-col justify-center", index % 2 === 1 && "md:order-1")}
      >
        {collection.label ? (
          <Eyebrow className="text-xs">{collection.label}</Eyebrow>
        ) : null}
        {collection.name ? (
          <h3 className="font-display mt-3 text-3xl leading-tight tracking-tight text-balance sm:text-4xl">
            {collection.name}
          </h3>
        ) : null}
        {collection.priceNgn || collection.priceUsd ? (
          <p className="font-display text-gold mt-5 text-3xl leading-none tracking-tight sm:text-4xl">
            <span className="whitespace-nowrap">{collection.priceNgn}</span>
            {collection.priceUsd ? (
              <span className="text-stone ml-3 text-base whitespace-nowrap sm:text-lg">
                ({collection.priceUsd})
              </span>
            ) : null}
          </p>
        ) : null}
        {collection.note ? (
          <p className="text-stone mt-3 text-xs leading-relaxed sm:text-sm">
            {collection.note}
          </p>
        ) : null}
        {features.length > 0 ? (
          <ul className="mt-6 space-y-2.5">
            {features.map((feature, featureIndex) => (
              <li
                key={`${feature}-${featureIndex}`}
                className="text-stone flex gap-3 text-sm leading-relaxed"
              >
                <span
                  aria-hidden="true"
                  className="bg-gold/70 mt-2 h-1 w-1 shrink-0 rounded-full"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {cta ? (
          <div className="mt-8">
            <CtaLink href={cta.href} variant="primary">
              {cta.label}
            </CtaLink>
          </div>
        ) : null}
      </SlideIn>
    </article>
  );
}

export function PricePackage({ page }: PricePackageProps) {
  const heroCta = visibleCta(page.heroCta);
  const motionCta = visibleCta(page.motionCta);
  const finalCta = visibleCta(page.finalCta);
  const collections = (page.collections ?? []).filter((item) => item.name);
  const motionItems = (page.motionItems ?? []).filter(
    (item) => item.title && item.description,
  );
  const enhancements = page.enhancements ?? [];
  const prints = page.prints ?? [];
  const galleryImages = (page.galleryImages ?? []).filter(
    (image) => image.asset?._id || image.asset?.url,
  );
  const hasHeroImage = Boolean(
    page.heroImage?.asset?._id || page.heroImage?.asset?.url,
  );
  const contactLinks = (page.contactLinks ?? []).filter((link) =>
    visibleCta(link),
  ) as Cta[];

  return (
    <>
      <section
        aria-labelledby="price-hero-heading"
        className="bg-ink text-bone py-16 sm:py-24"
      >
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SlideIn>
            {page.eyebrow ? <Eyebrow>{page.eyebrow}</Eyebrow> : null}
            {page.heading ? (
              <h1
                id="price-hero-heading"
                className="font-display mt-5 max-w-3xl text-5xl leading-[0.95] tracking-tight text-balance sm:text-7xl"
              >
                {page.heading}
              </h1>
            ) : null}
            {page.intro ? (
              <p className="text-bone/75 mt-7 max-w-2xl text-base leading-relaxed sm:text-lg">
                {page.intro}
              </p>
            ) : null}
            {page.location ? (
              <Eyebrow className="text-bone/60 mt-6 text-[0.65rem]">
                {page.location}
              </Eyebrow>
            ) : null}
            {heroCta ? (
              <div className="mt-9">
                <CtaLink href={heroCta.href} variant="light">
                  {heroCta.label}
                </CtaLink>
              </div>
            ) : null}
          </SlideIn>

          {hasHeroImage ? (
            <SlideIn className="bg-bone/10 relative aspect-[4/5] overflow-hidden" delay={0.1}>
              <SanityImage
                image={page.heroImage}
                alt={page.heroImage?.alt ?? page.heading ?? "Wedding portrait"}
                sizes="(min-width: 1024px) 45vw, 100vw"
                fill
                fit="cover"
                priority
              />
            </SlideIn>
          ) : null}
        </Container>
      </section>

      {collections.length > 0 || page.collectionsHeading ? (
        <section
          id="collections"
          aria-labelledby="price-collections-heading"
          className="scroll-mt-24 py-16 sm:py-24"
        >
          <Container>
            <div className="max-w-3xl">
              {page.collectionsEyebrow ? (
                <Eyebrow>{page.collectionsEyebrow}</Eyebrow>
              ) : null}
              {page.collectionsHeading ? (
                <h2
                  id="price-collections-heading"
                  className="font-display mt-4 text-4xl leading-tight tracking-tight text-balance sm:text-5xl"
                >
                  {page.collectionsHeading}
                </h2>
              ) : null}
              {page.collectionsIntro ? (
                <p className="text-stone mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
                  {page.collectionsIntro}
                </p>
              ) : null}
            </div>
            <div className="mt-10">
              {collections.map((collection, index) => (
                <CollectionArticle
                  key={collection._key ?? `${collection.name}-${index}`}
                  collection={collection}
                  index={index}
                />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {motionItems.length > 0 || page.motionHeading ? (
        <section
          aria-labelledby="price-motion-heading"
          className="bg-ink text-bone py-16 sm:py-24"
        >
          <Container className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              {page.motionEyebrow ? <Eyebrow>{page.motionEyebrow}</Eyebrow> : null}
              {page.motionHeading ? (
                <h2
                  id="price-motion-heading"
                  className="font-display mt-4 text-4xl leading-tight tracking-tight text-balance sm:text-5xl"
                >
                  {page.motionHeading}
                </h2>
              ) : null}
              {motionCta ? (
                <div className="mt-8">
                  <CtaLink href={motionCta.href} variant="light">
                    {motionCta.label}
                  </CtaLink>
                </div>
              ) : null}
            </div>
            <div className="lg:col-span-7">
              {motionItems.map((item, index) => (
                <div
                  key={item._key ?? `${item.title}-${index}`}
                  className="border-bone/20 border-t py-6 first:pt-0"
                >
                  {item.title ? (
                    <h3 className="font-display text-2xl leading-tight tracking-tight sm:text-3xl">
                      {item.title}
                    </h3>
                  ) : null}
                  {item.description ? (
                    <p className="text-bone/70 mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
                      {item.description}
                    </p>
                  ) : null}
                </div>
              ))}
              {page.motionNote ? (
                <p className="text-bone/55 mt-6 text-xs leading-relaxed sm:text-sm">
                  {page.motionNote}
                </p>
              ) : null}
            </div>
          </Container>
        </section>
      ) : null}

      {enhancements.length > 0 || prints.length > 0 ? (
        <section
          id="extras"
          aria-labelledby="price-enhancements-heading"
          className="scroll-mt-24 py-16 sm:py-24"
        >
          <Container>
            {page.enhancementsEyebrow ? (
              <Eyebrow>{page.enhancementsEyebrow}</Eyebrow>
            ) : null}
            {page.enhancementsHeading ? (
              <h2
                id="price-enhancements-heading"
                className="font-display mt-4 text-4xl leading-tight tracking-tight text-balance sm:text-5xl"
              >
                {page.enhancementsHeading}
              </h2>
            ) : null}
            <div className="mt-8">
              <PriceTable rows={enhancements} valueLabel="Investment" />
            </div>

            {prints.length > 0 ? (
              <div className="mt-14">
                {page.printsHeading ? (
                  <h2 className="font-display text-4xl leading-tight tracking-tight text-balance sm:text-5xl">
                    {page.printsHeading}
                  </h2>
                ) : null}
                <div className="mt-8">
                  <PriceTable rows={prints} valueLabel="Investment" />
                </div>
              </div>
            ) : null}

            {page.enhancementsNote ? (
              <p className="text-stone mt-6 max-w-3xl text-xs leading-relaxed sm:text-sm">
                {page.enhancementsNote}
              </p>
            ) : null}
          </Container>
        </section>
      ) : null}

      {galleryImages.length > 0 || page.galleryHeading ? (
        <section
          aria-labelledby="price-gallery-heading"
          className="bg-ink text-bone py-16 sm:py-24"
        >
          <Container>
            {page.galleryHeading ? (
              <h2
                id="price-gallery-heading"
                className="font-display text-4xl leading-tight tracking-tight text-balance sm:text-5xl"
              >
                {page.galleryHeading}
              </h2>
            ) : null}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {galleryImages.map((image, index) => (
                <div
                  key={image.asset?._id ?? `${image.alt ?? "gallery"}-${index}`}
                  className="bg-bone/10 relative aspect-[3/4] overflow-hidden sm:aspect-[4/5]"
                >
                  <SanityImage
                    image={image}
                    alt={image.alt ?? "Selected Oluworld wedding photograph"}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 50vw"
                    fill
                    fit="cover"
                    priority={index < 3}
                  />
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <section
        id="terms"
        aria-labelledby="price-terms-heading"
        className="scroll-mt-24 py-16 sm:py-24"
      >
        <Container>
          <div className="max-w-4xl">
            {page.termsEyebrow ? <Eyebrow>{page.termsEyebrow}</Eyebrow> : null}
            {page.termsHeading ? (
              <h2
                id="price-terms-heading"
                className="font-display mt-4 text-4xl leading-tight tracking-tight text-balance sm:text-5xl"
              >
                {page.termsHeading}
              </h2>
            ) : null}
            <div className="mt-6 max-w-3xl">{paragraphs(page.bookingProcess)}</div>
            <div className="mt-4 max-w-3xl">{paragraphs(page.bookingTerms)}</div>
          </div>

          {page.deliveryHeading ? (
            <div className="mt-14">
              <h3 className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">
                {page.deliveryHeading}
              </h3>
              <div className="mt-6">
                <DetailTable rows={page.deliveryRows} valueLabel="Estimated target" />
              </div>
              {page.deliveryNote ? (
                <p className="text-stone mt-4 max-w-3xl text-xs leading-relaxed sm:text-sm">
                  {page.deliveryNote}
                </p>
              ) : null}
            </div>
          ) : null}
        </Container>
      </section>

      {page.faqHeading || (page.faqs ?? []).length > 0 ? (
        <FaqSection
          heading={page.faqHeading ?? undefined}
          faqs={page.faqs}
          className="border-ash/60 border-t"
        />
      ) : null}

      <section
        id="contact"
        aria-labelledby="price-final-heading"
        className="scroll-mt-24 bg-black py-20 text-bone sm:py-28"
      >
        <Container className="max-w-4xl text-center">
          {page.finalEyebrow ? (
            <Eyebrow className="text-bone/60">{page.finalEyebrow}</Eyebrow>
          ) : null}
          {page.finalHeading ? (
            <h2
              id="price-final-heading"
              className="font-display mt-4 text-4xl leading-tight tracking-tight text-balance sm:text-6xl"
            >
              {page.finalHeading}
            </h2>
          ) : null}
          {finalCta ? (
            <div className="mt-8 flex justify-center">
              <CtaLink href={finalCta.href} variant="light">
                {finalCta.label}
              </CtaLink>
            </div>
          ) : null}
          {contactLinks.length > 0 ? (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              {contactLinks.map((link, index) => (
                <CtaLink
                  key={`${link.label ?? "contact"}-${index}`}
                  href={link.href}
                  variant="light-outline"
                  className="text-xs sm:text-sm"
                >
                  {link.label}
                </CtaLink>
              ))}
            </div>
          ) : null}
          {page.currencyNote ? (
            <p className="text-bone/50 mx-auto mt-12 max-w-3xl text-xs leading-relaxed">
              {page.currencyNote}
            </p>
          ) : null}
        </Container>
      </section>
    </>
  );
}
