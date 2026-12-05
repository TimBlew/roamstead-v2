"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { SEASON_EVENT, SEASON_STORAGE_KEY, resolveSeason, seasonalPolicy, type SeasonalMode, seasonalImageSource, type SeasonalImageSlot } from "@/lib/seasonal-theme";

function subscribe(onChange: () => void) {
  const restore = (event: Event) => {
    if (/^\/(admin|internal)(\/|$)/.test(location.pathname)) return;
    if (event instanceof StorageEvent && event.key !== SEASON_STORAGE_KEY) return;
    try {
      document.documentElement.dataset.season = resolveSeason(localStorage.getItem(SEASON_STORAGE_KEY), new Date(), seasonalPolicy);
    } catch { /* Retain this document's in-memory selection when storage is denied. */ }
    onChange();
  };
  window.addEventListener(SEASON_EVENT, onChange);
  window.addEventListener("pageshow", restore);
  window.addEventListener("storage", restore);
  return () => {
    window.removeEventListener(SEASON_EVENT, onChange);
    window.removeEventListener("pageshow", restore);
    window.removeEventListener("storage", restore);
  };
}
function snapshot() { return document.documentElement.dataset.season ?? "summer"; }
export function useSeason() { return useSyncExternalStore(subscribe, snapshot, () => null); }

let switchRequest = 0;
async function selectSeason(mode: SeasonalMode) {
  if (/^\/(admin|internal)(\/|$)/.test(location.pathname)) return;
  const request = ++switchRequest;
  // The homepage owns its decoded image layers and responds immediately.
  // Other pages retain their existing decode-before-view-transition behavior.
  if (location.pathname !== "/" && snapshot() !== mode) {
    const sources: string[] = [];
    document.querySelectorAll<HTMLElement>('[data-season-slot][data-ready="true"]').forEach(element => {
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < innerHeight) sources.push(seasonalImageSource(element.dataset.seasonSlot as SeasonalImageSlot, mode, innerWidth));
    });
    await Promise.race([Promise.all(sources.map(source => {
      const image = new Image();
      image.src = source;
      return image.decode().catch(() => {});
    })), new Promise(resolve => setTimeout(resolve, 1200))]);
  }
  if (request !== switchRequest) return;
  const apply = () => {
    if (request !== switchRequest) return;
    document.documentElement.dataset.season = mode;
    try { localStorage.setItem(SEASON_STORAGE_KEY, mode); } catch { /* Current document remains usable. */ }
    // A functional preference only: no pageview, booking event, URL rewrite or visitor identifier.
    window.dispatchEvent(new Event(SEASON_EVENT));
  };
  const doc = document as Document & { startViewTransition?: (update: () => void) => { updateCallbackDone: Promise<void> } };
  if (location.pathname !== "/" && doc.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) await doc.startViewTransition(apply).updateCallbackDone;
  else apply();
}

function Snowflake() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4" /></svg>;
}
function Sun() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></svg>;
}

export function SeasonSelector() {
  const season = useSeason();
  // Let the control respond immediately while property imagery finishes decoding.
  const [interactionSeason, setInteractionSeason] = useState<SeasonalMode | null>(null);
  const selectedSeason = interactionSeason ?? season;
  const pending = useRef<{ mode: SeasonalMode } | null>(null);
  const choose = (mode: SeasonalMode) => {
    const request = { mode };
    pending.current = request;
    setInteractionSeason(mode);
    void selectSeason(mode).finally(() => {
      if (pending.current === request) {
        pending.current = null;
        setInteractionSeason(null);
      }
    });
  };
  return (
    <div className="season-selector" data-toggle-season={selectedSeason ?? undefined}>
      <button
        className="season-selector__switch"
        type="button"
        role="switch"
        aria-label="Summer — including spring and fall"
        aria-describedby="season-selector-help"
        aria-checked={selectedSeason === "summer"}
        onClick={() => choose((pending.current?.mode ?? snapshot()) === "winter" ? "summer" : "winter")}
        onKeyDown={event => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            choose(event.key === "ArrowLeft" ? "winter" : "summer");
          }
        }}
      >
        <span aria-hidden="true" className="season-selector__icon season-selector__icon--winter"><Snowflake /></span>
        <span aria-hidden="true" className="season-selector__icon season-selector__icon--summer"><Sun /></span>
        <span aria-hidden="true" className="season-selector__thumb">
          <span className="season-selector__thumb-winter"><Snowflake /></span>
          <span className="season-selector__thumb-summer"><Sun /></span>
        </span>
      </button>
      <span id="season-selector-help" className="sr-only">Off selects Winter, shown by the snowflake on the left. On selects Summer, including spring and fall, shown by the sun on the right.</span>
      <span className="sr-only" aria-live="polite">{season ? season === "winter" ? "Winter experience selected" : "Spring, summer and fall experience selected" : ""}</span>
    </div>
  );
}
