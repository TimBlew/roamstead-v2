import { SEASONAL_CONTENT_ENABLED } from "@/lib/feature-flags";
import type { Place } from "@/data/places";
import { getProperty, type Property } from "@/data/properties";
import { galleries } from "@/data/property-galleries";
import { canonical } from "@/lib/site";

// Public, indexable property pages that get VacationRental JSON-LD (mirrors sitemap.ts).
export const vacationRentalSlugs = ["hygge-house", "granary", "lowell", "powder-room"] as const;

function statNumber(property: Property, labels: string[]): number | undefined {
  const stat = property.stats.find((item) => labels.includes(item.label.toLowerCase()));
  if (!stat || !/^\d+$/.test(stat.value)) return undefined;
  return Number(stat.value);
}

export function vacationRentalJsonLd(property: Property) {
  if (!(vacationRentalSlugs as readonly string[]).includes(property.slug)) return null;

  const [locality] = property.hero.locationLabel.replace(/,\s*Utah$/, "").split(",").map((part) => part.trim()).slice(-1);
  const url = canonical(`/properties/${property.slug}`);
  const images = [property.hero.image.src, ...(galleries[property.slug] ?? []).map((photo) => photo.src)]
    .map((src) => (src.startsWith("http") ? src : canonical(src)))
    .filter((src, index, all) => all.indexOf(src) === index);

  const occupancy = statNumber(property, ["sleeps"]);
  const bedrooms = statNumber(property, ["bedroom", "bedrooms"]);
  const bathrooms = statNumber(property, ["bath", "baths"]);

  const accommodation: Record<string, unknown> = { "@type": "Accommodation", additionalType: "EntirePlace", name: property.hero.title };
  if (occupancy) {
    accommodation.occupancy = { "@type": "QuantitativeValue", value: occupancy, maxValue: occupancy };
  }
  if (bedrooms && property.slug !== "powder-room") accommodation.numberOfBedrooms = bedrooms;
  if (bathrooms) accommodation.numberOfBathroomsTotal = bathrooms;
  if (property.slug === "hygge-house") applyHyggeAccommodation(accommodation);

  const coordinates: Record<string, [number, number]> = {
    "hygge-house": [40.51138, -111.45804],
    granary: [40.51224, -111.45758],
    lowell: [40.65144, -111.50651],
    "powder-room": [40.65144, -111.50651],
  };
  const amenities: Record<string, string[]> = {
    granary: ["fireplace", "kitchen", "washerDryer", "wifi", "tv"],
    lowell: ["kitchen", "washerDryer", "wifi", "ac", "heating", "tv", "pool", "hotTub", "gymFitnessEquipment", "elevator", "selfCheckinCheckout"],
    "powder-room": ["wifi", "ac", "heating", "pool", "hotTub", "gymFitnessEquipment", "elevator", "microwave", "outdoorGrill"],
  };
  if (amenities[property.slug]) {
    accommodation.amenityFeature = [...amenities[property.slug].map((name) => feature(name, true)), feature("parkingType", "Free")];
  }
  // Locality-level PostalAddress only. Street addresses are omitted for guest privacy
  // and safety (Tim, Nov 29, 2026). Midway ZIP 84049 is verified. No verified Park City
  // ZIP is in the repo, so The Lowell and Powder Room omit postalCode.
  const verifiedPostalCodes: Record<string, string> = {
    "hygge-house": "84049",
    granary: "84049",
  };
  const [latitude, longitude] = coordinates[property.slug];
  const rental: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VacationRental",
    "@id": `${url}#vacation-rental`,
    identifier: property.slug,
    latitude,
    longitude,
    geo: { "@type": "GeoCoordinates", latitude, longitude },
    additionalType: property.slug === "hygge-house" ? "House" : "Apartment",
    name: property.hero.title,
    url,
    description: property.seo.description,
    image: images,
    address: {
      "@type": "PostalAddress",
      addressLocality: locality,
      addressRegion: "UT",
      addressCountry: "US",
      ...(verifiedPostalCodes[property.slug] ? { postalCode: verifiedPostalCodes[property.slug] } : {}),
    },
    containsPlace: accommodation,
    brand: { "@type": "Brand", name: "Roamstead Collective" },
  };
  // Earliest check-in and latest check-out. The 23:00 end of the arrival window
  // has no VacationRental property, so it is not encoded.
  if (property.slug === "hygge-house") {
    rental.checkinTime = "15:00:00";
    rental.checkoutTime = "10:00:00";
  }
  return rental;
}

