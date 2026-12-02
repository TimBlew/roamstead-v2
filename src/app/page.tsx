import { canonical } from "@/lib/site";
import { jsonLdString, lodgingBusinessJsonLd } from "@/lib/structured-data";
import { HeroSection } from "@/components/sections/HeroSection";
import { ValueStatement } from "@/components/sections/ValueStatement";
import { ValueCards } from "@/components/sections/ValueCards";
import { FeaturedHomes } from "@/components/sections/FeaturedHomes";
import { SenatorBand } from '@/components/sections/SenatorBand';
import { SeasonalDates } from "@/components/sections/SeasonalDates";
import { CommunityCTA } from "@/components/sections/CommunityCTA";

// SEASONAL_REVALIDATE_SECONDS; Next requires a literal route segment value.
export const revalidate = 3600;

export const metadata = {
  title: "Roamstead Collective | Wasatch Back stays in Midway & Park City",
  description: "Homes across Utah's Wasatch Back, from Heber Valley to Park City. Ski, ride, float, then settle in. Book direct with Roamstead Collective.",
  openGraph: { url: canonical("/"), title: "Roamstead Collective | Wasatch Back stays in Midway & Park City", description: "Homes across Utah's Wasatch Back, from Heber Valley to Park City. Ski, ride, float, then settle in. Book direct with Roamstead Collective." },
  twitter: { title: "Roamstead Collective | Wasatch Back stays in Midway & Park City", description: "Homes across Utah's Wasatch Back, from Heber Valley to Park City. Ski, ride, float, then settle in. Book direct with Roamstead Collective." },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(lodgingBusinessJsonLd()) }} />
      <HeroSection />
      <ValueStatement />
      <ValueCards />
      <FeaturedHomes />
      <SenatorBand campaign='senator-band' />
      <SeasonalDates />
      <CommunityCTA />
    </>
  );
}
