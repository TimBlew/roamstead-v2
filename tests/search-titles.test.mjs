import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { pageMetadata } from "./helpers/page-metadata.mjs";

const phrases = {
  "/park-city/snow-league": [/The Snow League Park City 2027/],
  "/midway/january": [/^January in Midway/],
  "/park-city/christmas-new-year": [/^Last-Minute Park City Christmas/],
  "/midway/december": [/Midway, Utah in December/],
  "/properties/hygge-house": [/Hygge House/, /Midway/, /Sleeps 10/],
  "/properties/powder-room": [/Powder Room/, /Park City Mountain/, /Sleeps 4/],
  "/properties": [/Midway Utah Vacation Rentals/],
  "/midway": [/Midway Utah Vacation Rentals/],
  "/park-city": [/Park City Mountain/],
  "/properties/lowell": [/Vacation Rental/],
};

function assertRendered(path, title, description) {
  const html = fs.readFileSync(`.next/server/app${path}.html`, "utf8");
  function check(pattern, expected) {
    const matches = [...html.matchAll(pattern)];
    assert.equal(matches.length, 1, `${path} should have exactly one ${pattern}`);
    const value = matches[0][1].replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
    assert.equal(value, expected, `${path} ${pattern}`);
  }
  check(/<title>([^<]*)<\/title>/g, title);
  check(/<meta name="description" content="([^"]*)"/g, description);
  check(/<meta property="og:title" content="([^"]*)"/g, title);
  check(/<meta property="og:description" content="([^"]*)"/g, description);
  check(/<meta name="twitter:title" content="([^"]*)"/g, title);
  check(/<meta name="twitter:description" content="([^"]*)"/g, description);
}

for (const [path, patterns] of Object.entries(phrases)) {
  test(`search and social metadata for ${path}`, async () => {
    const { title, description, openGraph, twitter, robots } = await pageMetadata(path);
    assert.equal(robots, undefined, "inherit the launch gate");
    // The Park City hub keeps the full resort name and both rental names.
    const titleLimit = path === "/park-city" ? 65 : 60;
    assert.ok([...title].length <= titleLimit, title);
    assert.ok(description.trim() && [...description].length <= 155, description);
    for (const pattern of patterns) assert.match(title, pattern);
    assert.doesNotMatch(title, /Powder Mountain|for sale|home away from home|Roamstead\s*\|\s*Roamstead/i);
    assert.doesNotMatch(description, /\$|open nights|nights (?:are |are still )?open/i);
    for (const social of [openGraph, twitter]) {
      assert.equal(social.title, title);
      assert.equal(social.description, description);
    }
    if (process.env.SEO_RENDERED_HTML === "1") assertRendered(path, title, description);
  });
}
