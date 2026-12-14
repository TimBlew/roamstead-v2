import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { SEASONAL_CONTENT_ENABLED, SEASONAL_PAGES_INDEXABLE } from "../src/lib/feature-flags.ts";
import { seasonalPages } from "../src/data/seasonal-pages.ts";
import { getVisibleSeasonalItems, getSeasonalModule, getRelatedSeasonalItems } from "../src/lib/seasonal-items.ts";

const paths = ["/midway/december", "/park-city/christmas-new-year", "/park-city/snow-league", "/midway/january"];
const labels = [
  "This winter", "Dates worth planning around", "Coming up next", "Local note", "More this winter",
  "Plan a December stay in Midway", "Plan Christmas and New Year's at Park City Mountain",
  "Plan a stay for The Snow League at Park City Mountain", "Plan a January stay in Midway",
];
const read = path => fs.readFileSync(path, "utf8");
const decode = html => html.replaceAll("&#x27;", "'").replaceAll("&#39;", "'").replaceAll("&apos;", "'").replaceAll("<!-- -->", "");

test("seasonal pages are discoverable while the homepage module stays hidden during the season", () => {
  assert.equal(SEASONAL_CONTENT_ENABLED, false);
  assert.equal(SEASONAL_PAGES_INDEXABLE, true);
  const now = new Date("2026-12-03T12:00:00-07:00");
  assert.deepEqual(getVisibleSeasonalItems(now).map(item => item.path), paths);
  assert.deepEqual(getSeasonalModule(now), { featured: null, featuredIsUpcoming: false, others: [] });
});

test("the built homepage contains no seasonal links, section labels or serialized paths", () => {
  const html = decode(read(".next/server/app/index.html"));
  for (const value of [...paths, ...labels, "seasonal-dates-heading", "home_featured", "home_list"]) {
    assert.ok(!html.includes(value), value);
  }
});

test("the approved production sitemap includes all four seasonal pages and the festival", () => {
  const sitemap = read(".next/server/app/sitemap.xml.body");
  for (const path of [...paths, "/park-city/winter-sports-festival"]) {
    assert.ok(sitemap.includes(`<loc>https://www.roamstead-co.com${path}</loc>`), path);
  }
});

test("the four seasonal routes are prerendered without a 404 fallback", () => {
  const manifest = JSON.parse(read(".next/prerender-manifest.json"));
  for (const path of paths) {
    assert.ok(manifest.routes[path], path);
    assert.ok(!manifest.notFoundRoutes.includes(path));
    assert.doesNotMatch(read(`.next/server/app${path}.html`), /NEXT_HTTP_ERROR_FALLBACK;404/);
  }
});

test("seasonal cross-links still exclude the current page and expire", () => {
  for (const page of Object.values(seasonalPages)) {
    const items = getRelatedSeasonalItems({ now: new Date("2026-12-03T12:00:00-07:00"), excludePath: page.path });
    assert.equal(items.length, 3);
    assert.ok(items.every(item => item.path !== page.path));
    assert.deepEqual(getRelatedSeasonalItems({ now: new Date("2027-02-01T12:00:00-07:00"), excludePath: page.path }), []);
  }
});
