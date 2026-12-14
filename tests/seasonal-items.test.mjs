import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { seasonalItems } from "../src/data/seasonal-items.ts";
import { seasonalPages } from "../src/data/seasonal-pages.ts";
import { getProperty } from "../src/data/properties.ts";
import {
  denverDateKey, isSeasonalItemVisible, getVisibleSeasonalItems,
  getRelatedSeasonalItems, seasonalHomeName, SEASONAL_REVALIDATE_SECONDS,
} from "../src/lib/seasonal-items.ts";

const ids = items => items.map(item => item.id);
const decemberIds = ["midway-december", "park-city-christmas"];
const allIds = [...decemberIds, "park-city-snow-league", "midway-january"];
const now = new Date("2026-12-02T12:00:00-07:00");

// Exercise the opposite flag settings without changing the application defaults.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier !== "@/lib/feature-flags") return nextResolve(specifier, context);
    return {
      url: "data:text/javascript,export const SEASONAL_CONTENT_ENABLED=true, SEASONAL_PAGES_INDEXABLE=false",
      shortCircuit: true,
    };
  },
});
const homepageOnly = await import("../src/lib/seasonal-items.ts?homepage-only");
const { seasonalMetadata } = await import("../src/lib/seasonal-metadata.ts?homepage-only");
hooks.deregister();

test("disabling seasonal indexing suppresses public cards and overrides robots even when homepage links are on", () => {
  assert.deepEqual(homepageOnly.getVisibleSeasonalItems(now), []);
  assert.deepEqual(homepageOnly.getRelatedSeasonalItems({ now, excludePath: "/properties" }), []);
  for (const page of Object.values(seasonalPages)) {
    assert.deepEqual(seasonalMetadata(page).robots, { index: false, follow: false, googleBot: { index: false, follow: false } });
    assert.equal(homepageOnly.getRelatedSeasonalItems({ now, excludePath: page.path }).length, 3);
  }
});

test("seasonal home names omit town suffixes and fall back for missing homes", () => {
  assert.equal(seasonalHomeName("lowell"), "The Lowell");
  assert.equal(seasonalHomeName("powder-room"), "Powder Room");
  assert.equal(seasonalHomeName("granary"), "Granary");
  assert.equal(seasonalHomeName("hygge-house"), "Hygge House");
  assert.equal(seasonalHomeName("unknown"), "unknown");
});

