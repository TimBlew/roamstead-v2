import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { SEASONAL_CONTENT_ENABLED } from "../src/lib/feature-flags.ts";

const path = "/park-city/winter-sports-festival";
const origin = "https://www.roamstead-co.com";
const url = origin + path;
const seasonalPaths = ["/park-city/christmas-new-year", "/midway/december", "/park-city/snow-league", "/midway/january"];
const readPage = route => fs.readFileSync(`.next/server/app${route}.html`, "utf8");
const html = readPage(path);
const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
const scripts = [...main.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
const content = main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
const copy = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

test("the festival is indexable independently of the hidden seasonal pages", () => {
  const sitemap = fs.readFileSync(".next/server/app/sitemap.xml.body", "utf8");
  assert.ok(sitemap.includes(`<loc>${url}</loc>`));
  assert.ok(html.includes('<meta name="robots" content="index, follow"'));
  assert.ok(html.includes(`<link rel="canonical" href="${url}"`));
  assert.ok(html.includes(`<meta property="og:url" content="${url}"`));
  assert.ok(html.includes('<meta property="og:image"'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image"'));
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.match(copy, /Where to stay for the Park City Winter Sports Festival/);
  assert.equal(content.includes('href="/park-city/snow-league"'), SEASONAL_CONTENT_ENABLED);
  assert.ok(content.includes('href="https://thesnowleague.com/events/s2-park-city-2027/"'));
  if (!SEASONAL_CONTENT_ENABLED) {
    for (const route of seasonalPaths) {
      assert.ok(!sitemap.includes(route), route);
      assert.ok(!html.includes(route), route);
    }
  }
});

test("one festival graph includes only the four Park City events and the hub breadcrumb", () => {
  assert.equal(scripts.length, 1);
  const graph = JSON.parse(scripts[0][1])["@graph"];
  const event = graph.find(node => node["@type"] === "Event");
  assert.equal(event.name, "Park City Winter Sports Festival");
  assert.equal(event.alternateName, "Park City Winter Festival");
  assert.equal(event.url, url);
  assert.equal(event.startDate, "2027-01-21");
  assert.equal(event.endDate, "2027-01-30");
  assert.equal(event.eventStatus, "https://schema.org/EventScheduled");
  assert.equal(event.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
  assert.equal(event.location.name, "Park City");
  for (const item of [event, ...event.subEvent]) {
    assert.equal(item["@type"], "Event");
    assert.equal(item.location["@type"], "Place");
    assert.deepEqual(item.location.address, {
      "@type": "PostalAddress", addressLocality: "Park City", addressRegion: "UT", addressCountry: "US",
    });
  }
  assert.deepEqual(event.subEvent.map(item => [item.name, item.startDate, item.endDate, item.location.name]), [
    ["The Snow League Park City", "2027-01-21", "2027-01-23", "Park City Mountain"],
    ["PRO Skijor skijoring exhibition", "2027-01-26", "2027-01-26", "Park City"],
    ["Learn to skijor and free community concert", "2027-01-27", "2027-01-27", "Park City"],
    ["Stifel Freestyle International FIS Freestyle World Cup", "2027-01-28", "2027-01-30", "Deer Valley Resort"],
  ]);
  assert.doesNotMatch(scripts[0][1], /Mammoth|Delta Center|Salt Lake City|offers|price/i);
  const crumbs = graph.find(node => node["@type"] === "BreadcrumbList");
  assert.deepEqual(crumbs.itemListElement.map(item => item.item), [origin + "/", origin + "/park-city", url]);
});

test("festival copy, alt text and structured data omit addresses, prices and availability claims", () => {
  const alt = [...content.matchAll(/<img\b[^>]*\balt="([^"]*)"/g)].map(match => match[1]);
  assert.equal(alt.length, 4);
  assert.ok(alt.every(text => text.trim()));
  const text = [copy, ...alt, scripts[0][1]].join(" ");
  assert.doesNotMatch(text, /streetAddress|\b(?:unit|apt|suite)\s*#?\d+|#\d{2,}|\b\d+\s+(?:Lowell|East|South|North|West)\b/i);
  assert.doesNotMatch(text, /\b\d+\s+(?:[\w.-]+\s+){1,4}(?:street|st|avenue|ave|road|rd|lane|ln|drive|dr|blvd)\b/i);
  assert.doesNotMatch(text, /home away from home|\$|\b(?:available|availability|open|vacanc(?:y|ies)|still free|discount)\b/i);
  assert.doesNotMatch(text, /athlete draw|apr[eè]s|Jan(?:uary)? 20\b/i);
  assert.match(copy, /subject to change/);
  assert.match(copy, /not affiliated/);
});

test("festival planning links and homes point to the intended routes", () => {
  for (const route of ["/park-city", "/properties/lowell", "/properties/powder-room"]) {
    assert.ok(readPage(route).includes(`href="${path}"`), route);
  }
  for (const route of ["/index", "/midway", "/properties/granary", "/properties/hygge-house", "/properties/senator"]) {
    assert.ok(!readPage(route).includes(`href="${path}"`), route);
  }
  for (const slug of ["lowell", "powder-room", "granary"]) {
    assert.ok(content.includes(`href="/book/${slug}"`));
    assert.ok(content.includes(`href="/properties/${slug}"`));
  }
  assert.equal((content.match(/href="#homes"/g) ?? []).length, 4);
  assert.ok(content.includes('href="#schedule"'));
});
