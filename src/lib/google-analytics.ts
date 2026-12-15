import { shouldSuppressPublicAnalytics } from "@/lib/analytics-traffic";
import { isAdminPath } from "@/lib/booking-analytics";

const configuredId = process.env.NEXT_PUBLIC_GA_ID;
export const GA_MEASUREMENT_ID = configuredId && /^G-[A-Z0-9]{6,}$/.test(configuredId)
  ? configuredId
  : "G-NRNBRDJ3D9";

// when #21 lands, replace with isAnalyticsBlocked() from booking-analytics
export function hasBrowserPrivacySignal(): boolean {
  try {
    if (typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true) return true;
  } catch { /* Check the other signals independently. */ }
  try {
    if (typeof navigator !== "undefined" && navigator.doNotTrack === "1") return true;
  } catch { /* Check the window signal independently. */ }
  try {
    return typeof window !== "undefined" && (window as Window & { doNotTrack?: string }).doNotTrack === "1";
  } catch { return false; }
}

export function isGoogleAnalyticsBlocked(): boolean {
  return typeof window === "undefined" || hasBrowserPrivacySignal() || shouldSuppressPublicAnalytics()
    || isAdminPath(window.location.pathname) || window.location.hostname !== "www.roamstead-co.com";
}

type GaParams = Record<string, string | number>;

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params: GaParams) => void;
  }
}

export function trackGaEvent(name: string, params: GaParams): void {
  try {
    if (isGoogleAnalyticsBlocked() || typeof window.gtag !== "function") return;
    window.gtag("event", name, { ...params, transport_type: "beacon" });
  } catch { /* A blocked or unavailable tag must never interrupt checkout. */ }
}
