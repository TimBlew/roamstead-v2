"use client";
import { useSeason } from "./SeasonSelector";
import { seasonalThemes, clientPhotoPreview } from "@/lib/seasonal-theme";

export function SeasonalBackdrop() {
  const mode = useSeason();
  return <div className="seasonal-backdrop" role="img" aria-label={mode === null ? "Mountain landscapes across the seasons" : clientPhotoPreview ? seasonalThemes[mode === "winter" ? "winter" : "summer"].alt : mode === "winter" ? "A winter river below snow-covered mountains" : "Snow-covered mountain peaks above golden autumn trees"} />;
}
