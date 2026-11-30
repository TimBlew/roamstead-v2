import assert from "node:assert/strict";
import fs from "node:fs";
import { seasonalPages } from "../src/data/seasonal-pages.ts";
import { seasonalMetadata } from "../src/lib/seasonal-metadata.ts";
import { seasonalPageJsonLd, parkCityCollectionJsonLd, jsonLdString } from "../src/lib/structured-data.ts";
import { getPlace } from "../src/data/places.ts";
import { getProperty } from "../src/data/properties.ts";
import { canonical } from "../src/lib/site.ts";

const bannedNewCopy = /SuperTour|695 East|30 South 700|Unit 104|1415 Lowell|streetAddress|ski[- ]in|ski[- ]out|slopeside|open December nights|Dec(?:ember)?\s+\d|as of Nov|nights (?:may still be|are still) open|calmer|quieter December|close enough to Park City|1-night|2-night|\$\s*\d|discount|Sundance|Ice Castles|—/i;
const expected = [
  [seasonalPages.parkCity, "Christmas and New Year's at Park City Mountain | Studio Stay", "Planning Christmas or New Year's in Park City? Powder Room is a studio at the Park City Mountain base, with a pool and hot tub. Check dates and book direct.", [455633, 455632]],
  [seasonalPages.midway, "Midway, Utah in December | Fireplace Condo and Family Home", "December in Midway, in the Heber Valley. Granary, a 1-bedroom condo with a fireplace, and Hygge House, a 4-bedroom home with a sauna. Check dates and book direct.", [455631, 455635]],
];
for (const [page, title, description, listingIds] of expected) {
  const metadata = seasonalMetadata(page);
  for (const meta of [metadata, metadata.openGraph, metadata.twitter]) {
    assert.equal(meta.title, title);
    assert.equal(meta.description, description);
  }
  assert.equal(metadata.alternates.canonical, canonical(page.path));
  assert.ok(fs.readFileSync("src/app/sitemap.ts", "utf8").includes(`"${page.path}"`));
  const route = fs.readFileSync(`src/app${page.path}/page.tsx`, "utf8");
  assert.match(route, /seasonalMetadata\(page\)/);
  assert.match(route, /<SeasonalPage page=\{page\}/);
  assert.deepEqual(page.sections.filter(s => s.listingId).map(s => s.listingId), listingIds);
  const schema = JSON.parse(jsonLdString(seasonalPageJsonLd(page)));
  const [webpage, breadcrumb] = schema["@graph"];
  assert.equal(webpage["@type"], "WebPage");
  assert.equal(breadcrumb["@type"], "BreadcrumbList");
  assert.deepEqual(breadcrumb.itemListElement.map(i => i.item), [canonical("/"), canonical(page.townPath), canonical(page.path)]);
  assert.deepEqual(webpage.mainEntity.itemListElement.map(i => i.item["@id"]), page.slugs.map(slug => `${canonical(`/properties/${slug}`)}#vacation-rental`));
  // The exact approved FAQ is the only ski-in/ski-out language allowed.
  const copy = JSON.stringify({ ...page, faq: undefined });
  assert.doesNotMatch(copy, bannedNewCopy);
  assert.doesNotMatch(copy, /ski[- ]in|ski[- ]out|slopeside|open December nights|Dec(?:ember)?\s+\d|as of Nov|nights (?:may still be|are still) open|calmer|quieter December|close enough to Park City|1-night|2-night|\$\d|discount|Sundance|Ice Castles|—/i);
}
assert.deepEqual(seasonalPages.parkCity.faq[0], { question: "Is it ski-in, ski-out?", answer: "Powder Room is at the Park City Mountain Resort base, steps from the snow. We do not describe it as ski-in or ski-out." });
const collection = JSON.parse(jsonLdString(parkCityCollectionJsonLd(getPlace("park-city"))));
assert.equal(collection["@type"], "CollectionPage");
assert.equal(collection.dateModified, undefined);
assert.deepEqual(collection.mainEntity.itemListElement.map(i => i.item["@id"]), ["lowell", "powder-room"].map(slug => `${canonical(`/properties/${slug}`)}#vacation-rental`));
assert.ok(collection.mainEntity.itemListElement.every(i => i.image.startsWith("https://")));
const component = fs.readFileSync("src/components/seasonal/SeasonalPage.tsx", "utf8");
assert.match(component, /RoamsteadBooking listingId=\{section.listingId\} propertySlug=\{section.slug\}/);
assert.match(component, /jsonLdString\(seasonalPageJsonLd\(page\)\)/);
assert.doesNotMatch(component, /<main\b/);
assert.match(component, /<article\b/);
assert.match(JSON.stringify(seasonalPages.parkCity), /The Lowell, also at the Park City Mountain base, is a 2-bedroom condo that sleeps 8/);
assert.match(JSON.stringify(seasonalPages.parkCity), /Sleeps 4: 1 California King and 1 full\/queen futon/);
assert.doesNotMatch(JSON.stringify(seasonalPages), /same building|\(sleeps 2\)|You only leave to pay/);
assert.match(JSON.stringify(seasonalPages.midway), /Room for the whole group:/);
assert.match(JSON.stringify(seasonalPages.parkCity), /Pick your dates here, then finish payment securely with our booking partner/);
console.log("PASS: seasonal metadata, copy, calendars, sitemap, and JSON-LD");

