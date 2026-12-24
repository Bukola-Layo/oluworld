import { useEffect, useRef, useState } from "react";

export type PaneBleed = { width: number; marginLeft: number } | null;

export function usePaneBleed() {
  const bleedHostRef = useRef<HTMLDivElement>(null);
  const appliedMargin = useRef(0);
  const [bleed, setBleed] = useState<PaneBleed>(null);

  useEffect(() => {
    const host = bleedHostRef.current;
    if (!host) return;
    const pane = host.closest('[data-ui="Pane"]') as HTMLElement | null;
    if (!pane) return;

    const update = () => {
      const paneRect = pane.getBoundingClientRect();
      const hostRect = host.getBoundingClientRect();
      const naturalLeft = hostRect.left - appliedMargin.current;
      const marginLeft = -(naturalLeft - paneRect.left - pane.clientLeft);
      appliedMargin.current = marginLeft;
      setBleed({ width: pane.clientWidth, marginLeft });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(pane);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return { bleedHostRef, bleed };
}
