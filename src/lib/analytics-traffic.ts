const INTERNAL_KEY = "rs_analytics_internal";
let internal = false;
const isCrawler = (userAgent: string | undefined) => /Googlebot|Google-InspectionTool|AdsBot-Google|Mediapartners-Google|bingbot|HeadlessChrome|\b(?:bot|crawler|spider)\b/i.test(userAgent || "");
type AnalyticsStorage = Pick<Storage, "getItem" | "setItem"> & Partial<Pick<Storage, "removeItem">>;

/** Explicit operator opt-out; never infer internal traffic from source names. */
export function isInternalAnalyticsSession(context: { webdriver?: boolean; userAgent?: string; search?: string; storage?: AnalyticsStorage | null }): boolean {
  if (isCrawler(context.userAgent)) return true;
  const choice = new URLSearchParams(context.search || "").get("rs_analytics");
  try {
    if (choice === "internal") context.storage?.setItem(INTERNAL_KEY, "1");
    if (choice === "off") context.storage?.removeItem?.(INTERNAL_KEY);
    return context.webdriver === true || choice === "internal"
      || (choice !== "off" && context.storage?.getItem(INTERNAL_KEY) === "1");
  } catch { return context.webdriver === true || choice === "internal"; }
}

function browserStorage(name: "localStorage" | "sessionStorage"): Storage | null {
  try { return window[name]; } catch { return null; }
}

/** Update both stores independently; memory covers blocked browser storage. */
export function setInternalAnalyticsOptOut(enabled: boolean): void {
  if (typeof window === "undefined") return;
  internal = enabled;
  for (const name of ["localStorage", "sessionStorage"] as const) {
    try {
      const storage = browserStorage(name);
      if (enabled) storage?.setItem(INTERNAL_KEY, "1");
      else storage?.removeItem(INTERNAL_KEY);
    } catch { /* The other store and memory remain usable. */ }
  }
}

/** Operator choice only, for the status page; host/path/webdriver are separate. */
export function isInternalAnalyticsOptedOut(): boolean {
  if (typeof window === "undefined") return false;
  const choice = new URLSearchParams(window.location.search).get("rs_analytics");
  // Process URL choices before the memory latch, including same-load opt-in.
  if (choice === "internal" || choice === "off") {
    setInternalAnalyticsOptOut(choice === "internal");
    return choice === "internal";
  }
  if (internal) return true;
  for (const name of ["localStorage", "sessionStorage"] as const) {
    try {
      if (browserStorage(name)?.getItem(INTERNAL_KEY) === "1") return true;
    } catch { /* Fall through to the other store. */ }
  }
  return false;
}

/**
 * Shared public measurement gate. Future GA4 must call this; no GA4 is added here.
 * Draft PR #21 adds isAnalyticsBlocked() at sanitizeAnalyticsEvent / PublicAnalytics;
 * integration must preserve both that guest privacy check and this operator check.
 */
export function shouldSuppressPublicAnalytics(): boolean {
  if (typeof window === "undefined") return false;
  // Crawler suppression is measurement-only: do not consume operator URL choices or touch storage.
  if (isCrawler(navigator.userAgent)) return true;
  const optedOut = isInternalAnalyticsOptedOut();
  return optedOut || navigator.webdriver === true
    || window.location.hostname !== "www.roamstead-co.com"
    || window.location.pathname === "/internal" || window.location.pathname.startsWith("/internal/");
}

export const suppressInternalAnalytics = shouldSuppressPublicAnalytics;
