"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils/cn";

export type NavIconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
  "aria-hidden"?: boolean;
};

export interface NavSubItem {
  name: string;
  url: string;
  description?: string | null;
  image?: string | null;
}

export interface NavItem {
  name: string;
  url: string;
  icon: React.ComponentType<NavIconProps>;
  items?: NavSubItem[];
  cta?: boolean;
}

interface NavBarProps {
  items: NavItem[];
  className?: string;
  extra?: React.ReactNode;
}

const itemBase =
  "relative shrink-0 cursor-pointer rounded-full px-2 py-2.5 text-sm font-medium transition-colors sm:px-5";

function ActiveIndicator() {
  return (
    <motion.div
      layoutId="tubelight"
      className="absolute inset-0 -z-10 w-full rounded-full bg-[#d4af37]/5"
      initial={false}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30,
      }}
    >
      <div className="absolute -top-2 left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-[#d4af37]">
        <div className="absolute -top-2 -left-2 h-6 w-12 rounded-full bg-[#d4af37]/20 blur-md" />
        <div className="absolute -top-1 h-6 w-8 rounded-full bg-[#d4af37]/20 blur-md" />
        <div className="absolute top-0 left-2 h-4 w-4 rounded-full bg-[#d4af37]/20 blur-sm" />
      </div>
    </motion.div>
  );
}

function ChevronIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5 transition-transform duration-300 group-data-[open=true]:rotate-180"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function NavBar({ items, className, extra }: NavBarProps) {
  const pathname = usePathname();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 mb-6 flex justify-center sm:static sm:mb-0 sm:block",
        className,
      )}
    >
      <div className="border-ash/60 bg-card/80 flex max-w-[calc(100vw-1.5rem)] items-center gap-0 overflow-x-auto rounded-full border px-1.5 py-1.5 shadow-sm backdrop-blur-lg sm:gap-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:overflow-visible">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.url === "/" ? pathname === "/" : pathname.startsWith(item.url);
          const hasMenu = Boolean(item.items && item.items.length > 0);

          if (hasMenu) {
            const isOpen = activeMenu === item.name;

            return (
              <div
                key={item.url}
                className="relative"
                onMouseEnter={() => setActiveMenu(item.name)}
                onMouseLeave={() => setActiveMenu(null)}
              >
                <Link
                  href={item.url}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    itemBase,
                    "text-stone hover:text-[#d4af37] flex items-center md:hidden",
                    isActive && "bg-ash/20 text-[#d4af37]",
                  )}
                >
                  <Icon size={18} strokeWidth={2.25} aria-hidden />
                </Link>

                <button
                  type="button"
                  data-open={isOpen}
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  onFocus={() => setActiveMenu(item.name)}
                  className={cn(
                    itemBase,
                    "group text-stone hover:text-[#d4af37] hidden items-center gap-1 md:inline-flex",
                    isActive && "bg-ash/20 text-[#d4af37]",
                  )}
                >
                  {item.name}
                  <ChevronIcon />
                  {isActive ? <ActiveIndicator /> : null}
                </button>

                <AnimatePresence>
                  {isOpen ? (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.94, x: "-50%" }}
                      animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
                      exit={{ opacity: 0, y: 8, scale: 0.96, x: "-50%" }}
                      transition={{
                        type: "spring",
                        mass: 0.5,
                        damping: 20,
                        stiffness: 260,
                      }}
                      className="absolute top-full left-1/2 z-50 hidden origin-top pt-3 md:block"
                    >
                      <div className="border-ash/60 bg-card/95 w-[min(56rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border p-2 shadow-xl backdrop-blur-xl">
                        <p className="text-stone px-3 py-2 text-[0.65rem] font-medium tracking-[0.2em] uppercase">
                          Services
                        </p>
                        <div className="grid grid-cols-1 gap-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {item.items?.map((sub) => {
                            const subActive = pathname === sub.url;

                            return (
                              <Link
                                key={sub.url}
                                href={sub.url}
                                onClick={() => setActiveMenu(null)}
                                aria-current={subActive ? "page" : undefined}
                                className={cn(
                                  "group flex items-start gap-3 rounded-xl p-2 transition-colors",
                                  "hover:bg-ash/20",
                                  subActive && "bg-ash/20",
                                )}
                              >
                                <div className="bg-ash/30 relative h-16 w-24 shrink-0 overflow-hidden rounded-md">
                                  {sub.image ? (
                                    <Image
                                      src={sub.image}
                                      alt={sub.name}
                                      fill
                                      sizes="96px"
                                      className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                                    />
                                  ) : null}
                                </div>
                                <div className="min-w-0">
                                  <h4
                                    className={cn(
                                      "text-fg text-sm leading-tight font-medium transition-colors group-hover:text-[#d4af37]",
                                      subActive && "text-[#d4af37]",
                                    )}
                                  >
                                    {sub.name}
                                  </h4>
                                  {sub.description ? (
                                    <p className="text-stone mt-1 line-clamp-2 text-xs leading-relaxed">
                                      {sub.description}
                                    </p>
                                  ) : null}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          }

          if (item.cta) {
            return (
              <Link
                key={item.url}
                href={item.url}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-2 rounded-full bg-[#d4af37] px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-[#c6a233] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37] sm:px-5",
                )}
              >
                <span className="hidden md:inline">{item.name}</span>
                <span className="md:hidden">
                  <Icon size={18} strokeWidth={2.25} aria-hidden />
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.url}
              href={item.url}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                itemBase,
                "text-stone hover:text-[#d4af37]",
                isActive && "bg-ash/20 text-[#d4af37]",
              )}
            >
              <span className="hidden md:inline">{item.name}</span>
              <span className="md:hidden">
                <Icon size={18} strokeWidth={2.25} aria-hidden />
              </span>
              {isActive && <ActiveIndicator />}
            </Link>
          );
        })}
        {extra ? (
          <>
            <span aria-hidden="true" className="bg-ash/60 mx-1 h-6 w-px" />
            {extra}
          </>
        ) : null}
      </div>
    </div>
  );
}