// Run after npm run build with SEO_RENDERED_HTML=1 to inspect Next's output.
if (process.env.SEO_RENDERED_HTML === "1") {
  const decode = text => text.replaceAll("&#x27;", "'").replaceAll("&amp;", "&").replaceAll("&quot;", '"');
  for (const [page] of expected) {
    const html = fs.readFileSync(`.next/server/app${page.path}.html`, "utf8");
    assert.equal(decode(html.match(/<title>(.*?)<\/title>/)[1]), page.title);
    assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), page.description);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    assert.equal((html.match(/<main\b/g) ?? []).length, 1);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(match => JSON.parse(match[1]));
    assert.ok(schemas.some(schema => schema["@graph"]?.some(node => node["@type"] === "WebPage")));
    for (const section of page.sections.filter(section => section.cta)) assert.ok(html.includes(`href="/properties/${section.slug}"`));
  }
}

assert.ok(seasonalPages.parkCity.sections.find(section => section.heading === "What your days can look like").paragraphs.includes("Park City Mountain is at the base, and Deer Valley is the town's other ski resort."));

assert.equal(seasonalPages.midway.intro, "Midway is a mountain town in Utah's Heber Valley. Two Roamstead Collective stays are here: Granary, a 1-bedroom condo, and Hygge House, a 4-bedroom home. Check December dates on the calendars and book direct.");
for (const heading of ["Midway and the Heber Valley", "Soldier Hollow", "Homestead Crater"]) {
  assert.ok(seasonalPages.midway.sections.some(section => section.heading === heading));
}
for (const slug of ["hygge-house", "granary"]) {
  const paragraphs = getProperty(slug).location.paragraphs.slice(1);
  assert.equal(paragraphs.length, 2);
  assert.match(paragraphs[0], /^Soldier Hollow Nordic Center is in Midway\./);
  assert.match(paragraphs[1], /^The Crater is at Homestead in Midway\./);
  assert.match(paragraphs[0], /A stay here does not include admission, gear, or a reserved time\./);
  assert.match(paragraphs[1], /closed for renovations in April and May 2027/);
  assert.doesNotMatch(JSON.stringify(paragraphs), bannedNewCopy);
  const seasonal = seasonalPages.midway.sections.flatMap(section => section.paragraphs ?? []);
  for (const paragraph of paragraphs) assert.ok(seasonal.includes(paragraph.replace("A stay here", "A stay at Hygge House or Granary")));
}
assert.doesNotMatch(JSON.stringify(getPlace("midway")), /SuperTour/i);
const home = fs.readFileSync("src/app/page.tsx", "utf8");
assert.doesNotMatch(home, bannedNewCopy);
assert.match(component, /The Lowell\|the Midway page/);
assert.match(component, /"\/midway"/);
if (process.env.SEO_RENDERED_HTML === "1") {
  const html = fs.readFileSync(".next/server/app/midway/december.html", "utf8");
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)[1]
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<[^>]*>/g, " ");
  const words = article.trim().split(/\s+/).length;
  assert.ok(words >= 450, `December article has ${words} words; expected at least 450`);
  assert.doesNotMatch(article, bannedNewCopy);
  assert.ok(html.includes('href="/midway"'));
  assert.match(html, /<h1[^>]*>December in Midway, Utah<\/h1>/);
  console.log(`PASS: December article has ${words} visible words`);
}
