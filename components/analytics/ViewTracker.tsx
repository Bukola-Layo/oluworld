"use client";

import { useEffect, useRef } from "react";
import { track, type AnalyticsEvent, type TrackProps } from "@/lib/analytics/track";

type ViewTrackerProps = {
  event: AnalyticsEvent;
  props?: TrackProps;
};

export function ViewTracker({ event, props }: ViewTrackerProps) {
  const fired = useRef(false);
  const propsRef = useRef(props);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    track(event, propsRef.current);
  }, [event]);

  return null;
}