function feature(name: string, value: boolean | string) {
  return { "@type": "LocationFeatureSpecification", name, value };
}

function applyHyggeAccommodation(accommodation: Record<string, unknown>) {
  accommodation.petsAllowed = true;
  accommodation.bed = [
    { "@type": "BedDetails", numberOfBeds: 1, typeOfBed: "King" },
    { "@type": "BedDetails", numberOfBeds: 1, typeOfBed: "Queen" },
    { "@type": "BedDetails", numberOfBeds: 1, typeOfBed: "Queen" },
    { "@type": "BedDetails", numberOfBeds: 1, typeOfBed: "Single" },
    { "@type": "BedDetails", numberOfBeds: 1, typeOfBed: "Sofa" },
  ];
  accommodation.amenityFeature = [
    feature("wifi", true),
    feature("ac", true),
    feature("kitchen", true),
    feature("gymFitnessEquipment", true),
    feature("fireplace", true),
    feature("washerDryer", true),
    feature("heating", true),
    feature("parkingType", "Free"),
    feature("balcony", true),
    feature("outdoorGrill", true),
    feature("tv", true),
  ];
}

export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function midwayCollectionJsonLd(place: Place) {
  return placeCollectionJsonLd(place);
}

export function parkCityCollectionJsonLd(place: Place) {
  return placeCollectionJsonLd(place);
}

function placeCollectionJsonLd(place: Place) {

  const itemListElement = (place.comparison?.stays ?? place.stays).map((stay, index) => {
    const property = getProperty(stay.slug);
    const url = canonical(`/properties/${stay.slug}`);
    return {
      "@type": "ListItem",
      position: index + 1,
      name: property?.hero.title ?? stay.slug,
      url,
      image: property ? absoluteImage(property.hero.image.src) : undefined,
      item: { "@id": `${url}#vacation-rental` },
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonical(place.path)}#collection`,
    name: place.comparison?.heading ?? place.staysHeading,
    url: canonical(place.path),
    description: place.comparison?.intro ?? place.staysIntro,
    ...(place.planning ? { dateModified: place.planning.reviewedOn } : {}),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: itemListElement.length,
      itemListElement,
    },
  };
}

function absoluteImage(src: string) {
  return src.startsWith("http") ? src : canonical(src);
}

export function seasonalPageJsonLd(page: { path: string; town: string; townPath: string; heading: string; description: string; slugs: string[]; image: string }) {
  if (!SEASONAL_CONTENT_ENABLED) return null;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage", "@id": canonical(page.path), url: canonical(page.path),
        name: page.heading, description: page.description, image: absoluteImage(page.image),
        breadcrumb: { "@id": `${canonical(page.path)}#breadcrumbs` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: page.slugs.map((slug, index) => ({
            "@type": "ListItem", position: index + 1,
            item: { "@id": `${canonical(`/properties/${slug}`)}#vacation-rental` },
          })),
        },
      },
      {
        "@type": "BreadcrumbList", "@id": `${canonical(page.path)}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: canonical("/") },
          { "@type": "ListItem", position: 2, name: page.town, item: canonical(page.townPath) },
          { "@type": "ListItem", position: 3, name: page.heading, item: canonical(page.path) },
        ],
      },
    ],
  };
}

function servedCities() {
  return ["Midway", "Park City"].map(name => ({
    "@type": "City", name,
    containedInPlace: { "@type": "State", name: "Utah" },
  }));
}

export function organizationJsonLd() {
  const origin = new URL(canonical("/")).origin;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${origin}#organization`,
    name: "Roamstead Collective",
    url: origin,
    areaServed: servedCities(),
  };
}

export function lodgingBusinessJsonLd() {
  const organization = organizationJsonLd();
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: organization.name,
    url: organization.url,
    parentOrganization: { "@id": organization["@id"] },
    areaServed: servedCities(),
  };
}
