import assert from "node:assert/strict";
import fs from "node:fs";
import { getPlace, placeMetadata } from "../src/data/places.ts";
import { getProperty } from "../src/data/properties.ts";
import { layoutMetadata, pageMetadata } from "./helpers/page-metadata.mjs";

const title = "Midway Utah Vacation Rentals and Park City Stays";
const description = "Midway Utah vacation rentals and Park City Mountain base stays, booked direct: Hygge House, Granary, The Lowell and Powder Room.";
const read = path => fs.readFileSync(path, "utf8");

const metadata = await pageMetadata("/properties");
for (const meta of [metadata, metadata.openGraph, metadata.twitter]) {
  assert.equal(meta.title, title);
  assert.equal(meta.description, description);
}

const expectedTitles = [
  ["/park-city", "Park City Mountain Base Vacation Rentals | Lowell and Powder Room"],
  ["/midway", "Midway Utah Vacation Rentals | Hygge House and Granary"],
  ["/properties/lowell", "The Lowell Park City Vacation Rental | 2-Bedroom, Sleeps 8"],
  ["/properties/powder-room", "Powder Room | Park City Mountain Base Studio, Sleeps 4"],
  ["/properties/hygge-house", "Hygge House | Midway, Utah Vacation Rental, Sleeps 10"],
  ["/properties/granary", "Granary | 1-Bedroom Condo in Midway Utah | Roamstead"],
  ["/", "Roamstead Collective | Wasatch Back stays in Midway & Park City"],
];
for (const [route, expected] of expectedTitles) {
  if (route.startsWith("/properties/")) {
    const { seo } = getProperty(route.split("/").at(-1));
    assert.equal(seo.title, expected);
    const generated = await pageMetadata(route);
    for (const meta of [generated, generated.openGraph, generated.twitter]) {
      assert.equal(meta.title, expected);
      assert.equal(meta.description, seo.metaDescription ?? seo.description);
    }
  } else if (route !== "/") {
    const page = read(`src/app${route}/page.tsx`);
    assert.ok(page.includes(`getPlace("${route.slice(1)}")`));
    assert.match(page, /export const metadata = placeMetadata\(place\)/);
    const hubMetadata = placeMetadata(getPlace(route.slice(1)));
    for (const meta of [hubMetadata, hubMetadata.openGraph, hubMetadata.twitter]) {
      assert.equal(meta.title, expected);
    }
  } else {
    const home = await pageMetadata("/");
    for (const meta of [home, home.openGraph, home.twitter]) assert.equal(meta.title, expected);
    assert.equal(layoutMetadata.title, expected);
  }
}
const propertyPage = read("src/app/properties/[slug]/page.tsx");
assert.equal([...propertyPage.matchAll(/title: property\.seo\.title/g)].length, 3);

// Run after the build with SEO_RENDERED_HTML=1 to check the emitted metadata.
if (process.env.SEO_RENDERED_HTML === "1") {
  const html = read(".next/server/app/properties.html");
  assert.ok(html.includes(`<title>${title}</title>`));
  assert.ok(html.includes(`<meta property="og:title" content="${title}"`));
  assert.ok(html.includes(`<meta name="twitter:title" content="${title}"`));
  const decode = text => text.replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
  for (const [route, expected] of expectedTitles) {
    const otherHtml = read(`.next/server/app${route === "/" ? "/index" : route}.html`);
    assert.equal(decode(otherHtml.match(/<title>(.*?)<\/title>/)[1]), expected, route);
  }
}
console.log("PASS: property, hub and homepage titles and social metadata");

const lowellDescription = "Nightly vacation rental at The Lowell, a 2-bedroom condo at the Park City Mountain base. Sleeps 8, steam shower, heated pool and hot tub. Book direct.";
assert.equal(getProperty("lowell").seo.metaDescription, lowellDescription);
assert.match(propertyPage, /const description = property\.seo\.metaDescription \?\? property\.seo\.description/);
assert.equal([...propertyPage.matchAll(/title: property\.seo\.title,\s+description,/g)].length, 3);
assert.equal(getProperty("lowell").hero.title, "The Lowell, Park City");
if (process.env.SEO_RENDERED_HTML === "1") {
  const html = read(".next/server/app/properties/lowell.html");
  for (const attribute of ['property="og:title"', 'name="twitter:title"']) {
    assert.ok(html.includes(`<meta ${attribute} content="${getProperty("lowell").seo.title}"`));
  }
  for (const attribute of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    assert.ok(html.includes(`<meta ${attribute} content="${lowellDescription}"`));
  }
}
