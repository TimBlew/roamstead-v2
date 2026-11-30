import assert from "node:assert/strict";
import fs from "node:fs";
import { getProperty } from "../src/data/properties.ts";
import { getPlace, placeMetadata } from "../src/data/places.ts";
import { seasonalPages } from "../src/data/seasonal-pages.ts";
import { seasonalMetadata } from "../src/lib/seasonal-metadata.ts";
import { vacationRentalJsonLd } from "../src/lib/structured-data.ts";

const read = path => fs.readFileSync(path, "utf8");
const cases = [
  ["hygge-house", 10, "Midway", "84049", 40.51138, -111.45804, "House"],
  ["granary", 4, "Midway", "84049", 40.51224, -111.45758, "Apartment"],
  ["lowell", 8, "Park City", undefined, 40.65144, -111.50651, "Apartment"],
  ["powder-room", 4, "Park City", undefined, 40.65144, -111.50651, "Apartment"],
];
function validateRental(rental, [slug, capacity, town, postalCode, latitude, longitude, additionalType]) {
  assert.equal(rental.identifier, slug);
  assert.equal(rental["@type"], "VacationRental");
  assert.equal(typeof rental.name, "string");
  assert.ok(rental.name.trim());
  assert.equal(rental.additionalType, additionalType);
  assert.equal(rental.containsPlace["@type"], "Accommodation");
  assert.equal(rental.containsPlace.additionalType, "EntirePlace");
  assert.ok(Number.isInteger(rental.containsPlace.occupancy.value));
  assert.ok(Array.isArray(rental.image) && rental.image.length >= 8);
  assert.equal(rental.latitude, latitude);
  assert.equal(rental.longitude, longitude);
  assert.deepEqual(rental.geo, { "@type": "GeoCoordinates", latitude, longitude });
  assert.deepEqual(rental.address, {
    "@type": "PostalAddress",
    addressLocality: town, addressRegion: "UT", addressCountry: "US",
    ...(postalCode ? { postalCode } : {}),
  });
  assert.equal("streetAddress" in rental.address, false);
  assert.deepEqual(rental.containsPlace.occupancy, {
    "@type": "QuantitativeValue", value: capacity, maxValue: capacity,
  });
  for (const key of ["aggregateRating", "review", "offers", "priceRange", "streetAddress"]) {
    assert.ok(!JSON.stringify(rental).includes(`"${key}":`));
  }
}
const mention = "Park City is also home to Deer Valley, a separate ski resort in town.";
assert.ok(getPlace("park-city").essay.some(paragraph => paragraph.includes(mention)));
assert.doesNotMatch(JSON.stringify(getPlace("midway")), /Deer Valley/);
for (const slug of ["lowell", "powder-room"]) assert.ok(getProperty(slug).location.paragraphs.includes(mention));
for (const item of cases) validateRental(vacationRentalJsonLd(getProperty(item[0])), item);
for (const page of Object.values(seasonalPages)) {
  assert.equal(seasonalMetadata(page).robots, undefined);
  assert.equal(placeMetadata(getPlace(page.townPath.slice(1))).robots, undefined);
  assert.ok(read("src/app/sitemap.ts").includes(`"${page.path}"`));
  for (const source of ["src/app/properties/page.tsx", "src/app/properties/[slug]/page.tsx", "src/components/places/PlacePage.tsx"]) {
    assert.ok(read(source).includes(`"${page.path}"`), `${source}: ${page.path}`);
  }
}
assert.doesNotMatch(read("src/app/properties/[slug]/page.tsx"), /noindex|robots:/);
assert.doesNotMatch(read("src/app/properties/page.tsx"), /noindex|robots:/);

if (process.env.SEO_RENDERED_HTML === "1") {
  const htmlFor = route => read(`.next/server/app${route}.html`);
  const assertIndexable = route => {
    const html = htmlFor(route);
    assert.ok(html.includes(`<link rel="canonical" href="https://www.roamstead-co.com${route}"`), route);
    assert.doesNotMatch(html, /<meta[^>]+(?:name="robots"|name="googlebot")[^>]*noindex/i);
    return html;
  };
  assertIndexable("/properties");
  for (const page of Object.values(seasonalPages)) {
    assertIndexable(page.path);
    const hub = assertIndexable(page.townPath);
    for (const html of [hub, htmlFor("/properties"), ...page.slugs.map(slug => assertIndexable(`/properties/${slug}`))]) {
      assert.ok(html.includes(`href="${page.path}"`), `missing link to ${page.path}`);
    }
  }
  for (const slug of ["powder-room", "hygge-house"]) {
    const html = htmlFor(`/properties/${slug}`);
    for (const path of ["/park-city/snow-league", "/midway/january"]) {
      assert.ok(!html.includes(`href="${path}"`));
    }
  }
  for (const item of cases) {
    const html = htmlFor(`/properties/${item[0]}`);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(match => JSON.parse(match[1]));
    validateRental(schemas.find(schema => schema["@type"] === "VacationRental"), item);
    assert.ok(html.includes('href="#availability"'));
  }
}
console.log("PASS: all rental addresses/occupancies, Deer Valley copy, seasonal links and indexability");
