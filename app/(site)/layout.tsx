import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { FloatingWhatsAppButton } from "@/components/ui/FloatingWhatsAppButton";
import { getCategories, getServices, getSiteSettings } from "@/lib/sanity/data";
import { getImageUrl } from "@/lib/sanity/image";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [services, siteSettings, categories] = await Promise.all([
    getServices(),
    getSiteSettings(),
    getCategories(),
  ]);
  const serviceLinks = services
    .filter((service) => service.visible !== false)
    .map((service) => ({
      title: service.title,
      slug: service.slug,
      summary: service.summary,
      imageUrl: getImageUrl(service.coverImage),
    }));
  const categorySlugs = categories.flatMap((category) =>
    category.slug ? [category.slug] : [],
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-bone dark:focus:bg-bone dark:focus:text-ink"
      >
        Skip to content
      </a>
      <Header services={serviceLinks} categorySlugs={categorySlugs} />
      <main id="main" className="flex-1 pt-24">
        {children}
      </main>
      <Footer />
      <FloatingWhatsAppButton phoneNumber={siteSettings?.whatsappNumber} />
    </div>
  );
}
