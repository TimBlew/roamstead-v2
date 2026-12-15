import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { seasonalPages } from "../src/data/seasonal-pages.ts";
import { seasonalMetadata } from "../src/lib/seasonal-metadata.ts";
import { seasonalPageJsonLd, parkCityCollectionJsonLd, jsonLdString } from "../src/lib/structured-data.ts";
import { getPlace } from "../src/data/places.ts";
import { getProperty } from "../src/data/properties.ts";
import { seasonalItems } from "../src/data/seasonal-items.ts";
import { isSeasonalItemVisible, seasonalHomeName } from "../src/lib/seasonal-items.ts";
import { canonical } from "../src/lib/site.ts";

const bannedNewCopy = /SuperTour|695 East|30 South 700|Unit 104|1415 Lowell|streetAddress|ski[- ]in|ski[- ]out|slopeside|open December nights|Dec(?:ember)?\s+\d|as of Nov|nights (?:may still be|are still) open|calmer|quieter December|close enough to Park City|1-night|2-night|\$\s*\d|discount|Sundance|Ice Castles|—/i;
const approvedJanuaryPages = {
  snowLeague: {
    path: "/park-city/snow-league",
    town: "Park City",
    townPath: "/park-city",
    title: "The Snow League Park City 2027, Jan 21–23 | Where to Stay",
    metaDescription: "The Snow League runs January 21 to 23, 2027 at Park City Mountain. The Lowell and Powder Room are at the base. Check dates and book direct.",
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
    title: "January in Midway, Utah 2027 | Granary Vacation Rental",
    metaDescription: "January in Midway, Utah: the Midway Winter Classic, January 22 to 23, 2027, and the Soldier Hollow JNQ, January 23 to 24. Stay at Granary.",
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
  const { layout, ...unchanged } = seasonalPages[key];
  assert.deepEqual(unchanged, page);
}
const expected = [
  [seasonalPages.parkCity, "Last-Minute Park City Christmas and New Year Rentals", "Last-minute Christmas and New Year's stays at the Park City Mountain base: Powder Room, a studio, and The Lowell, a 2-bedroom condo. Check holiday dates.", [455633, 455632]],
  [seasonalPages.midway, "Midway, Utah in December | Vacation Rentals in Town", "Midway, Utah in December: Granary, a 1-bedroom condo with a fireplace, and Hygge House, a 4-bedroom home with a sauna. Check dates and book direct.", [455631, 455635]],
  ...Object.values(approvedJanuaryPages).map(page => [page, page.title, page.metaDescription, page.sections.filter(section => section.listingId).map(section => section.listingId)]),
];
for (const [page, title, description, listingIds] of expected) {
  test(`seasonal metadata: ${page.path}`, () => {
    const metadata = seasonalMetadata(page);
    assert.equal("robots" in metadata, false, "seasonal pages inherit robots from the layout");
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
    assert.equal(webpage.description, page.description);
    assert.equal(breadcrumb["@type"], "BreadcrumbList");
    assert.deepEqual(breadcrumb.itemListElement.map(i => i.item), [canonical("/"), canonical(page.townPath), canonical(page.path)]);
    assert.deepEqual(webpage.mainEntity.itemListElement.map(i => i.item["@id"]), page.slugs.map(slug => `${canonical(`/properties/${slug}`)}#vacation-rental`));
  });
  // The exact approved FAQ is the only ski-in/ski-out language allowed.
  const copy = JSON.stringify({ ...page, faq: undefined, layout: undefined });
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
assert.doesNotMatch(component, /RoamsteadBooking/);
assert.match(component, /jsonLdString\(seasonalPageJsonLd\(page\)\)/);
assert.doesNotMatch(component, /<main\b/);
assert.match(component, /<article\b/);
assert.match(JSON.stringify(seasonalPages.parkCity), /The Lowell, also at the Park City Mountain base, is a 2-bedroom condo that sleeps 8/);
assert.match(JSON.stringify(seasonalPages.parkCity), /Sleeps 4: 1 California King and 1 full\/queen futon/);
assert.doesNotMatch(JSON.stringify(seasonalPages), /\(sleeps 2\)|You only leave to pay/);
assert.match(JSON.stringify(seasonalPages.midway), /Room for the whole group:/);
assert.match(JSON.stringify(seasonalPages.parkCity), /Pick your dates here, then finish payment securely with our booking partner/);
console.log("PASS: preserved seasonal metadata, legacy source data, sitemap, and JSON-LD");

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
const extraAddressPattern = new RegExp([
  ["909", "W Peace Tree"], ["75", "N 100 W"],
  ["2002", "Soldier Hollow"], ["2002", "Olympic Drive"],
].map(parts => parts.join(" ")).join("|"), "i");
for (const page of Object.values(approvedJanuaryPages)) {
  assert.doesNotMatch(JSON.stringify(page), bannedNewCopy);
  assert.doesNotMatch(JSON.stringify(page), extraAddressPattern);
  assert.doesNotMatch(JSON.stringify(page), /\$|open January nights|still available|inventory windows/i);
}

import { isSeasonalNoticeVisible } from "../src/lib/seasonal-notice.ts";
const notice = { showUntil: "2026-12-07" };
assert.equal(isSeasonalNoticeVisible(notice, new Date("2026-12-08T06:59:59Z")), true);
assert.equal(isSeasonalNoticeVisible(notice, new Date("2026-12-08T07:00:00Z")), false);
assert.equal(seasonalPages.midway.layout.notice, undefined, "No Park Record URL, so no strip");
assert.equal(seasonalPages.parkCity.heading, "Christmas and New Year's at the base of Park City Mountain");
assert.equal(seasonalPages.midway.heading, "December in Midway, Utah");
const datePairs = {
  parkCity: ["2026-12-19", "2027-01-01"],
  snowLeague: ["2027-01-21", "2027-01-24"],
  midwayJanuary: ["2027-01-22", "2027-01-24"],
};
// Approved dates and the expressly approved non-claim phrase are the only additions
// exempted from the existing banned-copy expression. FAQ denials are tested separately.
function checkCopy(text) {
  assert.doesNotMatch(text, /—|Santa|Deer Valley torchlight|7:30|rink is back|January 21 to 30/);
  assert.doesNotMatch(text.replace(/Dec(?:ember)?\s+\d+/g, "DATE").replaceAll("ski in the morning", "ski during the morning"), bannedNewCopy);
}
for (const [key, page] of Object.entries(seasonalPages)) {
  const { layout } = page;
  checkCopy(JSON.stringify({ ...layout, faq: undefined }));
  assert.doesNotMatch(JSON.stringify(layout), extraAddressPattern);
  assert.doesNotMatch(JSON.stringify(layout), /—|\$|open January nights|still available|inventory windows/i);
  const route = fs.readFileSync(`src/app${page.path}/page.tsx`, "utf8");
  assert.match(route, /export const revalidate = 3600/);
  for (const link of [layout.hero.primary, ...layout.homes.cards.map(card => card.button)]) {
    if (!link.href.startsWith("/book/")) continue;
    const url = new URL(link.href, "https://www.roamstead-co.com");
    if (key === "midway") { assert.equal(url.search, ""); continue; }
    assert.deepEqual([...url.searchParams.keys()], ["start", "end"]);
    const dates = [url.searchParams.get("start"), url.searchParams.get("end")];
    assert.deepEqual(dates, datePairs[key]);
    assert.ok(dates[0] < dates[1]);
    for (const date of dates) assert.equal(new Date(date).toISOString().slice(0, 10), date);
  }
  for (const image of [...layout.hero.images, ...layout.homes.cards.map(card => card.image), ...layout.signature.groups.flatMap(g => g.slots.map(s => s.image)).filter(Boolean)]) assert.ok(fs.existsSync(`public${image}`), image);
  for (const card of layout.homes.cards) assert.ok(getProperty(card.slug));
}
assert.deepEqual(seasonalPages.midwayJanuary.layout.homes.cards.map(c => c.slug), ["granary"]);
assert.doesNotMatch(JSON.stringify(seasonalPages.parkCity.layout.between), /\bbus\b/i);
assert.equal(seasonalPages.parkCity.layout.signature.groups.length, 2);
assert.equal(seasonalPages.snowLeague.layout.signature.groups.length, 4);
assert.equal(seasonalPages.midwayJanuary.layout.signature.groups[2].slots[0].time, "Sunday");
assert.equal(seasonalPages.midwayJanuary.layout.hero.images[0], "/images/about/local-by-nature.jpg");
assert.match(component, /getRelatedSeasonalItems\(\{ now, excludePath: page.path, limit: 3 \}\)/);
assert.match(component, /placement="seasonal"/);

// Verify actual built output, including exact SEO payloads, rather than source alone.
test("seasonal pages built HTML", () => {
  const now = new Date();
  const decode = text => text.replaceAll("&#x27;", "'").replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("<!-- -->", "");
  for (const page of Object.values(seasonalPages)) {
    const html = fs.readFileSync(`.next/server/app${page.path}.html`, "utf8");
    const decoded = decode(html);
    const visible = decoded.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<[^>]*>/g, " ");
    assert.equal(decode(html.match(/<title>(.*?)<\/title>/)[1]), page.title);
    assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), page.metaDescription);
    assert.equal(decode(html.match(/<h1[^>]*>(.*?)<\/h1>/)[1]), page.heading);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    assert.equal((html.match(/<main\b/g) ?? []).length, 1);
    assert.ok(decoded.includes(`rel="canonical" href="https://www.roamstead-co.com${page.path}"`));
    for (const attr of ['property="og:title"', 'name="twitter:title"']) assert.ok(decoded.includes(`${attr} content="${page.title}"`));
    for (const attr of ['property="og:description"', 'name="twitter:description"']) assert.ok(decoded.includes(`${attr} content="${page.metaDescription}"`));
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    assert.deepEqual(schemas.find(schema => schema["@graph"]?.some(node => node["@type"] === "WebPage")), JSON.parse(JSON.stringify(seasonalPageJsonLd(page)).replaceAll(new URL(canonical("/")).origin, "https://www.roamstead-co.com")));
    assert.doesNotMatch(html, /RoamsteadBooking|"listingId"|data-booking-widget/);
    assert.doesNotMatch(visible, /Santa|Deer Valley torchlight|7:30|rink is back|January 21 to 30|—/);
    for (const section of page.sections) {
      if (section.sourceHref) assert.ok(decoded.includes(`href="${section.sourceHref}" target="_blank" rel="noopener noreferrer"`));
      for (const text of section.paragraphs ?? []) if (text.includes("not affiliated")) assert.ok(visible.includes(text));
    }
    for (const card of page.layout.homes.cards) {
      assert.ok(decoded.includes(`href="${card.button.href}"`));
      assert.ok(decoded.includes(`href="/properties/${card.slug}"`));
      const stats = getProperty(card.slug).stats.slice(0, 3).map(s => s.label === "Sleeps" ? `Sleeps ${s.value}` : s.label === "Layout" ? s.value : `${s.value} ${s.label}`).join(" · ");
      assert.ok(visible.includes(stats));
    }
    assert.ok(decoded.includes(`href="${page.layout.hero.primary.href}"`));
    const main = decode(html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1]);
    let mainCopy = main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<[^>]*>/g, " ");
    for (const item of page.layout.faq) mainCopy = mainCopy.replace(item.question, "").replace(item.answer, "");
    checkCopy(mainCopy);
    assert.ok(visible.includes(page.layout.hero.dek));
    for (const group of page.layout.signature.groups) for (const slot of group.slots) {
      assert.ok(visible.includes(slot.title)); assert.ok(visible.includes(slot.body));
    }
    for (const item of page.layout.faq) { assert.ok(visible.includes(item.question)); assert.ok(visible.includes(item.answer)); }
    assert.ok(decoded.includes(`href="${page.townPath}"`));
    const content = main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    const ownContent = content.split("More this winter")[0];
    if (page.path === "/midway/january") assert.doesNotMatch(ownContent, /Hygge House/);
    const forbiddenImages = ["granary/exterior.jpg", "hygge-house/backyard-sauna.jpg", "hygge-house/exterior.jpg", "lowell/exterior.jpg", "powder-room/exterior.jpg", "powder-room/pool.jpg", "hero-mountain-optimized.jpg", "about/four-season-living.jpg"];
    for (const image of forbiddenImages) assert.ok(!content.replaceAll("%2F", "/").includes(image), `${page.path}: forbidden image ${image}`);
    const sectionStack = [];
    for (const match of content.matchAll(/<section\b[^>]*>|<\/section>/g)) {
      if (!match[0].startsWith("</")) sectionStack.push(match.index + match[0].length);
      else {
        const body = content.slice(sectionStack.pop(), match.index);
        assert.ok(body.replace(/<[^>]*>/g, "").trim() || /<(?:img|video|svg)\b/.test(body), `${page.path}: empty section`);
      }
    }
    const expectedCards = seasonalItems.filter(item => item.path !== page.path && isSeasonalItemVisible(item, now));
    assert.equal(content.includes("More this winter"), expectedCards.length > 0, page.path);
    const related = content.split("More this winter")[1] ?? "";
    const cards = [...related.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
    assert.deepEqual(cards.map(([, path]) => path).sort(), expectedCards.map(item => item.path).sort(), page.path);
    for (const [, path, card] of cards) {
      const item = seasonalItems.find(item => item.path === path);
      assert.ok(item, path);
      assert.ok(card.includes(item.homes.map(seasonalHomeName).join(" · ")), `${page.path}: homes on ${path}`);
    }
    if (page.path !== "/midway/january") assert.ok(!ownContent.replaceAll("%2F", "/").includes("about/local-by-nature.jpg"));
    if (page.path === "/park-city/snow-league") assert.equal((ownContent.match(/not affiliated/g) ?? []).length, 1);

  }
});
console.log("PASS: seasonal variants, date-prefilled links, omissions, Denver expiry and preserved SEO");
