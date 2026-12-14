import { SEASONAL_CONTENT_ENABLED, SEASONAL_PAGES_INDEXABLE } from "@/lib/feature-flags";
import { seasonalItems, type SeasonalItem } from "@/data/seasonal-items";
import { getProperty } from "@/data/properties";

export const SEASONAL_REVALIDATE_SECONDS = 3600;

export function seasonalHomeName(slug: string): string {
  return getProperty(slug)?.hero.title.replace(/,\s*[^,]+$/, "") ?? slug;
}

const denverFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Denver",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function denverDateKey(now: Date): string {
  const parts = denverFormatter.formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function isSeasonalItemVisible(item: SeasonalItem, now: Date): boolean {
  return denverDateKey(now) <= item.showUntil;
}

export function getVisibleSeasonalItems(now: Date, items: readonly SeasonalItem[] = seasonalItems): SeasonalItem[] {
  if (!SEASONAL_PAGES_INDEXABLE) return [];
  return getUnexpiredSeasonalItems(now, items);
}

function getUnexpiredSeasonalItems(now: Date, items: readonly SeasonalItem[] = seasonalItems): SeasonalItem[] {
  return items.filter(item => isSeasonalItemVisible(item, now))
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.id.localeCompare(b.id));
}

export function getSeasonalModule(now: Date, items: readonly SeasonalItem[] = seasonalItems): {
  featured: SeasonalItem | null;
  featuredIsUpcoming: boolean;
  others: SeasonalItem[];
} {
  const visible = SEASONAL_CONTENT_ENABLED ? getUnexpiredSeasonalItems(now, items) : [];
  const today = denverDateKey(now);
  const upcoming = visible.find(item => item.startDate > today);
  const featured = upcoming ?? visible[0] ?? null;
  return {
    featured,
    featuredIsUpcoming: upcoming !== undefined,
    others: visible.filter(item => item !== featured).slice(0, 3),
  };
}

export function getRelatedSeasonalItems({ now, town, slug, excludePath, limit = 3 }: {
  now: Date;
  town?: SeasonalItem["town"];
  slug?: string;
  excludePath?: string;
  limit?: number;
}): SeasonalItem[] {
  const rank = (item: SeasonalItem) => slug && item.homes.includes(slug) ? 0 : item.town === town ? 1 : 2;
  // Only the four seasonal pages may cross-link while public discovery is disabled.
  const onSeasonalPage = seasonalItems.some(item => item.path === excludePath);
  return (onSeasonalPage ? getUnexpiredSeasonalItems(now) : getVisibleSeasonalItems(now))
    .filter(item => item.path !== excludePath)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, Math.max(0, limit));
}
