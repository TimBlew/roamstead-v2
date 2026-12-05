"use client";
import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { resolveSeason, seasonalPolicy, SEASON_EVENT, SEASON_STORAGE_KEY } from "@/lib/seasonal-theme";

/** The root layout persists during Next navigation: isolate private screens on every route. */
export function SeasonalRouteBoundary() {
  const pathname = usePathname();
  const remembered = useRef<string | undefined>(undefined);
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (/^\/(admin|internal)(\/|$)/.test(pathname)) {
      remembered.current = root.dataset.season ?? remembered.current;
      delete root.dataset.season;
    } else {
      let preference: unknown = remembered.current ?? root.dataset.season;
      try { preference = localStorage.getItem(SEASON_STORAGE_KEY) ?? preference; } catch { /* Keep memory when storage is denied. */ }
      root.dataset.season = resolveSeason(preference, new Date(), seasonalPolicy);
    }
    window.dispatchEvent(new Event(SEASON_EVENT));
  }, [pathname]);
  return null;
}
