import assert from "node:assert/strict";
import fs from "node:fs";
import { seasonalPages } from "../src/data/seasonal-pages.ts";
import { seasonalMetadata } from "../src/lib/seasonal-metadata.ts";
import { seasonalPageJsonLd, parkCityCollectionJsonLd, jsonLdString } from "../src/lib/structured-data.ts";
import { getPlace } from "../src/data/places.ts";
import { getProperty } from "../src/data/properties.ts";
import { canonical } from "../src/lib/site.ts";

const bannedNewCopy = /SuperTour|695 East|30 South 700|Unit 104|1415 Lowell|streetAddress|ski[- ]in|ski[- ]out|slopeside|open December nights|Dec(?:ember)?\s+\d|as of Nov|nights (?:may still be|are still) open|calmer|quieter December|close enough to Park City|1-night|2-night|\$\s*\d|discount|Sundance|Ice Castles|—/i;
const approvedJanuaryPages = {
  snowLeague: {
    path: "/park-city/snow-league",
    town: "Park City",
    townPath: "/park-city",
    title: "The Snow League at Park City Mountain | The Lowell",
    description: "The Snow League is scheduled for January 21 to 23, 2027 at Park City Mountain. Stay at The Lowell, a 2-bedroom condo at the base. Check dates and book direct.",
    heading: "The Snow League at Park City Mountain",
    intro: "The Snow League is scheduled for January 21 to 23, 2027 at Park City Mountain. The Lowell is a Roamstead Collective 2-bedroom condo at the Park City Mountain base. Dates are listed by the organizer and are subject to change. Confirm them on the official event page, then check dates on the calendar and book direct.",
    slugs: ["lowell"],
    image: "/images/lowell/exterior.jpg",
    sections: [
      {
        heading: "The event",
        paragraphs: [
          "The Snow League, Season Two Event Two, is scheduled for Thursday, January 21 through Saturday, January 23, 2027 at Park City Mountain in Park City, Utah.",
          "The organizer lists qualifying on January 21, quarterfinals on January 22, and semifinals and finals on January 23, in snowboard and freeski halfpipe.",
          "Roamstead Collective is not affiliated with, and is not a sponsor of, The Snow League or Park City Mountain. Event tickets, schedules, and venue access are handled by the organizer.",
        ],
        sourceLabel: "The Snow League Park City event page",
        sourceHref: "https://thesnowleague.com/events/s2-park-city-2027/",
      },
      {
        heading: "The Lowell",
        paragraphs: [
          "The Lowell is a 2-bedroom condo at the Park City Mountain base. It sleeps 8, with a steam shower and bathtub in the condo, plus the building's heated outdoor pool, hot tub, and fitness center.",
          "Check dates on the calendar, or see The Lowell.",
        ],
        listingId: 455632, slug: "lowell", cta: "Check dates at The Lowell",
      },
      {
        heading: "Booking",
        paragraphs: [
          "Pick your dates here, then finish payment securely with our booking partner.",
          "More Park City planning, including Christmas and New Year's, is on the Park City page.",
        ],
      },
    ],
    faq: [
      { question: "Are these dates final?", answer: "Dates are listed by The Snow League and are subject to change. Confirm them on the official event page before you travel." },
      { question: "Is Roamstead Collective part of the event?", answer: "No. We offer a stay at The Lowell, at the Park City Mountain base. We are not affiliated with The Snow League or Park City Mountain." },
    ],
  },
  midwayJanuary: {
    path: "/midway/january",
    town: "Midway",
    townPath: "/midway",
    title: "Midway Winter Classic and Soldier Hollow JNQ | Granary",
    description: "The Midway Winter Classic is January 22 to 23, 2027, and the Soldier Hollow JNQ is January 23 to 24. Stay at Granary in Midway. Check dates and book direct.",
    heading: "January events in Midway, Utah",
    intro: "Two public events are scheduled in Midway and nearby Heber City in late January 2027: the Midway Winter Classic and the Intermountain Division JNQ #1 Super Qualifier at Soldier Hollow. Granary is a Roamstead Collective 1-bedroom condo in Midway. Dates are listed by each organizer and are subject to change. Confirm them on the official pages, then check dates on the calendar and book direct.",
    slugs: ["granary"],
    image: "/images/granary/exterior.jpg",
    sections: [
      {
        heading: "Midway Winter Classic",
        paragraphs: [
          "The 2nd annual Midway Winter Classic Series is scheduled for January 22 and 23, 2027. The Park City Pioneers host the Breckenridge Vipers.",
          "The organizer lists a Friday, January 22 game at 7 p.m. at Black Rock Event Center in Heber City, Utah, and a Saturday, January 23 outdoor game at 2 p.m. at Midway Ice Rink in Midway, Utah.",
          "Roamstead Collective is not affiliated with, and is not a sponsor of, the Park City Pioneers, the Breckenridge Vipers, or this series. Tickets and event details are handled by the organizer.",
        ],
        sourceLabel: "Park City Pioneers Midway Winter Classic announcement",
        sourceHref: "https://www.parkcitypioneers.com/post/pioneers-set-to-host-2nd-annual-midway-winter-classic-game",
      },
      {
        heading: "Soldier Hollow JNQ #1 Super Qualifier",
        paragraphs: [
          "The Intermountain Division JNQ #1 Super Qualifier is scheduled for January 23 and 24, 2027 at Soldier Hollow Nordic Center in Midway, Utah.",
          "The organizer lists a freestyle sprint on January 23 and a classic individual start on January 24.",
          "Roamstead Collective is not affiliated with, and is not a sponsor of, Intermountain Division or Soldier Hollow. Race entry, spectator information, and venue access are handled by the organizer.",
        ],
        sourceLabel: "Intermountain Division JNQ #1 Super Qualifier page",
        sourceHref: "https://www.intermountainxc.com/new-events/2027/1/23/jnq-1-uper-qualifier",
      },
      {
        heading: "Granary",
        paragraphs: [
          "Granary is a renovated ground-floor 1-bedroom condo in Midway, with a gas fireplace, a full kitchen, mountain views, and an in-unit washer and dryer. It sleeps 4, with a king bed plus a pull-out couch, and is a walk to Midway's restaurants and shops.",
          "Check dates on the calendar, or see the Midway page for other Midway stays.",
        ],
        listingId: 455631, slug: "granary", cta: "Check dates at Granary",
      },
      {
        heading: "Soldier Hollow",
        paragraphs: ["Soldier Hollow Nordic Center is in Midway. Nordic skiing and tubing there are snow-dependent. Check the Soldier Hollow FAQ for current operating status before you go. Tickets and activities are booked with Soldier Hollow. A stay at Granary does not include admission, gear, or a reserved time."],
        sourceLabel: "Soldier Hollow FAQ",
        sourceHref: "https://utaholympiclegacy.org/faq/soldier-hollow/",
      },
      {
        heading: "January dates",
        paragraphs: [
          "Use the calendars to see which nights are open and what minimum stay applies.",
          "More Midway planning, including official links to the Soldier Hollow FAQ and the Homestead Crater page, is on the Midway page.",
        ],
      },
    ],
    faq: [
      { question: "Are these dates final?", answer: "Dates are listed by each organizer and are subject to change. Confirm them on the official event pages before you travel." },
      { question: "Is Roamstead Collective part of these events?", answer: "No. We offer a stay at Granary in Midway. We are not affiliated with the Midway Winter Classic, Intermountain Division, or Soldier Hollow." },
    ],
  },
};
for (const [key, page] of Object.entries(approvedJanuaryPages)) {
  assert.deepEqual(seasonalPages[key], page);
}
const expected = [
  [seasonalPages.parkCity, "Christmas and New Year's at Park City Mountain | Studio Stay", "Planning Christmas or New Year's in Park City? Powder Room is a studio at the Park City Mountain base, with a pool and hot tub. Check dates and book direct.", [455633, 455632]],
  [seasonalPages.midway, "Midway, Utah in December | Fireplace Condo and Family Home", "December in Midway, in the Heber Valley. Granary, a 1-bedroom condo with a fireplace, and Hygge House, a 4-bedroom home with a sauna. Check dates and book direct.", [455631, 455635]],
  ...Object.values(approvedJanuaryPages).map(page => [page, page.title, page.description, page.sections.filter(section => section.listingId).map(section => section.listingId)]),
];
for (const [page, title, description, listingIds] of expected) {
  const metadata = seasonalMetadata(page);
  for (const meta of [metadata, metadata.openGraph, metadata.twitter]) {
    assert.equal(meta.title, title);
    assert.equal(meta.description, description);
  }
  assert.equal(metadata.alternates.canonical, canonical(page.path));
  assert.equal(metadata.openGraph.url, canonical(page.path));
  assert.deepEqual(metadata.openGraph.images, [canonical(page.image)]);
  assert.deepEqual(metadata.twitter.images, [canonical(page.image)]);
  assert.equal(metadata.twitter.card, "summary_large_image");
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

const extraAddressPattern = new RegExp([
  ["909", "W Peace Tree"], ["75", "N 100 W"],
  ["2002", "Soldier Hollow"], ["2002", "Olympic Drive"],
].map(parts => parts.join(" ")).join("|"), "i");
for (const page of Object.values(approvedJanuaryPages)) {
  assert.doesNotMatch(JSON.stringify(page), bannedNewCopy);
  assert.doesNotMatch(JSON.stringify(page), extraAddressPattern);
  assert.doesNotMatch(JSON.stringify(page), /\$|open January nights|still available|inventory windows/i);
  if (process.env.SEO_RENDERED_HTML !== "1") continue;
  const html = fs.readFileSync(`.next/server/app${page.path}.html`, "utf8");
  const decode = text => text.replaceAll("&#x27;", "'").replaceAll("&amp;", "&").replaceAll("&quot;", '"');
  const visible = decode(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<[^>]*>/g, ""));
  assert.ok(visible.includes(page.heading));
  assert.ok(visible.includes(page.intro));
  assert.equal(decode(html.match(/<h1[^>]*>(.*?)<\/h1>/)[1]), page.heading);
  assert.ok(html.includes(`rel="canonical" href="https://www.roamstead-co.com${page.path}"`));
  for (const attribute of ['property="og:title"', 'name="twitter:title"']) {
    assert.ok(decode(html).includes(`${attribute} content="${page.title}"`));
  }
  for (const attribute of ['property="og:description"', 'name="twitter:description"']) {
    assert.ok(decode(html).includes(`${attribute} content="${page.description}"`));
  }
  for (const section of page.sections) {
    if (section.sourceHref) {
      assert.ok(html.includes(`href="${section.sourceHref}" target="_blank" rel="noopener noreferrer"`));
      assert.ok(visible.includes(`${section.sourceLabel} (official page)`));
    }
    if (section.listingId) assert.ok(html.replaceAll('\\"', '"').includes(`"listingId":${section.listingId},"propertySlug":"${section.slug}"`));
  }
  for (const item of page.faq) {
    assert.ok(visible.includes(item.question));
    assert.ok(visible.includes(item.answer));
  }
  assert.doesNotMatch(html, extraAddressPattern);
  assert.doesNotMatch(visible, bannedNewCopy);
  assert.doesNotMatch(visible, /\$|open January nights|still available|inventory windows/i);
  assert.ok(html.includes(`href="${page.townPath}"`));
}
assert.match(component, /the Park City page/);
assert.match(component, /section.sourceHref/);
assert.match(component, /section.sourceLabel/);
