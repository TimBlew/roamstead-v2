import { SEASONAL_CONTENT_ENABLED } from "@/lib/feature-flags";
import { notFound } from "next/navigation";
import { SeasonalPage } from "@/components/seasonal/SeasonalPage";
import { seasonalPages } from "@/data/seasonal-pages";
import { seasonalMetadata } from "@/lib/seasonal-metadata";

const page = seasonalPages.midwayJanuary;
export const metadata = seasonalMetadata(page);

export default function Page() {
  if (!SEASONAL_CONTENT_ENABLED) notFound();
  return <SeasonalPage page={page} />;
}

export const revalidate = 3600;
