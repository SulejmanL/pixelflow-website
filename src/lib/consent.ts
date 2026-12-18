const KEY = "pf_analytics_consent";
const GA_ID = "G-GQVXWWF0L9";

export type Consent = "granted" | "denied" | null;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function getConsent(): Consent {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

let analyticsLoaded = false;

/** Loads Google Analytics. Only ever called after the visitor has accepted analytics. */
export function loadAnalytics() {
  if (analyticsLoaded) return;
  analyticsLoaded = true;
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = false;
  window.dataLayer = window.dataLayer || [];
  // gtag.js only understands `arguments` objects in the dataLayer, not arrays.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

export function setConsent(value: "granted" | "denied") {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    /* storage unavailable, choice applies to this page view only */
  }
  if (value === "granted") loadAnalytics();
  else (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = true;
}

/** Starts analytics on page load for visitors who already accepted earlier. */
export function initConsent() {
  if (getConsent() !== "granted") return;
  const start = () => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(loadAnalytics, { timeout: 3000 });
    else globalThis.setTimeout(loadAnalytics, 2000);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

export const CONSENT_OPEN_EVENT = "pf-consent-open";
