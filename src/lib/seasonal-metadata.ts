import { SEASONAL_PAGES_INDEXABLE } from "@/lib/feature-flags";
import type { Metadata } from "next";
import type { SeasonalPageData } from "@/data/seasonal-pages";
import { canonical } from "@/lib/site";

export function seasonalMetadata(page: SeasonalPageData): Metadata {
  const { title, metaDescription: description } = page;
  const images = [canonical(page.image)];
  return {
    title, description,
    ...(!SEASONAL_PAGES_INDEXABLE ? { robots: { index: false, follow: false, googleBot: { index: false, follow: false } } } : {}),
    alternates: { canonical: canonical(page.path) },
    openGraph: { title, description, url: canonical(page.path), images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
