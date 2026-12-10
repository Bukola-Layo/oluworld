"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { eventForHref, track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

type CtaLinkProps = {
  href?: string | null;
  children?: ReactNode;
  variant?: "primary" | "secondary" | "light" | "light-outline" | "gold";
  className?: string;
};

const variantClasses = {
  primary:
    "bg-ink text-bone hover:bg-accent focus-visible:bg-accent dark:bg-bone dark:text-ink dark:hover:bg-accent dark:hover:text-bone dark:focus-visible:bg-accent dark:focus-visible:text-bone",
  secondary: "border border-ash text-fg hover:border-fg",
  light: "bg-bone text-ink hover:bg-bone/85",
  "light-outline":
    "border border-bone/50 text-bone hover:border-bone hover:bg-bone/10",
  gold: "bg-[#d4af37] text-ink hover:bg-[#c6a233] focus-visible:bg-[#c6a233]",
} as const;

export function CtaLink({
  href,
  children,
  variant = "primary",
  className,
}: CtaLinkProps) {
  if (!href || !children) return null;

  const classes = cn(
    "inline-flex min-h-11 items-center justify-center px-6 py-3 text-sm font-medium transition-colors duration-200 motion-reduce:transition-none",
    variantClasses[variant],
    className,
  );
  const isHttp = /^https?:\/\//.test(href);
  const isExternal = /^(https?:|mailto:|tel:)/.test(href);

  const handleClick = () => {
    track(eventForHref(href), { href, source: variant });
  };

  if (isExternal) {
    return (
      <a
        href={href}
        target={isHttp ? "_blank" : undefined}
        rel={isHttp ? "noreferrer" : undefined}
        className={classes}
        onClick={handleClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} onClick={handleClick}>
      {children}
    </Link>
  );
}
