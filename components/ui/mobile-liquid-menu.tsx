"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils/cn";

type MenuItem = {
  name: string;
  url: string;
  cta?: boolean;
};

const ease = [0.22, 1, 0.36, 1] as const;

function MenuLabel({
  label,
  isOpen,
  index,
  active,
  cta,
}: {
  label: string;
  isOpen: boolean;
  index: number;
  active?: boolean;
  cta?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const animatingRef = useRef(false);
  const pendingLeaveRef = useRef(false);
  const chars = label.split("");
  const lockDuration = 30 * chars.length + 300;

  const handleEnter = useCallback(() => {
    pendingLeaveRef.current = false;
    if (hovered) return;
    setHovered(true);
    animatingRef.current = true;
    setTimeout(() => {
      animatingRef.current = false;
      if (pendingLeaveRef.current) {
        pendingLeaveRef.current = false;
        setHovered(false);
      }
    }, lockDuration);
  }, [hovered, lockDuration]);

  const handleLeave = useCallback(() => {
    if (animatingRef.current) {
      pendingLeaveRef.current = true;
    } else {
      setHovered(false);
    }
  }, []);

  return (
    <motion.span
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={cn(
        "block overflow-hidden text-[1.35rem] leading-none tracking-[-0.02em] uppercase sm:text-[1.5rem]",
        cta ? "text-[#d4af37]" : active ? "text-[#d4af37]" : "text-bone",
      )}
      style={{ height: "1em" }}
      animate={{ opacity: isOpen ? 1 : 0 }}
      transition={{
        duration: 0.4,
        delay: isOpen ? 0.35 + 0.06 * index : 0,
        ease,
      }}
    >
      <span className="flex justify-center">
        {chars.map((char, i) => (
          <span
            key={`${label}-${i}`}
            className="inline-block overflow-hidden"
            style={{ height: "1em" }}
          >
            <span
              className="flex flex-col"
              style={{
                transitionProperty: "transform",
                transitionDuration: hovered ? "800ms" : "0ms",
                transitionDelay: hovered ? `${30 * i}ms` : "0ms",
                transform: hovered ? "translateY(-50%)" : "translateY(0%)",
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <span className="block" style={{ height: "1em", lineHeight: "1em" }}>
                {char === " " ? "\u00A0" : char}
              </span>
              <span
                className="block"
                style={{ height: "1em", lineHeight: "1em" }}
                aria-hidden
              >
                {char === " " ? "\u00A0" : char}
              </span>
            </span>
          </span>
        ))}
      </span>
    </motion.span>
  );
}

export function MobileLiquidMenu({
  items,
  extra,
}: {
  items: MenuItem[];
  extra?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (isOpen) setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <motion.div
      ref={containerRef}
      className="absolute right-4 top-3 z-[100] sm:right-6 md:hidden"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease }}
    >
      <motion.nav
        aria-label="Mobile navigation"
        className="relative flex flex-col overflow-hidden shadow-lg"
        style={{ cursor: isOpen ? "default" : "pointer" }}
        animate={{
          width: isOpen ? 280 : 132,
          height: isOpen ? Math.max(320, 108 + items.length * 44) : 48,
          borderRadius: isOpen ? 28 : 72,
        }}
        transition={{
          duration: 0.8,
          ease,
          height: { duration: isOpen ? 0.8 : 0.2 },
        }}
        onClick={() => {
          if (!isOpen) setIsOpen(true);
        }}
      >
        <motion.div
          className="absolute inset-0 border"
          animate={{
            backgroundColor: isOpen ? "#d4af37" : "rgba(246, 245, 243, 0.94)",
            borderColor: isOpen ? "#d4af37" : "rgba(203, 200, 194, 0.75)",
          }}
          transition={{ duration: isOpen ? 0.12 : 0.3, ease }}
          style={{ borderRadius: "inherit" }}
        />

        <motion.div
          className="absolute left-1/2 bg-ink"
          style={{
            width: "220%",
            height: "220%",
            borderRadius: "50%",
            x: "-50%",
          }}
          animate={{ bottom: isOpen ? "-20%" : "-220%" }}
          transition={{ duration: 0.8, ease, delay: isOpen ? 0.08 : 0 }}
        />

        <div
          className="relative z-10 flex flex-col items-center justify-center gap-5 px-6"
          style={{
            pointerEvents: isOpen ? "auto" : "none",
            opacity: isOpen ? 1 : 0,
            flex: isOpen ? 1 : 0,
            overflow: "hidden",
            paddingTop: isOpen ? 28 : 0,
          }}
        >
          {items.map((item, index) => {
            const active =
              item.url === "/" ? pathname === "/" : pathname.startsWith(item.url);
            return (
              <Link
                key={item.url}
                href={item.url}
                aria-current={active ? "page" : undefined}
                onClick={() => setIsOpen(false)}
                className="font-display rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
              >
                <MenuLabel
                  label={item.name}
                  isOpen={isOpen}
                  index={index}
                  active={active}
                  cta={item.cta}
                />
              </Link>
            );
          })}
          {extra ? (
            <motion.div
              animate={{ opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.35, delay: isOpen ? 0.45 : 0, ease }}
              className="mt-1 text-bone [&_button]:text-bone [&_button]:hover:text-[#d4af37]"
            >
              {extra}
            </motion.div>
          ) : null}
        </div>

        <motion.button
          type="button"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          className="relative z-10 flex w-full shrink-0 cursor-pointer items-center justify-between"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen((v) => !v);
          }}
          animate={{
            paddingLeft: isOpen ? 24 : 18,
            paddingRight: isOpen ? 24 : 18,
            paddingBottom: isOpen ? 20 : 0,
            height: 48,
          }}
          transition={{ duration: 0.8, ease }}
        >
          <motion.span
            className="text-[13px] font-medium tracking-[0.16em] uppercase"
            animate={{ color: isOpen ? "#f6f5f3" : "#1c1b19" }}
            transition={{ duration: 0.3, ease }}
          >
            Menu
          </motion.span>
          <span className="relative flex h-6 w-6 items-center justify-center">
            <motion.span
              className="absolute block h-[1.5px] w-[18px] rounded-full"
              animate={{
                rotate: isOpen ? 45 : 0,
                y: isOpen ? 0 : -3,
                backgroundColor: isOpen ? "#f6f5f3" : "#1c1b19",
              }}
              transition={{ duration: 0.4, ease }}
            />
            <motion.span
              className="absolute block h-[1.5px] w-[18px] rounded-full"
              animate={{
                rotate: isOpen ? -45 : 0,
                y: isOpen ? 0 : 3,
                backgroundColor: isOpen ? "#f6f5f3" : "#1c1b19",
              }}
              transition={{ duration: 0.4, ease }}
            />
          </span>
        </motion.button>
      </motion.nav>
    </motion.div>
  );
}
