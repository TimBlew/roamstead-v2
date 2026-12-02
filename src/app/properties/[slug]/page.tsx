import { canonical, socialImage } from "@/lib/site";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { CommunityCTA } from "@/components/sections/CommunityCTA";
import { PropertyGallery } from "@/components/sections/PropertyGallery";
import { BookingPageView } from "@/components/analytics/BookingPageView";
import { RoamsteadBooking } from "@/components/booking/RoamsteadBooking";
import { GUIDE_HERO_NOTE, isGuidedBookingPath } from "@/lib/booking-path";
import { propertyImageQuality } from "@/lib/property-image-quality";
import { placeLinkLabel, placePathForLabel } from "@/data/places";
import { getProperty, properties } from "@/data/properties";
import { jsonLdString, vacationRentalJsonLd } from "@/lib/structured-data";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const hostawayListingIds: Record<string, number> = {
  "hygge-house": 455635,
  granary: 455631,
  lowell: 455632,
  "powder-room": 455633,
};

const propertyHighlights: Record<string, { primary: string[]; secondary: string[] }> = {
  "hygge-house": {
    primary: ["Sleeps 10", "4 Bedrooms", "3 Baths", "Private sauna"],
    secondary: ["Dedicated office", "Gym + gear garage", "Fenced yard + fire pit", "Pets allowed"],
  },
  granary: {
    primary: ["Sleeps 4", "1 Bedroom", "1 Bath", "Gas fireplace"],
    secondary: ["Mountain views", "Full kitchen", "In-unit laundry", "Walkable Midway location"],
  },
  lowell: {
    primary: ["Sleeps 8", "2 Bedrooms", "2 Baths", "Steps from the snow"],
    secondary: ["Steam shower", "Pool + hot tub", "Ski storage", "Underground parking"],
  },
  "powder-room": {
    primary: ["Sleeps 4", "Studio", "1 Bath", "At the resort base"],
    secondary: ["Pool + hot tub", "Fitness center", "Ski storage", "Kitchenette"],
  },
  senator: {
    primary: ["10 Rooms", "Historic 1902 home", "Cooked-to-order breakfast", "Heber City"],
    secondary: ["Three floors", "Shared gathering spaces", "Garden + porch", "3 blocks from Main Street"],
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return properties.map((property) => ({ slug: property.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const property = getProperty(slug);
  if (!property) return {};

  return {
    alternates: { canonical: `/properties/${slug}` },
    title: property.seo.title,
    description: property.seo.description,
    twitter: { card: "summary_large_image", title: property.seo.title, description: property.seo.description, images: [socialImage] },
    openGraph: {
      url: canonical(`/properties/${slug}`),
      images: [socialImage],
      title: property.seo.title,
      description: property.seo.description,
    },
  };
}

function DetailList({ heading, items }: { heading: string; items: string[] }) {
  return (
    <div className="border-t border-[#D8CCC4] pt-2 md:pt-3">
      <h3
        className="font-heading text-[26px] font-medium leading-[32px] tracking-[-1.04px] text-[#1F3125]"
        style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}
      >
        {heading}
      </h3>

      <ul className="mt-1 grid gap-x-[20px] gap-y-0 sm:grid-cols-2 md:mt-2.5 md:gap-x-[32px] md:gap-y-0">
        {items.map((item) => (
          <li
            key={item}
            className="flex min-h-[44px] items-center border-b border-[#E7DFDB] py-[8px] font-body text-[15px] font-normal leading-[22px] tracking-[-0.3px] text-[#4E433C] md:min-h-[48px] md:py-[8px]"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function PropertyPage({ params }: PageProps) {
  const { slug } = await params;
  const property = getProperty(slug);
  if (!property) notFound();

  const { hero, stories, details, location, bookingUrl } = property;
  const placePath = placePathForLabel(hero.locationLabel);
  const placeLabel = placeLinkLabel(hero.locationLabel);
  const structuredData = vacationRentalJsonLd(property);
  const listingId = hostawayListingIds[slug];
  const guidedBooking = isGuidedBookingPath(slug);
  const highlights = propertyHighlights[slug] ?? { primary: [], secondary: [] };
  const isSenator = slug === "senator";
  const bookingHref = isSenator && bookingUrl ? bookingUrl : "#availability";
  const shortHeroSummaries: Record<string, string> = {
    "hygge-house": "A spacious Midway mountain home with a private sauna, office, and room to gather.",
    granary: "A cozy Midway condo with mountain views, a full kitchen, and an easy walk into town.",
    lowell: "A welcoming Park City condo just steps from the mountain, with resort amenities.",
    "powder-room": "A comfortable studio at the base of Park City Mountain Resort.",
    senator: "A historic Heber City home with individually appointed rooms and breakfast included.",
  };
  const heroImageClass =
    slug === "hygge-house"
      ? "object-cover scale-[1.18] object-[center_24%] md:scale-100 md:object-center"
      : "object-cover object-center";

  return (
    <>
      <BookingPageView slug={slug} listingId={listingId} pageKind="property" />
      {structuredData ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(structuredData) }} />
      ) : null}
      <section className="relative flex min-h-[500px] w-full items-end overflow-hidden md:min-h-[630px] md:items-center">
        <Image
          src={hero.image.src}
          alt={hero.image.alt}
          fill
          priority
          fetchPriority="high"
          quality={propertyImageQuality(slug, 100)}
          sizes="100vw"
          className={heroImageClass}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/34 via-black/8 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/22 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-[16px] pb-[20px] pt-[24px] md:flex md:justify-center md:px-10 md:py-12 lg:px-12">
          <div className="w-full max-w-[620px] rounded-[18px] border border-white/20 bg-[linear-gradient(180deg,rgba(18,35,26,0.91)_0%,rgba(21,37,28,0.83)_46%,rgba(21,37,28,0.73)_100%)] px-[22px] py-[24px] shadow-[0_18px_48px_rgba(0,0,0,0.24)] backdrop-blur-[14px] md:max-w-[580px] md:rounded-[18px] md:px-8 md:py-7 lg:max-w-[600px]">
            <p className="font-body text-[13px] font-semibold leading-5 tracking-[-0.24px] text-[#E6F0E5] drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)] md:text-[17px] md:leading-6 md:tracking-[-0.28px]">
              {hero.locationLabel}
            </p>

            <h1
              className="mt-1 font-heading text-[42px] font-medium leading-[42px] tracking-[-1.68px] text-white md:mt-1 md:text-[56px] md:leading-[1.08] md:tracking-[-2.2px]"
              style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}
            >
              {hero.title}
            </h1>

            <p className="mt-2 max-w-[700px] font-body text-[15.5px] font-medium leading-[22px] tracking-[-0.28px] text-[#FFFCFB] drop-shadow-[0_1px_8px_rgba(0,0,0,0.4)] md:mt-3 md:max-w-[520px] md:text-[17px] md:leading-[1.5] md:tracking-[-0.3px]">
              {shortHeroSummaries[slug] ?? hero.subtitle}
            </p>

            {highlights.primary.length > 0 ? (
              <div className="mt-[20px] border-t border-white/25 pt-[16px] md:mt-[24px] md:pt-[20px]">
                <div className="grid grid-cols-2 gap-x-[14px] gap-y-[12px] md:gap-x-[28px] md:gap-y-[14px]">
                  {highlights.primary.map((item) => (
                    <div key={item} className="flex items-center gap-[10px] font-body text-[13px] font-medium leading-[1.4] tracking-[-0.1px] text-[#FFFCFB] md:text-[14px]">
                      <span aria-hidden="true" className="h-[5px] w-[5px] shrink-0 rounded-full bg-[#C8DCC7]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-[21px] border-t border-white/20 pt-[18px] md:mt-[27px] md:pt-[22px]">
              <a
                href={bookingHref}
                {...(isSenator ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group inline-flex h-[48px] w-full items-center justify-center gap-[8px] rounded-[8px] border border-white/70 bg-[#FFFCFB] px-[22px] font-body text-[14px] font-semibold leading-5 text-[#1F3125] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_12px_rgba(0,0,0,0.12)] transition-[background-color,box-shadow] duration-200 hover:bg-white hover:shadow-[0_6px_17px_rgba(0,0,0,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-[50px] md:text-[15px]"
              >
                Check dates
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[17px] w-[17px] transition-transform group-hover:translate-x-[3px]"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
              </a>
              {guidedBooking ? <p className="mt-[10px] text-center font-body text-[12px] leading-[18px] text-[#E6F0E5]">{GUIDE_HERO_NOTE}</p> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#FFFCFB] px-4 pb-2 pt-6 md:px-6 md:pb-1 md:pt-9">
        <p className="mx-auto max-w-[1060px] font-body text-[16px] font-normal leading-6 tracking-[-0.32px] text-[#6D6057] md:text-[19px] md:leading-[1.65] md:tracking-[-0.4px]">
          {property.intro}
        </p>
      </section>

      <PropertyGallery slug={slug} fallback={stories.map((story) => ({ src: story.image.src, alt: story.image.alt }))} />

      {listingId ? (
        <section id="availability" className="scroll-mt-[120px] bg-[#F4EFEC] px-4 pb-5 pt-5 md:px-6 md:py-11">
          <div className="mx-auto max-w-[620px]">
            <div className="mb-2.5 md:mb-4">
              <p className="font-body text-[13px] font-medium uppercase leading-[18px] tracking-[0.08em] text-[#6D6057]">
                Book direct
              </p>
              <h2
                className="mt-1 font-heading text-[32px] font-medium leading-[36px] tracking-[-1.28px] md:mt-1.5 text-[#1F3125] md:text-[46px] md:leading-[50px] md:tracking-[-1.84px]"
                style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}
              >
                Find your dates
              </h2>
            </div>

            <div className="rounded-[14px] border border-[#E1D7D1] bg-[#FFFCFB] px-3 pb-3 pt-3 shadow-[0_8px_24px_rgba(41,29,22,0.04)] sm:px-6 md:px-7 md:pb-6 md:pt-4">
              <RoamsteadBooking listingId={listingId} propertySlug={slug} guide={guidedBooking} />
            </div>
          </div>
        </section>
      ) : null}

      {stories.length > 0 ? (
        <section className="bg-[#FFFCFB] px-3 pb-3 pt-4 sm:px-4 md:px-6 md:pb-8 md:pt-7">
          <div className="mx-auto max-w-[1280px]">
            <div className="mb-[20px] md:mb-[24px]">
              <p className="font-body text-[13px] font-medium uppercase leading-[18px] tracking-[0.08em] text-[#6D6057]">The stay</p>
              <h2 className="mt-[12px] font-heading text-[32px] font-medium leading-[36px] tracking-[-1.28px] text-[#1F3125] md:text-[46px] md:leading-[50px] md:tracking-[-1.84px]" style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}>Get a feel for the place.</h2>
            </div>

            <div className="space-y-[24px] md:space-y-[40px]">
              {stories.map((story, index) => (
                <article
                  key={story.image.src}
                  className="grid w-full overflow-hidden rounded-[18px] border border-[#E7DFDB] bg-[#FBF8F7] shadow-[0_14px_40px_rgba(41,29,22,0.045)] md:rounded-[24px] md:grid-cols-[0.92fr_1.08fr]"
                >
                  <div
                    className={`flex items-center px-4 py-3.5 sm:px-5 sm:py-5 md:p-[40px] lg:px-[48px] lg:py-[44px] ${index % 2 === 1 ? "md:order-2" : ""}`}
                  >
                    <div className="w-full max-w-none md:max-w-[520px]">
                      <p className="font-body text-[12px] font-medium uppercase leading-5 tracking-[0.08em] text-[#6D6057]">
                        {story.eyebrow}
                      </p>
                      <h3
                        className="mt-[10px] font-heading text-[27px] font-medium leading-[31px] tracking-[-1.2px] text-[#1F3125] md:text-[34px] md:leading-[38px] md:tracking-[-1.36px]"
                        style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}
                      >
                        {story.title}
                      </h3>
                      <div className="mt-[16px] font-body text-[15px] font-normal leading-6 tracking-[-0.34px] text-[#5F534B] md:text-[17px] md:leading-[29px]">
                        {story.paragraphs.map((paragraph) => (
                          <p key={paragraph} className="mb-[12px] last:mb-0 md:mb-[16px]">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`relative min-h-[260px] w-full md:min-h-[400px] ${index % 2 === 1 ? "md:order-1" : ""}`}
                  >
                    <Image
                      src={story.image.src}
                      alt={story.image.alt}
                      fill
                      quality={propertyImageQuality(slug, 95)}
                      sizes="(min-width: 768px) 55vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="bg-[#FFFCFB] px-4 pb-4 pt-5 md:px-6 md:py-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-2 md:mb-6">
            <p className="font-body text-[13px] font-medium uppercase leading-[18px] tracking-[0.08em] text-[#6D6057]">
              Property details
            </p>
            <h2
              className="mt-1.5 font-heading text-[31px] font-medium leading-[35px] tracking-[-1.44px] text-[#1F3125] md:text-[44px] md:leading-[48px] md:tracking-[-1.76px]"
              style={{ fontVariationSettings: '"opsz" 14, "wdth" 100' }}
            >
              What to know before you stay
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-2 md:gap-y-6 lg:grid-cols-2">
            {details.map((list) => (
              <DetailList key={list.heading} heading={list.heading} items={list.items} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#FFFCFB] px-4 pb-6 pt-1 md:px-6 md:py-12">
        <div className="mx-auto grid max-w-[1180px] gap-3 md:gap-7 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <div>
            <p className="font-body text-[13px] font-medium uppercase leading-[18px] tracking-[0.08em] text-[#6D6057]">
              Location
            </p>
            <div className="mt-1.5 space-y-2 font-body text-[16px] font-normal leading-[23px] tracking-[-0.36px] text-[#6D6057] md:mt-4 md:space-y-4 md:text-[18px] md:leading-7">
              {location.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {listingId && placePath ? (
                <p className="pt-1 text-[#4A6E57]">
                  <a href={placePath === "/midway" ? "/midway/december" : "/park-city/christmas-new-year"} className="underline underline-offset-4">
                    {placePath === "/midway" ? "Plan a December stay in Midway" : "Plan Christmas and New Year's at Park City Mountain"}
                  </a>
                </p>
              ) : null}
              {slug === "lowell" || slug === "granary" ? (
                <p className="pt-1 text-[#4A6E57]">
                  <a href={slug === "lowell" ? "/park-city/snow-league" : "/midway/january"} className="underline underline-offset-4">
                    {slug === "lowell" ? "Plan a stay for The Snow League at Park City Mountain" : "Plan a January stay in Midway"}
                  </a>
                </p>
              ) : null}
              {placePath && placeLabel ? (
                <p className="pt-1">
                  <a href={placePath} className="font-medium text-[#4A6E57] underline-offset-[3px] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6E57]">
                    {placeLabel}
                  </a>
                </p>
              ) : null}
            </div>
          </div>

          <iframe
            title={`Map of ${location.mapQuery}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(location.mapQuery)}&output=embed`}
            className="h-[300px] w-full rounded-[18px] border-0 md:h-[420px] md:rounded-[20px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      <CommunityCTA />

    </>
  );
}
