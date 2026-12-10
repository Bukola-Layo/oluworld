import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { PrimaryNav, type ServiceLink } from "@/components/layout/PrimaryNav";

export function Header({ services }: { services?: ServiceLink[] }) {
  return (
    <header className="relative z-40">
      <Container className="grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-4">
        <Link
          href="/"
          aria-label="Oluworld Photography — home"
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
        <div className="flex justify-center">
          <PrimaryNav services={services} />
        </div>
        <div aria-hidden="true" />
      </Container>
    </header>
  );
}
