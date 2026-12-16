import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { PrimaryNav, type ServiceLink } from "@/components/layout/PrimaryNav";

export function Header({
  services,
  categorySlugs,
}: {
  services?: ServiceLink[];
  categorySlugs?: string[];
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <Container className="flex h-24 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="Oluworld Photography, home"
          className="inline-flex w-fit shrink-0 items-center transition-opacity hover:opacity-85 focus-visible:opacity-85"
        >
          <Image
            src="/oluworld-logo.png"
            alt="Oluworld Photography"
            width={694}
            height={531}
            priority
            className="h-14 w-auto sm:h-16"
          />
        </Link>
        <div className="flex justify-end">
          <PrimaryNav services={services} categorySlugs={categorySlugs} />
        </div>
      </Container>
    </header>
  );
}
