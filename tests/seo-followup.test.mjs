import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { getProperty } from "../src/data/properties.ts";
import { getPlace, placeMetadata } from "../src/data/places.ts";
import { seasonalItems } from "../src/data/seasonal-items.ts";
import { organizationJsonLd, lodgingBusinessJsonLd, vacationRentalJsonLd } from "../src/lib/structured-data.ts";
import { canonical } from "../src/lib/site.ts";

const read = path => fs.readFileSync(path, "utf8");
const origin = new URL(canonical("/")).origin;
const noAddress = /streetAddress|695 East|30 South 700|Unit 104|1415 Lowell/i;
function checkBusiness(schema, type, expectedOrigin) {
  assert.equal(schema["@type"], type);
  assert.equal(schema.name, "Roamstead Collective");
  assert.equal(schema.url, expectedOrigin);
  assert.deepEqual(schema.areaServed, ["Midway", "Park City"].map(name => ({
    "@type": "City", name, containedInPlace: { "@type": "State", name: "Utah" },
  })));
  assert.doesNotMatch(JSON.stringify(schema), noAddress);
  for (const key of ["address", "priceRange", "review", "aggregateRating", "offers", "sameAs"]) assert.equal(schema[key], undefined);
  if (type === "Organization") assert.equal(schema["@id"], `${expectedOrigin}#organization`);
  else assert.deepEqual(schema.parentOrganization, { "@id": `${expectedOrigin}#organization` });
}
checkBusiness(organizationJsonLd(), "Organization", origin);
checkBusiness(lodgingBusinessJsonLd(), "LodgingBusiness", origin);
assert.match(read("src/app/layout.tsx"), /jsonLdString\(organizationJsonLd\(\)\)/);
assert.match(read("src/app/page.tsx"), /jsonLdString\(lodgingBusinessJsonLd\(\)\)/);
const slugs = ["hygge-house", "granary", "lowell", "powder-room"];
for (const slug of slugs) {
  const rental = vacationRentalJsonLd(getProperty(slug));
  assert.equal(rental.additionalType, slug === "hygge-house" ? "House" : "Apartment");
  assert.doesNotMatch(JSON.stringify(rental), noAddress);
  assert.doesNotMatch(JSON.stringify(getProperty(slug).location.paragraphs), noAddress);
}
for (const source of ["src/app/page.tsx", "src/app/layout.tsx", "src/lib/structured-data.ts", "src/data/seasonal-pages.ts"]) assert.doesNotMatch(read(source), noAddress);
const hero = read("src/components/sections/HeroSection.tsx");
const alt = hero.match(/alt="([^"]+)"/)?.[1];
assert.ok(alt?.trim());
assert.match(read("src/components/ui/Hero.tsx"), /alt=\{alt\}/);
for (const town of ["midway", "park-city"]) assert.equal(placeMetadata(getPlace(town)).openGraph.url, canonical(`/${town}`));

function sitemapUrls(siteUrl, approved) {
  const result = spawnSync(process.execPath, ["--import", "./tests/register-ts.mjs", "--input-type=module", "-e",
    'import sitemap from "./src/app/sitemap.ts"; console.log(JSON.stringify(sitemap().map(item => item.url)));'
  ], { encoding: "utf8", env: { ...process.env, ROAMSTEAD_SITE_URL: siteUrl, ROAMSTEAD_LAUNCH_APPROVED: String(approved) } });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout).sort();
}
const production = "https://www.roamstead-co.com";
const routes = [
  "/", "/properties", "/midway", "/park-city", "/park-city/winter-sports-festival",
  ...slugs.map(slug => `/properties/${slug}`),
  ...seasonalItems.map(item => item.path),
];
assert.deepEqual(sitemapUrls(production, true), routes.map(route => new URL(route, production).href).sort());
assert.deepEqual(sitemapUrls(production, false), []);
assert.deepEqual(sitemapUrls("https://roamstead-v2.vercel.app", true), []);

if (process.env.SEO_RENDERED_HTML === "1") {
  const schemas = html => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  for (const route of routes) {
    const html = read(`.next/server/app${route === "/" ? "/index" : route}.html`);
    assert.doesNotMatch(html, noAddress);
    assert.doesNotMatch(html, /SuperTour/i);
    const expectedUrl = new URL(route, "https://www.roamstead-co.com").href;
    assert.equal(new URL(html.match(/<meta property="og:url" content="([^"]+)"/)[1]).href, expectedUrl, route);
    checkBusiness(schemas(html).find(schema => schema["@type"] === "Organization"), "Organization", "https://www.roamstead-co.com");
    if (route.startsWith("/properties/")) {
      const slug = route.split("/").at(-1);
      assert.equal(schemas(html).find(schema => schema["@type"] === "VacationRental").additionalType,
        slug === "hygge-house" ? "House" : "Apartment");
      if (["hygge-house", "granary"].includes(slug)) {
        assert.match(html, /Soldier Hollow Nordic Center is in Midway/);
        assert.match(html, /The Crater is at Homestead in Midway/);
      }
    }
  }
  const home = read(".next/server/app/index.html");
  checkBusiness(schemas(home).find(schema => schema["@type"] === "LodgingBusiness"), "LodgingBusiness", "https://www.roamstead-co.com");
  assert.match(home, /role="img" aria-label="Mountain landscapes across the seasons"/);
  for (const item of seasonalItems) {
    assert.ok(!home.includes(item.path), item.path);
    assert.ok(!home.replaceAll("&#x27;", "'").includes(item.title), item.title);
  }
  assert.doesNotMatch(home, /seasonal-dates-heading|This winter|Dates worth planning around/);
  const sitemap = read(".next/server/app/sitemap.xml.body");
  assert.doesNotMatch(sitemap, /<loc>[^<]*\/book\/?<\/loc>/);
}
console.log("PASS: SEO follow-up schemas, sitemap, OG URLs, hero alt and homepage links");
