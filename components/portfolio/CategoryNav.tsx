"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import type { Category } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type CategoryNavProps = {
  categories?: Category[] | null;
  activeSlug?: string | null;
  className?: string;
  onSelect?: (slug: string | null) => void;
};

export function CategoryNav({
  categories,
  activeSlug,
  className,
  onSelect,
}: CategoryNavProps) {
  const pathname = usePathname();
  const isControlled = typeof onSelect === "function";
  const visibleCategories = (categories ?? []).flatMap((category) => {
    if (!category.slug || !category.title) return [];
    return [category];
  });

  const items = [
    { label: "All work", href: "/portfolio", slug: null as string | null },
    ...visibleCategories.map((category) => ({
      label: category.title as string,
      href: `/portfolio/${category.slug}`,
      slug: category.slug as string,
    })),
  ];

  return (
    <nav aria-label="Portfolio categories" className={cn("w-full sm:w-auto", className)}>
      <div className="flex w-full justify-start sm:justify-end">
        <div className="border-ash/60 bg-card/80 flex max-w-full items-center gap-1 overflow-x-auto rounded-full border px-1 py-1 shadow-sm backdrop-blur-lg">
          {items.map((item) => {
            const isActive = isControlled
              ? item.slug === (activeSlug ?? null)
              : item.slug
                ? activeSlug === item.slug || pathname.startsWith(item.href)
                : pathname === "/portfolio";

            const tabClassName = cn(
              "relative shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors",
              "text-stone hover:text-[#d4af37]",
              isActive && "bg-ash/20 text-[#d4af37]",
            );

            const content = (
              <>
                {item.label}
                {isActive ? (
                  <motion.div
                    layoutId="portfolio-category-nav"
                    className="absolute inset-0 -z-10 w-full rounded-full bg-[#d4af37]/5"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    <div className="absolute -top-2 left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-[#d4af37]">
                      <div className="absolute -top-2 -left-2 h-6 w-12 rounded-full bg-[#d4af37]/20 blur-md" />
                      <div className="absolute -top-1 h-6 w-8 rounded-full bg-[#d4af37]/20 blur-md" />
                      <div className="absolute top-0 left-2 h-4 w-4 rounded-full bg-[#d4af37]/20 blur-sm" />
                    </div>
                  </motion.div>
                ) : null}
              </>
            );

            if (isControlled) {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => onSelect?.(item.slug)}
                  aria-pressed={isActive}
                  className={tabClassName}
                >
                  {content}
                </button>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={tabClassName}
              >
                {content}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
