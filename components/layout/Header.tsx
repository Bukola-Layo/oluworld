"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Container } from "@/components/layout/Container";
import { PrimaryNav, type ServiceLink } from "@/components/layout/PrimaryNav";
import { cn } from "@/lib/utils/cn";

export function Header({ services }: { services?: ServiceLink[] }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="relative z-40">
      <Container className="flex h-20 items-center justify-between gap-4">
        <Link
          href="/"
          className={cn(
            "font-display text-lg tracking-tight transition-colors",
            isHome ? "text-bone" : "text-fg",
          )}
        >
          Oluworld Photography
        </Link>
        <PrimaryNav services={services} />
      </Container>
    </header>
  );
}
