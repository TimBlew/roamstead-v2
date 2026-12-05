import { seasonalAssetSource } from "@/lib/seasonal-assets";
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
  winter: { mode: "winter", logo: "/roamstead-logo-light.svg", hero: "winter-paired", alt: "An editorial winter interpretation of the mountain scene, with snowy woods and softly lit peaks" },
  spring: { mode: "summer", logo: "/roamstead-logo.svg", hero: "summer", alt: "Golden autumn trees beneath mountain peaks at sunset" },
  summer: { mode: "summer", logo: "/roamstead-logo.svg", hero: "summer", alt: "Golden autumn trees beneath mountain peaks at sunset" },
  fall: { mode: "summer", logo: "/roamstead-logo.svg", hero: "summer", alt: "Golden autumn trees beneath mountain peaks at sunset" },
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

/** Approved immutable CDN URLs require no build-time download or runtime credentials. */
export function seasonalHeroSource(mode: SeasonalMode, width: number): string {
  return seasonalAssetSource(`${seasonalThemes[mode].hero}-${width < 640 ? "mobile" : width > 1600 ? "2400" : "1600"}.webp`);
}

/** CSS selects only one image at first paint, including when JS preference storage is blocked. */
export const seasonalHeroStyles = (["summer", "winter"] as const).map(mode => {
  const root = mode === "summer" ? ":root" : 'html[data-season="winter"]';
  const variables = (width: number) => `--season-hero:url('${seasonalHeroSource(mode, width)}');--hero-summer:${mode === "summer" ? "var(--season-hero)" : "none"};--hero-winter:${mode === "winter" ? "var(--season-hero)" : "none"};--hero-winter-opacity:${mode === "winter" ? 1 : 0}`;
  return `${root}{${variables(1440)}}@media(max-width:639px){${root}{${variables(390)}}}@media(min-width:1601px){${root}{${variables(1920)}}}`;
}).join("");

export type SeasonalImageSlot = "gather" | "activity" | "nature" | "collection";
export const seasonalImages: Record<SeasonalImageSlot, Record<SeasonalMode, { source: string; alt: string }>> = {
  gather: {
    winter: { source: "/images/editorial/gather-winter-fireside-v1.webp", alt: "Illustrative fireside gathering scene with two seats, warm textiles and a shared table; generated editorial artwork, not a Roamstead property interior" },
    summer: { source: "/images/lowell/dining.jpg", alt: "Sunlit communal dining table at The Lowell" },
  },
  activity: {
    winter: { source: "activity-winter", alt: "Skiers together on a snowy mountain" },
    summer: { source: "activity-summer", alt: "Mountain biking across golden hills" },
  },
  nature: {
    winter: { source: "nature-winter", alt: "A snow-covered mountain landscape" },
    summer: { source: "nature-summer", alt: "A mountain landscape in the warmer seasons" },
  },
  collection: {
    winter: { source: "winter", alt: "Winter river and mountains in evening light" },
    summer: { source: "summer", alt: "Golden autumn trees beneath mountain peaks at sunset" },
  },
};
export function seasonalImageSource(slot: SeasonalImageSlot, mode: SeasonalMode, width: number): string {
  const photo = seasonalImages[slot][mode];
  if (slot === "gather") return photo.source;
  return seasonalAssetSource(`${photo.source}-${width < 640 ? "mobile" : "1600"}.webp`);
}
export const seasonalImageStyles = Object.entries(seasonalImages).filter(([slot]) => slot === "collection").map(([slot, modes]) =>
  (["summer", "winter"] as const).map(mode => {
    const root = mode === "summer" ? ":root" : 'html[data-season="winter"]';
    const photo = modes[mode];
    const src = (size: string) => seasonalAssetSource(`${photo.source}-${size}.webp`);
    return `${root}{--season-${slot}:url('${src("1600")}')}@media(max-width:639px){${root}{--season-${slot}:url('${src("mobile")}')}}`;
  }).join("")
).join("");
