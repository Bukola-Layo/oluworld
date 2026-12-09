"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

type ScrollToLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: `#${string}`;
  targetId: string;
  offset?: number;
};

export function ScrollToLink({
  href,
  targetId,
  offset = 0,
  onClick,
  ...props
}: ScrollToLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    event.preventDefault();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const top =
      target.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    window.history.replaceState(null, "", href);
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };

  return <Link href={href} onClick={handleClick} {...props} />;
}
