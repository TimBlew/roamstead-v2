"use client";
import { useLayoutEffect, useRef } from "react";
import { SEASON_EVENT, seasonalHeroSource, seasonalThemes, type SeasonalMode } from "@/lib/seasonal-theme";

/** Two persistent image layers; foreground content never joins a page snapshot. */
export function SeasonalBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  const summer = useRef<HTMLDivElement>(null);
  const winter = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = root.current!, warm = summer.current!, cold = winter.current!;
    // Freeze the pre-paint CSS selection before a preference change can replace it.
    warm.style.backgroundImage = getComputedStyle(warm).backgroundImage;
    cold.style.backgroundImage = getComputedStyle(cold).backgroundImage;
    cold.style.opacity = getComputedStyle(cold).opacity;
    let request = 0;
    const decoded = new Map<string, Promise<void>>();
    const update = async () => {
      const id = ++request;
      const mode: SeasonalMode = document.documentElement.dataset.season === "winter" ? "winter" : "summer";
      const source = seasonalHeroSource(mode, innerWidth);
      host.dataset.loading = "true";
      try {
        if (!decoded.has(source)) {
          const image = new Image();
          image.src = source;
          decoded.set(source, image.decode().catch(error => { decoded.delete(source); throw error; }));
        }
        await decoded.get(source);
        if (id !== request) return;
        const layer = mode === "winter" ? cold : warm;
        layer.style.backgroundImage = `url("${source}")`;
        // The lower warm layer stays opaque throughout, including interrupted fades.
        cold.style.opacity = mode === "winter" ? "1" : "0";
        host.setAttribute("aria-label", seasonalThemes[mode].alt);
        host.dataset.scene = mode;
        host.dataset.loading = "false";
      } catch {
        // A failed alternate download must never clear the current landscape.
        if (id === request) host.dataset.loading = "error";
      }
    };
    void update();
    window.addEventListener(SEASON_EVENT, update);
    window.addEventListener("resize", update);
    window.addEventListener("pageshow", update);
    window.addEventListener("storage", update);
    return () => {
      ++request;
      window.removeEventListener(SEASON_EVENT, update);
      window.removeEventListener("resize", update);
      window.removeEventListener("pageshow", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return <div ref={root} className="seasonal-backdrop" role="img" aria-label="Mountain landscapes across the seasons">
    <div ref={summer} className="seasonal-backdrop__summer" />
    <div ref={winter} className="seasonal-backdrop__winter" />
  </div>;
}
