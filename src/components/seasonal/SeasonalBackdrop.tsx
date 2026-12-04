"use client";
import { useSeason } from "./SeasonSelector";
import { seasonalThemes } from "@/lib/seasonal-theme";

export function SeasonalBackdrop() {
  const mode = useSeason();
  return <div className="seasonal-backdrop" role="img" aria-label={mode === null ? "Mountain landscapes across the seasons" : seasonalThemes[mode === "winter" ? "winter" : "summer"].alt} />;
}
