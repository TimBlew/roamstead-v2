import { SEASONAL_CONTENT_ENABLED } from "../src/lib/feature-flags.ts";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { seasonalItems } from "../src/data/seasonal-items.ts";
import { getVisibleSeasonalItems } from "../src/lib/seasonal-items.ts";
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
  assert.deepEqual(seasonalMetadata(page).robots, SEASONAL_CONTENT_ENABLED ? undefined : { index: false, follow: false, googleBot: { index: false, follow: false } });
  assert.equal(placeMetadata(getPlace(page.townPath.slice(1))).robots, undefined);
  assert.ok(read("src/app/sitemap.ts").includes(`"${page.path}"`));
}
assert.doesNotMatch(read("src/app/properties/[slug]/page.tsx"), /noindex|robots:/);
assert.doesNotMatch(read("src/app/properties/page.tsx"), /noindex|robots:/);

{
  const htmlFor = route => read(`.next/server/app${route}.html`);
  const assertIndexable = route => {
    const html = htmlFor(route);
    assert.ok(html.includes(`<link rel="canonical" href="https://www.roamstead-co.com${route}"`), route);
    assert.doesNotMatch(html, /<meta[^>]+(?:name="robots"|name="googlebot")[^>]*noindex/i);
    return html;
  };
  assertIndexable("/properties");
  for (const page of Object.values(seasonalPages)) {
    test(`seasonal indexability: ${page.path}`, () => {
      if (SEASONAL_CONTENT_ENABLED) assertIndexable(page.path);
      else for (const name of ["robots", "googlebot"]) {
        assert.ok(htmlFor(page.path).includes(`<meta name="${name}" content="noindex, nofollow"`));
      }
    });
    assertIndexable(page.townPath);
  }
  for (const item of cases) {
    const html = assertIndexable(`/properties/${item[0]}`);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(match => JSON.parse(match[1]));
    validateRental(schemas.find(schema => schema["@type"] === "VacationRental"), item);
    assert.ok(html.includes('href="#availability"'));
  }
}

const visible = getVisibleSeasonalItems(new Date());
function assertSeasonalLinks(route, expected) {
  const html = read(`.next/server/app${route}.html`);
  const actual = seasonalItems.filter(item => html.includes(`href="${item.path}"`)).map(item => item.path).sort();
  assert.deepEqual(actual, expected.map(item => item.path).sort(), route);
}
assertSeasonalLinks("/properties", visible);
for (const slug of [...cases.map(item => item[0]), "senator"]) {
  assertSeasonalLinks(`/properties/${slug}`, visible.filter(item => item.homes.includes(slug)).slice(0, 2));
}
for (const [route, town] of [["/midway", "Midway"], ["/park-city", "Park City"]]) {
  assertSeasonalLinks(route, visible.filter(item => item.town === town));
}
const oldLabels = ["Plan a December stay in Midway", "Plan Christmas and New Year's at Park City Mountain", "Plan a stay for The Snow League at Park City Mountain", "Plan a January stay in Midway"];
for (const root of ["src", ".next/server/app"]) {
  for (const file of fs.readdirSync(root, { recursive: true })) {
    const path = `${root}/${file}`;
    if (!fs.statSync(path).isFile() || (root !== "src" && !file.endsWith(".html"))) continue;
    const content = read(path).replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&apos;", "'");
    for (const label of oldLabels) assert.ok(!content.includes(label), `${path}: ${label}`);
  }
}

console.log("PASS: all rental addresses/occupancies, Deer Valley copy, seasonal links and indexability");
