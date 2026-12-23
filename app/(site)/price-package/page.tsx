import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PricePackage } from "@/components/sections/PricePackage";
import { getPricePackagePage, getSiteSettings } from "@/lib/sanity/data";
import { buildMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [page, siteSettings] = await Promise.all([
    getPricePackagePage(),
    getSiteSettings(),
  ]);

  return buildMetadata({
    title: page?.title ?? "Price Package",
    description: page?.intro,
    image: page?.heroImage,
    seo: page?.seo,
    siteSettings,
    path: "/price-package",
  });
}

export default async function PricePackageRoute() {
  const page = await getPricePackagePage();

  if (!page) notFound();

  return <PricePackage page={page} />;
}
