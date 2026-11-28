/**
 * Thin, privacy-friendly analytics wrapper. Provider is TBD: when chosen
 * (e.g. Plausible or Umami, both cookieless), wire it here only.
 */
export type AnalyticsEvent = "view_story" | "start_form" | "registered" | "waitlisted" | "subscribed" | "inquiry_sent";

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string | number> }) => void;
  }
}

export function track(event: AnalyticsEvent, props?: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  try {
    window.plausible?.(event, props ? { props } : undefined);
    if (process.env.NODE_ENV === "development") console.debug("[analytics]", event, props ?? "");
  } catch {
    /* analytics must never break the page */
  }
}
