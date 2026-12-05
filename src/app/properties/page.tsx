import { SeasonalImage } from "@/components/seasonal/SeasonalImage";
import { SeasonalMiniCards } from "@/components/seasonal/SeasonalMiniCards";
import { getVisibleSeasonalItems } from "@/lib/seasonal-items";
import copy from "@/data/admin-copy.json";
import { canonical, socialImage } from "@/lib/site";
import Image from "next/image";
import { SenatorBand } from "@/components/sections/SenatorBand";
import { CommunityCTA } from "@/components/sections/CommunityCTA";
import { placePathForLabel } from "@/data/places";
import { properties } from "@/data/properties";

export const revalidate = 3600;

const order = ["hygge-house", "granary", "lowell", "powder-room"];

export const metadata = {
  alternates: { canonical: "/properties" },
  title: "Midway and Park City, Utah Vacation Rentals | Roamstead",
  description: "Homes in Midway and Park City across Utah's Wasatch Back. Ski, ride, then settle in. Book direct with Roamstead Collective.",
  openGraph: { url: canonical("/properties"), images: [socialImage], title: "Midway and Park City, Utah Vacation Rentals | Roamstead", description: "Homes in Midway and Park City across Utah's Wasatch Back. Ski, ride, then settle in. Book direct with Roamstead Collective." },
  twitter: { card: "summary_large_image", images: [socialImage], title: "Midway and Park City, Utah Vacation Rentals | Roamstead", description: "Homes in Midway and Park City across Utah's Wasatch Back. Ski, ride, then settle in. Book direct with Roamstead Collective." },
};

