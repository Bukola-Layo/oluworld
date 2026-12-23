import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AccessForm } from "@/components/client-gallery/AccessForm";
import { Container } from "@/components/layout/Container";
import { sanityFetch } from "@/lib/sanity/client";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Client Gallery",
  description:
    "Enter your private gallery code to view your photographs from Oluworld Photography.",
  path: "/client-gallery",
  noIndex: true,
});

type CoverResult = {
  imageUrl?: string | null;
};

const PORTFOLIO_COVER_SRC = "/portfolio-cover.jpeg";

async function getAccessCover(): Promise<CoverResult> {
  return sanityFetch<CoverResult>({
    query: `*[_type == "project" && category->slug.current == "wedding" && defined(coverImage.asset)] | order(featured desc, coalesce(coverImage.asset->metadata.dimensions.width, 0) desc)[0]{
      "imageUrl": coverImage.asset->url
    }`,
    tags: ["project"],
    revalidate: 3600,
    fallback: {},
  });
}

export default async function ClientGalleryAccessPage() {
  const cover = await getAccessCover();
  const coverSrc = cover.imageUrl || PORTFOLIO_COVER_SRC;

  return (
    <div className="bg-ink">
      <section
        aria-label="Client gallery access"
        className="relative isolate -mt-24 flex min-h-[100svh] flex-col justify-end overflow-hidden"
      >
        <div className="absolute inset-0 -z-10 bg-ink">
          <Image
            src={coverSrc}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/25"
        />

        <Container className="relative pb-12 pt-44 sm:pb-16 sm:pt-56 lg:pt-64">
          <div className="max-w-lg">
            <p className="text-bone/70 text-[0.7rem] font-medium tracking-[0.3em] uppercase">
              Client Galleries
            </p>
            <h1 className="font-display mt-5 text-5xl leading-[0.95] font-semibold tracking-tight text-balance text-bone sm:text-7xl lg:text-8xl">
              Your photos are waiting.
            </h1>
            <p className="text-bone/75 mt-6 max-w-md text-base leading-relaxed sm:text-lg">
              Enter the private gallery code we sent you to view your
              photographs. No sign-in needed.
            </p>

            <Suspense fallback={null}>
              <AccessForm />
            </Suspense>

            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-2 text-sm text-bone/55 transition-colors hover:text-bone"
            >
              <span aria-hidden="true">←</span>
              Back to website
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
