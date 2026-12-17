/**
 * Minimal, privacy-friendly event tracking.
 *
 * Events are pushed to `window.dataLayer` (Google Tag Manager / GA4) and to
 * `window.gtag` if either is installed, and are otherwise ignored. Only the
 * event name and non-personal context (which button, which page, which form)
 * are sent — never anything a visitor types into a form.
 *
 * Event names
 *   cta_click                      — any tracked call-to-action ({ cta, location, href })
 *   personal_training_application_viewed / _started / _step_completed ({ step }) / _submitted / _failed / _opened_new_tab
 *   coaching_enquiry_viewed / _started / _step_completed ({ step }) / _submitted / _failed / _opened_new_tab
 *   instagram_click                — any link to Instagram ({ location })
 */

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (command: "event", name: string, params?: Params) => void;
  }
}

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const payload = { ...params, page_path: window.location.pathname };
  try {
    window.dataLayer?.push({ event, ...payload });
    window.gtag?.("event", event, payload);
  } catch {
    // Analytics must never break the page.
  }
  if (process.env.NODE_ENV === "development") {
    console.debug("[track]", event, payload);
  }
}