function strings(value) {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

// Event dates are allowed; accommodation availability and address claims are not.
const bannedNewCopy = /SuperTour|695 East|30 South 700|Unit\s*\d|1415 Lowell|streetAddress|ski[- ]in|ski[- ]out|slopeside|open December nights|as of Nov|nights (?:may still be|are still) open|calmer|quieter December|close enough to Park City|1-night|2-night|\$\s*\d|discount|deal|price|still available|home away from home|inventory windows|Sundance|Ice Castles|—|\b(?:suite|apt\.?|apartment)\s*#?\s*\d|\b\d+\s+(?:(?:N|S|E|W|North|South|East|West)\s+|(?:[A-Za-z]+\s+){1,3}(?:Street|St|Road|Rd|Avenue|Ave|Drive|Dr|Lane|Ln|Way|Court|Ct)\b)/i;

test("shared items resolve existing paths, homes, images, sources, and ordered dates", () => {
  assert.equal(seasonalItems.length, 4);
  assert.equal(new Set(ids(seasonalItems)).size, 4);
  const paths = Object.values(seasonalPages).map(page => page.path);
  const sitemap = fs.readFileSync("src/app/sitemap.ts", "utf8");
  for (const item of seasonalItems) {
    assert.ok(paths.includes(item.path));
    assert.ok(sitemap.includes(`"${item.path}"`));
    for (const slug of item.homes) assert.ok(getProperty(slug), slug);
    assert.ok(item.image.startsWith("/images/"));
    assert.ok(fs.statSync(`public${item.image}`).isFile());
    assert.ok(item.sources.length);
    for (const source of item.sources) assert.equal(new URL(source.url).protocol, "https:");
    for (const key of ["startDate", "endDate", "showUntil"]) {
      assert.match(item[key], /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(new Date(`${item[key]}T12:00:00Z`).toISOString().slice(0, 10), item[key]);
    }
    assert.ok(item.showUntil >= item.endDate && item.endDate >= item.startDate);
  }
  for (const section of seasonalPages.midwayJanuary.sections.filter(s => s.sourceHref).slice(0, 2)) {
    assert.ok(seasonalItems.find(item => item.id === "midway-january").sources.some(
      source => source.url === section.sourceHref && source.label === section.sourceLabel,
    ));
  }
});

test("all nested string fields satisfy copy safety", () => {
  for (const value of strings(seasonalItems)) assert.doesNotMatch(value, bannedNewCopy);
});

test("Denver date keys handle winter and daylight saving offsets", () => {
  assert.equal(denverDateKey(new Date("2027-01-01T06:00:00Z")), "2026-12-31");
  assert.equal(denverDateKey(new Date("2027-01-01T07:00:00Z")), "2027-01-01");
  assert.equal(denverDateKey(new Date("2026-07-01T05:59:59Z")), "2026-06-30");
  assert.equal(denverDateKey(new Date("2026-07-01T06:00:00Z")), "2026-07-01");
});

test("December items expire only after the inclusive Denver end date", () => {
  for (const timestamp of ["2026-12-31T23:30:00-07:00", "2027-01-01T06:00:00Z", "2026-12-31T23:59:59.999-07:00"]) {
    assert.deepEqual(ids(getVisibleSeasonalItems(new Date(timestamp))), allIds);
    for (const item of seasonalItems.filter(item => decemberIds.includes(item.id))) {
      assert.equal(isSeasonalItemVisible(item, new Date(timestamp)), true);
    }
  }
  for (const timestamp of ["2027-01-01T00:00:00-07:00", "2027-01-01T00:30:00-07:00"]) {
    assert.deepEqual(ids(getVisibleSeasonalItems(new Date(timestamp))), allIds.slice(2));
  }
});

test("January expiry and empty module", () => {
  assert.deepEqual(ids(getVisibleSeasonalItems(new Date("2027-01-24T23:59:59-07:00"))), ["midway-january"]);
  const expired = new Date("2027-01-25T00:00:00-07:00");
  assert.deepEqual(getVisibleSeasonalItems(expired), []);
  assert.deepEqual(homepageOnly.getSeasonalModule(expired), { featured: null, featuredIsUpcoming: false, others: [] });
  assert.deepEqual(getRelatedSeasonalItems({ now: expired, slug: "granary" }), []);
  assert.deepEqual(homepageOnly.getSeasonalModule(now, []), { featured: null, featuredIsUpcoming: false, others: [] });
  assert.equal(SEASONAL_REVALIDATE_SECONDS, 3600);
});

test("module prefers the next strictly upcoming start, otherwise earliest visible", () => {
  for (const [date, featured, upcoming, others] of [
    [now, "park-city-christmas", true, ["midway-december", "park-city-snow-league", "midway-january"]],
    [new Date("2026-12-20T12:00:00-07:00"), "park-city-snow-league", true, ["midway-december", "park-city-christmas", "midway-january"]],
    [new Date("2027-01-22T00:00:00-07:00"), "park-city-snow-league", false, ["midway-january"]],
  ]) {
    const module = homepageOnly.getSeasonalModule(date);
    assert.equal(module.featured.id, featured);
    assert.equal(module.featuredIsUpcoming, upcoming);
    assert.deepEqual(ids(module.others), others);
  }
});

test("sorting uses start then id, accepts readonly input, and does not mutate it", () => {
  const input = Object.freeze(seasonalItems.map(item => Object.freeze({ ...item, startDate: "2026-12-01" })));
  const before = ids(input);
  assert.deepEqual(ids(getVisibleSeasonalItems(now, input)), [...before].sort());
  homepageOnly.getSeasonalModule(now, input);
  assert.deepEqual(ids(input), before);
  assert.deepEqual(ids(getVisibleSeasonalItems(now)), allIds);
  const many = [...seasonalItems, ...seasonalItems];
  assert.equal(homepageOnly.getSeasonalModule(now, many).others.length, 3);
});

test("related items prioritize home, then town, then date order with exclusion and limits", () => {
  assert.deepEqual(ids(getRelatedSeasonalItems({ now, slug: "granary" })), ["midway-december", "midway-january", "park-city-christmas"]);
  assert.deepEqual(ids(getRelatedSeasonalItems({ now, town: "Park City", limit: 4 })), ["park-city-christmas", "park-city-snow-league", "midway-december", "midway-january"]);
  assert.deepEqual(ids(getRelatedSeasonalItems({ now, slug: "hygge-house", town: "Park City", limit: 4 })), ["midway-december", "park-city-christmas", "park-city-snow-league", "midway-january"]);
  assert.deepEqual(ids(getRelatedSeasonalItems({ now, slug: "granary", excludePath: "/midway/december", limit: 2 })), ["midway-january", "park-city-christmas"]);
  assert.deepEqual(ids(getRelatedSeasonalItems({ now, slug: "unknown", limit: 10 })), allIds);
  assert.deepEqual(getRelatedSeasonalItems({ now, limit: 0 }), []);
  assert.deepEqual(getRelatedSeasonalItems({ now, limit: -1 }), []);
});
