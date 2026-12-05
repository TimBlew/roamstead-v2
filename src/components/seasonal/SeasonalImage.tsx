"use client";
import { GatherRoundImage } from "./GatherRoundImage";
import { useEffect, useRef, useState } from "react";
import { useSeason } from "./SeasonSelector";
import { seasonalImages, type SeasonalImageSlot } from "@/lib/seasonal-theme";

/** A single CSS-selected source prevents fetching both seasons before hydration. */
export function SeasonalImage(props: { slot: SeasonalImageSlot; priority?: boolean }) {
  return props.slot === "gather" ? <GatherRoundImage /> : <StaticSeasonalImage {...props} />;
}

function StaticSeasonalImage({ slot, priority = false }: { slot: SeasonalImageSlot; priority?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(priority);
  const mode = useSeason();
  useEffect(() => {
    if (ready || !ref.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setReady(true); observer.disconnect(); }
    }, { rootMargin: "150px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ready]);
  return <div ref={ref} className={`seasonal-image seasonal-image--${slot}`} data-season-slot={slot} data-ready={ready} role="img" aria-label={mode ? seasonalImages[slot][mode === "winter" ? "winter" : "summer"].alt : "Roamstead hospitality and landscapes across the seasons"} />;
}
