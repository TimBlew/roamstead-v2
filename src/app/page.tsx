import { canonical } from "@/lib/site";
import { jsonLdString, lodgingBusinessJsonLd } from "@/lib/structured-data";
import { HeroSection } from "@/components/sections/HeroSection";
import { ValueStatement } from "@/components/sections/ValueStatement";
import { ValueCards } from "@/components/sections/ValueCards";
import { FeaturedHomes } from "@/components/sections/FeaturedHomes";
import { SenatorBand } from '@/components/sections/SenatorBand';
import { CommunityCTA } from "@/components/sections/CommunityCTA";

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
      <div className="mx-auto max-w-[1180px] space-y-3 px-5 py-8 font-body text-[16px] leading-relaxed md:px-8">
        <p><a href="/midway/december" className="text-[#4A6E57] underline underline-offset-4">Plan a December stay in Midway</a></p>
        <p><a href="/park-city/christmas-new-year" className="text-[#4A6E57] underline underline-offset-4">Plan Christmas and New Year's at Park City Mountain</a></p>
        <p><a href="/park-city/snow-league" className="text-[#4A6E57] underline underline-offset-4">Plan a stay for The Snow League at Park City Mountain</a></p>
        <p><a href="/midway/january" className="text-[#4A6E57] underline underline-offset-4">Plan a January stay in Midway</a></p>
      </div>
      <SenatorBand campaign='senator-band' />
      <CommunityCTA />
    </>
  );
}
