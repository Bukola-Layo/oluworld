type TrackProps = Record<string, string | number | boolean | undefined>;

export type AnalyticsEvent =
  | "project_view"
  | "category_view"
  | "cta_click"
  | "enquiry_start"
  | "enquiry_submit"
  | "enquiry_error"
  | "whatsapp_click"
  | "email_click"
  | "phone_click"
  | "instagram_click";

export function track(event: AnalyticsEvent, props?: TrackProps) {
  if (typeof window === "undefined") return;
  const payload = { event, props: props ?? {} };
  const w = window as Window & {
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, options?: { props?: TrackProps }) => void;
    umami?: { track: (event: string, props?: TrackProps) => void };
    dataLayer?: unknown[];
  };

  if (typeof w.gtag === "function") {
    w.gtag("event", event, props ?? {});
  } else if (typeof w.plausible === "function") {
    w.plausible(event, { props });
  } else if (w.umami && typeof w.umami.track === "function") {
    w.umami.track(event, props);
  } else if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push(payload);
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[track]", payload);
  }
}
