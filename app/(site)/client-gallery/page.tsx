import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessForm } from "@/components/client-gallery/AccessForm";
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
  alt?: string | null;
};

async function getAccessCover(): Promise<CoverResult> {
  return sanityFetch<CoverResult>({
    query: `*[_type == "project" && category->slug.current == "wedding" && defined(coverImage.asset)] | order(featured desc, coalesce(coverImage.asset->metadata.dimensions.width, 0) desc)[0]{
      "imageUrl": coverImage.asset->url,
      "alt": coalesce(coverImage.alt, title, "Wedding photograph")
    }`,
    tags: ["project"],
    revalidate: 3600,
    fallback: {},
  });
}

export default async function ClientGalleryAccessPage() {
  const cover = await getAccessCover();

  return (
    <main className="bg-[#0d0d0d]">
      <section className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-[1600px] lg:grid-cols-2">
        <div className="relative min-h-[52svh] overflow-hidden bg-[#1a1816] lg:min-h-full">
          {cover.imageUrl ? (
            <Image
              src={cover.imageUrl}
              alt={cover.alt || "Wedding photograph"}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover grayscale"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(145deg,#3a3632_0%,#141312_55%,#0d0d0d_100%)]"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/10"
          />
          <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8">
            <Image
              src="/oluworld-logo.png"
              alt="Oluworld Photography"
              width={694}
              height={531}
              className="h-10 w-auto sm:h-12"
            />
          </div>
        </div>

        <div className="flex items-center bg-[#0d0d0d] px-6 py-14 text-[#f6f5f3] sm:px-10 lg:px-16 xl:px-24">
          <div className="mx-auto w-full max-w-md">
            <p className="text-[0.72rem] font-medium tracking-[0.28em] text-[#d86c2c] uppercase">
              Client Galleries
            </p>
            <h1 className="font-display mt-6 text-4xl leading-[1.05] tracking-tight text-[#f6f5f3] sm:text-5xl xl:text-6xl">
              Your photos are waiting.
            </h1>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-[#f6f5f3]/68">
              Enter the private gallery code we sent you to view your
              photographs. No sign-in needed.
            </p>

            <Suspense fallback={null}>
              <AccessForm />
            </Suspense>

            <div className="mt-10 border-t border-[#f6f5f3]/10 pt-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-[#f6f5f3]/55 transition-colors hover:text-[#f6f5f3]"
              >
                <span aria-hidden="true">←</span>
                Back to website
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