export default function PropertiesPage() {
  const seasonalItems = getVisibleSeasonalItems(new Date()).slice(0, 4);
  const collection = order
    .map((slug) => properties.find((property) => property.slug === slug))
    .filter(Boolean);

  return (
    <>
      <section className="relative overflow-hidden bg-bg-surface">
        <div className="mx-auto grid w-full items-stretch lg:min-h-[510px] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.94fr)]">
          <div className="relative z-10 flex flex-col justify-center px-5 pb-[28px] pt-[36px] md:px-10 md:py-[56px] lg:pl-[clamp(88px,9vw,180px)] lg:pr-[32px] lg:py-[64px]">
            <div className="max-w-[680px]">
              <p className="font-body text-[13px] font-semibold uppercase leading-5 tracking-[0.12em] text-brand-default md:text-[16px] lg:tracking-[0.14em]">
                {copy.properties.hero.eyebrow}
              </p>
              <h1
                className="mt-[14px] max-w-[620px] text-balance font-heading text-[40px] font-medium leading-[1.09] tracking-[-0.041em] text-brand-text md:mt-[19px] md:text-[clamp(44px,5.5vw,55px)] md:leading-[1.1] lg:max-w-[600px] lg:text-[clamp(46px,3.3vw,62px)] lg:leading-[1.065] lg:tracking-[-0.044em]"
                style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}
              >
                {copy.properties.hero.headline}
              </h1>
              <div className="mt-[22px] max-w-[590px] border-l border-[rgb(var(--tone-action))]/30 pl-[16px] md:mt-[26px] md:pl-[21px] lg:mt-[25px] lg:max-w-[525px]">
                <p className="font-body text-[15px] font-medium leading-[1.6] tracking-[-0.19px] text-[rgb(var(--tone-body-warm))] md:text-[17px] md:font-normal md:leading-[1.58] md:tracking-[-0.16px] lg:text-[18px] lg:leading-[1.55]">
                  {copy.properties.hero.body} <span className="inline-block align-baseline font-heading text-[20px] font-medium leading-[1.15] tracking-[-0.035em] text-[rgb(var(--tone-emphasis))] [text-shadow:0_1px_0_rgba(255,252,251,0.68),0_3px_12px_rgba(31,49,37,0.08)] md:text-[22px]" style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}>{copy.properties.hero.accent}</span>
                </p>
              </div>
            </div>
          </div>
          <div className="relative min-h-[220px] w-full overflow-hidden md:min-h-[320px] lg:min-h-full">
            <SeasonalImage slot="collection" priority />
            <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-bg-surface via-bg-surface/20 to-transparent lg:block" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-bg-surface via-bg-surface/35 to-transparent md:h-14 lg:hidden" />
          </div>
        </div>
      </section>

      <section className="bg-bg-canvas px-2 py-7 md:px-8 md:py-9 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-4 px-1 md:mb-5 md:px-0">
            <h2
              className="font-heading text-[31px] font-medium leading-[34px] tracking-[-1.24px] text-brand-text md:text-[48px] md:leading-[54px] md:tracking-[-1.92px]"
              style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}
            >
              {copy.properties.listHeading}
            </h2>
            <p className="mt-2 max-w-[42ch] font-body text-[14.5px] font-normal leading-[21px] tracking-[-0.29px] text-text-secondary md:mt-2 md:max-w-[820px] md:text-[18px] md:leading-[1.45] md:tracking-[-0.36px]">
              {copy.properties.intro}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-x-7 md:gap-y-10 xl:grid-cols-2 xl:gap-x-8">
            {collection.map((property) => {
              if (!property) return null;

              const href = "/properties/" + property.slug + "#availability";
              const detailHref = "/properties/" + property.slug;
              const placePath = placePathForLabel(property.hero.locationLabel);
              const facts = property.slug === "powder-room" ? ["Sleeps 4", "Studio", "1 Bath"] : property.stats.slice(0, 3).map((stat) => stat.label.toLowerCase() === "sleeps" ? "Sleeps " + stat.value : stat.value + " " + stat.label);
              const hooks: Record<string, string> = {
                "hygge-house": copy.hooks["hygge-house"],
                granary: copy.hooks.granary,
                lowell: copy.hooks.lowell,
                "powder-room": copy.hooks["powder-room"],
              };

              return (
                <article
                  key={property.slug}
                  className="group flex w-full flex-col gap-0 overflow-hidden rounded-[16px] border border-border-subtle bg-bg-subtle md:flex md:flex-col md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:p-0"
                >
                  <a href={detailHref} className="block min-w-0">
                    <div className="relative aspect-[1.8] w-full overflow-hidden bg-bg-surface md:aspect-[1.58] md:h-auto md:rounded-[10px]">
                      <Image
                        src={property.slug === "powder-room" ? "/images/powder-room/bedroom.jpg" : property.slug === "hygge-house" ? "https://d2ol7oe51mr4n9.cloudfront.net/user_3JhtTKjJmo2R3mPhsBJElt2FRYV/8d444f85-ede6-407c-ae17-93e38999bdff.jpg" : property.hero.image.src}
                        alt={property.slug === "powder-room" ? "Powder Room studio bedroom and seating" : property.slug === "hygge-house" ? "Front exterior of Hygge House in Midway, Utah" : property.hero.image.alt}
                        fill
                        sizes="(min-width: 1024px) 640px, (min-width: 768px) 100vw, 44vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                      />
                    </div>
                  </a>

                  <div className="flex min-w-0 flex-col px-4 pb-4 pt-3.5 md:justify-start md:px-0 md:pb-0 md:pt-3">
                    <p className="font-body text-[12px] font-medium leading-4 tracking-[-0.24px] text-text-secondary md:text-[14px] md:leading-[20px] md:tracking-[-0.1px]">
                      {placePath ? (
                        <a href={placePath} className="inline-flex min-h-[24px] items-center underline-offset-2 hover:text-brand-default hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))]">
                          {placePath === "/midway" ? "Midway, Utah vacation rentals" : property.hero.locationLabel.replace(", Utah", "")}
                        </a>
                      ) : (
                        property.hero.locationLabel.replace(", Utah", "")
                      )}
                    </p>

                    <div className="mt-0.5 md:mt-1.5 md:block">
                      <h3
                        className="font-heading text-[28px] font-medium leading-[1.13] tracking-[-1.08px] text-brand-text md:text-[clamp(31px,2.35vw,43px)] md:leading-[1.12] md:tracking-[-0.04em]"
                        style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}
                      >
                        <a href={detailHref} className="transition-colors hover:text-brand-default">
                          {property.hero.title}
                        </a>
                      </h3>

                    </div>

                    <p className="mt-2 font-body text-[14px] leading-[21px] text-text-secondary md:text-[16px] md:leading-6">{hooks[property.slug]}</p>
                    <p className="mt-2 font-body text-[13px] font-normal leading-[20px] tracking-[-0.2px] text-text-secondary md:mt-3 md:text-[15px] md:leading-[23px]">
                      {facts.join(" · ")}
                    </p>

                    <a href={href} className="mt-4 inline-flex h-[46px] w-full items-center justify-center rounded-[8px] border border-[rgb(var(--tone-card-border))] bg-bg-canvas px-[24px] font-body text-[14px] font-semibold text-[rgb(var(--tone-card-action-ink))] shadow-[0_2px_7px_rgba(41,29,22,0.045)] transition-[border-color,background-color,box-shadow] duration-200 hover:border-[rgb(var(--tone-interactive-border))] hover:bg-bg-surface hover:shadow-[0_4px_12px_rgba(41,29,22,0.07)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] md:h-[48px] md:w-fit md:min-w-[158px]">
                      Check dates
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {seasonalItems.length > 0 && (
        <section className="bg-bg-surface px-2 py-16 md:px-8 md:py-20 lg:px-10">
          <div className="mx-auto max-w-[1440px]">
            <SeasonalMiniCards items={seasonalItems} headingLevel="h2" columns={seasonalItems.length === 4 ? 2 : 3} placement="properties" />
          </div>
        </section>
      )}

      <SenatorBand campaign="properties-page" />
      <CommunityCTA />
    </>
  );
}
