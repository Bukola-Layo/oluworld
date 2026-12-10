"use client";

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import {
  eventForHref,
  track,
  type AnalyticsEvent,
  type TrackProps,
} from "@/lib/analytics/track";

type TrackedAnchorProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  event?: AnalyticsEvent;
  trackProps?: TrackProps;
  children?: ReactNode;
};

export function TrackedAnchor({
  event,
  trackProps,
  onClick,
  children,
  ...rest
}: TrackedAnchorProps) {
  const handleClick = (clickEvent: MouseEvent<HTMLAnchorElement>) => {
    track(event ?? eventForHref(rest.href), trackProps);
    onClick?.(clickEvent);
  };

  return (
    <a {...rest} onClick={handleClick}>
      {children}
    </a>
  );
}
