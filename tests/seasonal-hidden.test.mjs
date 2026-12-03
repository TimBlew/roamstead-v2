import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { SEASONAL_CONTENT_ENABLED } from "../src/lib/feature-flags.ts";
import { properties } from "../src/data/properties.ts";
import { seasonalPages } from "../src/data/seasonal-pages.ts";
import { seasonalItems } from "../src/data/seasonal-items.ts";
import { getVisibleSeasonalItems, getSeasonalModule, getRelatedSeasonalItems } from "../src/lib/seasonal-items.ts";
import { seasonalMetadata } from "../src/lib/seasonal-metadata.ts";
import { seasonalPageJsonLd } from "../src/lib/structured-data.ts";

const hidden = { skip: SEASONAL_CONTENT_ENABLED && "Seasonal content has been re-enabled" };
const paths = ["/midway/december", "/park-city/christmas-new-year", "/park-city/snow-league", "/midway/january"];
const labels = ["Dates worth planning around", "More this winter", "Plan a December stay in Midway", "Plan Christmas and New Year's at Park City Mountain", "Plan a stay for The Snow League at Park City Mountain", "Plan a January stay in Midway"];
const read = path => fs.readFileSync(path, "utf8");
const decode = html => html.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&apos;", "'").replaceAll("<!-- -->", "");

for (const route of ["/", "/properties", ...properties.map(property => `/properties/${property.slug}`), "/midway", "/park-city"]) {
  test(`hidden seasonal content is absent from built ${route}`, hidden, () => {
    const html = decode(read(`.next/server/app${route === "/" ? "/index" : route}.html`));
    for (const label of labels) assert.ok(!html.includes(label), `${route}: ${label}`);
    // Covers links, JSON-LD, and serialized server-component references.
    for (const path of paths) assert.ok(!html.includes(path), `${route}: ${path}`);
    assert.ok(!html.includes('aria-labelledby="seasonal-dates-heading"'));
  });
}

test("hidden seasonal paths are absent from the built sitemap", hidden, () => {
  const sitemap = read(".next/server/app/sitemap.xml.body");
  assert.ok(sitemap.includes("https://www.roamstead-co.com/properties/granary"));
  for (const path of paths) assert.ok(!sitemap.includes(path), path);
});

test("hidden seasonal routes retain their pages, metadata and JSON-LD with noindex, nofollow", hidden, () => {
  const manifest = JSON.parse(read(".next/prerender-manifest.json"));
  for (const page of Object.values(seasonalPages)) {
    assert.ok(!manifest.notFoundRoutes.includes(page.path));
    const html = decode(read(`.next/server/app${page.path}.html`));
    assert.doesNotMatch(html, /NEXT_HTTP_ERROR_FALLBACK;404/);
    for (const name of ["robots", "googlebot"]) {
      assert.ok(html.includes(`<meta name="${name}" content="noindex, nofollow"`), page.path);
    }
    assert.ok(html.includes(page.heading));
    const metadata = seasonalMetadata(page);
    assert.equal(metadata.title, page.title);
    assert.deepEqual(metadata.robots, { index: false, follow: false, googleBot: { index: false, follow: false } });
    assert.ok(seasonalPageJsonLd(page)["@graph"].length);
  }
});

test("hidden seasonal helpers return no items even during the event dates", hidden, () => {
  const now = new Date("2026-12-03T12:00:00-07:00");
  assert.deepEqual(getVisibleSeasonalItems(now, seasonalItems), []);
  assert.deepEqual(getSeasonalModule(now), { featured: null, featuredIsUpcoming: false, others: [] });
  assert.deepEqual(getRelatedSeasonalItems({ now, slug: "granary" }), []);
});

test("hidden seasonal cross-links retain expiry and require a seasonal source path", hidden, () => {
  for (const page of Object.values(seasonalPages)) {
    const items = getRelatedSeasonalItems({ now: new Date("2026-12-03T12:00:00-07:00"), excludePath: page.path });
    assert.equal(items.length, 3);
    assert.ok(items.every(item => item.path !== page.path));
    assert.deepEqual(getRelatedSeasonalItems({ now: new Date("2027-02-01T12:00:00-07:00"), excludePath: page.path }), []);
  }
  assert.deepEqual(getRelatedSeasonalItems({ now: new Date("2026-12-03T12:00:00-07:00"), excludePath: "/properties" }), []);
});
