/** Two public modes; official base palettes and semantic winter roles live in seasonal-brand.ts. */
export type Season = "winter" | "spring" | "summer" | "fall";
export type SeasonalMode = "winter" | "summer";
export const SEASON_STORAGE_KEY = "rs_season_v1";
export const SEASON_EVENT = "roamstead:season";
export const seasonalPolicy = {
  timeZone: "America/Denver",
  // Proposed hospitality window: November 15 through April 14; requires creative/business review.
  winterStart: "11-15",
  winterEnd: "04-15",
};
export const seasonalThemes: Record<Season, { mode: SeasonalMode; logo: string; hero: string; alt: string }> = {
  winter: { mode: "winter", logo: "/roamstead-logo-light.svg", hero: "/images/seasons/winter", alt: "A winter river, pale reeds and mountains in evening light" },
  spring: { mode: "summer", logo: "/roamstead-logo.svg", hero: "/images/seasons/summer", alt: "Golden autumn trees beneath mountain peaks at sunset" },
  summer: { mode: "summer", logo: "/roamstead-logo.svg", hero: "/images/seasons/summer", alt: "Golden autumn trees beneath mountain peaks at sunset" },
  fall: { mode: "summer", logo: "/roamstead-logo.svg", hero: "/images/seasons/summer", alt: "Golden autumn trees beneath mountain peaks at sunset" },
};

/** Self-contained so the same tested resolver can run before first paint. */
export function resolveSeason(value: unknown, now: Date, policy: typeof seasonalPolicy): SeasonalMode {
  if (value === "winter" || value === "summer") return value;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: policy.timeZone, month: "2-digit", day: "2-digit" }).formatToParts(now);
  const date = `${parts.find(p => p.type === "month")!.value}-${parts.find(p => p.type === "day")!.value}`;
  const winter = policy.winterStart > policy.winterEnd
    ? date >= policy.winterStart || date < policy.winterEnd
    : date >= policy.winterStart && date < policy.winterEnd;
  return winter ? "winter" : "summer";
}

export const seasonalBootScript = `(()=>{if(/^\\/(admin|internal)(\\/|$)/.test(location.pathname))return;let v;try{v=localStorage.getItem(${JSON.stringify(SEASON_STORAGE_KEY)})}catch{}document.documentElement.dataset.season=(${resolveSeason.toString()})(v,new Date(),${JSON.stringify(seasonalPolicy)});})();`;

/** Private client derivatives are uploaded only to an authenticated CLI preview.
 * Public Git builds retain existing website imagery until photo release approval. */
export const clientPhotoPreview = process.env.NEXT_PUBLIC_ROAMSTEAD_SEASONAL_PHOTOS === "client-preview";
export function seasonalHeroSource(mode: SeasonalMode, width: number): string {
  if (!clientPhotoPreview) return mode === "winter" ? "/images/local-nature.jpg" : "/images/hero-mountain-optimized.jpg";
  return `${seasonalThemes[mode].hero}-${width < 640 ? "mobile" : width > 1600 ? "2400" : "1600"}.webp`;
}

/** CSS selects only one image at first paint, including when JS preference storage is blocked. */
export const seasonalHeroStyles = (["summer", "winter"] as const).map(mode => {
  const root = mode === "summer" ? ":root" : 'html[data-season="winter"]';
  return `${root}{--season-hero:url('${seasonalHeroSource(mode, 1440)}')}@media(max-width:639px){${root}{--season-hero:url('${seasonalHeroSource(mode, 390)}')}}@media(min-width:1601px){${root}{--season-hero:url('${seasonalHeroSource(mode, 1920)}')}}`;
}).join("");

export type SeasonalImageSlot = "gather" | "activity" | "nature" | "collection";
export const seasonalImages: Record<SeasonalImageSlot, Record<SeasonalMode, { source: string; fallback: string; alt: string }>> = {
  gather: {
    winter: { source: "gather-winter", fallback: "/images/granary/fireplace.jpg", alt: "Seating around the fireplace at Granary" },
    summer: { source: "gather-summer", fallback: "/images/hygge-house/backyard-sauna.jpg", alt: "Green backyard and sauna at Hygge House" },
  },
  activity: {
    winter: { source: "activity-winter", fallback: "/images/community-first.jpg", alt: "Skiers together on a snowy mountain" },
    summer: { source: "activity-summer", fallback: "/images/four-season.jpg", alt: "Mountain biking across golden hills" },
  },
  nature: {
    winter: { source: "nature-winter", fallback: "/images/local-nature.jpg", alt: "A snow-covered mountain landscape" },
    summer: { source: "nature-summer", fallback: "/images/hero-mountain-optimized.jpg", alt: "A mountain landscape in the warmer seasons" },
  },
  collection: {
    winter: { source: "winter", fallback: "/images/local-nature.jpg", alt: "Winter river and mountains in evening light" },
    summer: { source: "summer", fallback: "/images/hero-mountain-optimized.jpg", alt: "Golden autumn trees beneath mountain peaks at sunset" },
  },
};
export function seasonalImageSource(slot: SeasonalImageSlot, mode: SeasonalMode, width: number): string {
  const photo = seasonalImages[slot][mode];
  return clientPhotoPreview ? `/images/seasons/${photo.source}-${width < 640 ? "mobile" : "1600"}.webp` : photo.fallback;
}
export const seasonalImageStyles = Object.entries(seasonalImages).map(([slot, modes]) =>
  (["summer", "winter"] as const).map(mode => {
    const root = mode === "summer" ? ":root" : 'html[data-season="winter"]';
    const photo = modes[mode];
    const src = (size: string) => clientPhotoPreview ? `/images/seasons/${photo.source}-${size}.webp` : photo.fallback;
    return `${root}{--season-${slot}:url('${src("1600")}')}@media(max-width:639px){${root}{--season-${slot}:url('${src("mobile")}')}}`;
  }).join("")
).join("");
