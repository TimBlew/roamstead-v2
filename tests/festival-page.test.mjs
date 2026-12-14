import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import test from "node:test";

const path = "/park-city/winter-sports-festival";
const origin = "https://www.roamstead-co.com";
const url = origin + path;
const seasonalPaths = ["/park-city/christmas-new-year", "/midway/december", "/park-city/snow-league", "/midway/january"];
const readPage = route => fs.readFileSync(`.next/server/app${route}.html`, "utf8");
const source = fs.readFileSync(`src/app${path}/page.tsx`, "utf8");
const html = readPage(path);
const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
const scripts = [...main.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
const content = main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
const copy = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

test("the festival and seasonal pages inherit the site launch gate for both robots directives", () => {
  assert.doesNotMatch(source, /\brobots\s*:/);

  // Load the built route in fresh processes because the site reads its launch settings at import time.
  const script = `
    const robots = {};
    for (const path of ${JSON.stringify([path, ...seasonalPaths])}) {
      const { default: route } = await import("./.next/server/app" + path + "/page.js");
      for (let segment = route.tree; segment; segment = segment[1].children) {
        const { layout, page } = segment[2];
        for (const [load] of [layout, page].filter(Boolean)) {
          const { metadata } = await load();
          if (metadata && "robots" in metadata) robots[path] = metadata.robots;
        }
      }
    }
    console.log(JSON.stringify(robots));
  `;
  for (const [siteUrl, approved, enabled] of [
    [origin, "true", true],
    [origin, "false", false],
    ["https://roamstead-v2.vercel.app", "true", false],
  ]) {
    const result = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
      encoding: "utf8",
      env: { ...process.env, ROAMSTEAD_SITE_URL: siteUrl, ROAMSTEAD_LAUNCH_APPROVED: approved },
    });
    assert.equal(result.status, 0, result.stderr);
    const robots = JSON.parse(result.stdout);
    for (const route of [path, ...seasonalPaths]) {
      assert.deepEqual(robots[route], { index: enabled, follow: enabled }, `${siteUrl}${route} approval=${approved}`);
    }
  }
});

test("the approved production site indexes the festival", () => {
  const sitemap = fs.readFileSync(".next/server/app/sitemap.xml.body", "utf8");
  const title = "Where to Stay for the Park City Winter Sports Festival";
  assert.equal(html.match(/<title>(.*?)<\/title>/)[1], title);
  assert.ok(html.includes(`<meta property="og:title" content="${title}"`));
  assert.ok(html.includes(`<meta name="twitter:title" content="${title}"`));
  assert.ok(sitemap.includes(`<loc>${url}</loc>`));
  assert.ok(html.includes('<meta name="robots" content="index, follow"'));
  assert.ok(html.includes(`<link rel="canonical" href="${url}"`));
  assert.ok(html.includes(`<meta property="og:url" content="${url}"`));
  assert.ok(html.includes('<meta property="og:image"'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image"'));
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.match(copy, /Where to stay for the Park City Winter Sports Festival/);
});

test("the festival schedule links to the Snow League stay guide and the official schedule", () => {
  const schedule = content.match(/<section id="schedule"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.match(schedule, /href="\/park-city\/snow-league"[^>]*>Our Snow League stay guide<\/a>/);
  assert.match(schedule, /href="https:\/\/thesnowleague\.com\/events\/s2-park-city-2027\/"[^>]*>The Snow League schedule<\/a>/);
  assert.deepEqual(seasonalPaths.filter(route => content.includes(`href="${route}"`)), ["/park-city/snow-league"]);
});

test("the festival counts both endpoints and labels January 2027 weekdays correctly", () => {
  const event = JSON.parse(scripts[0][1])["@graph"].find(node => node["@type"] === "Event");
  const elapsedDays = (Date.parse(event.endDate) - Date.parse(event.startDate)) / 86_400_000;
  assert.equal(elapsedDays + 1, 10);
  assert.doesNotMatch(source, /\b(?:nine|9)[\s-]+days?\b/i);
  assert.match(content, /<h2\b[^>]*>Ten days in Park City<\/h2>/);

  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });
  const labels = [...content.matchAll(/<dt>([^<]+)<\/dt>/g)].map(match => match[1]);
  assert.deepEqual(labels, [21, 22, 23, 26, 27, 28, 29, 30].map(day =>
    `${weekday.format(Date.UTC(2027, 0, day))} ${day}`
  ));
  assert.match(copy, /Monday, Jan 25/);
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

test("festival plans and home descriptions use the reviewed copy without payment language", () => {
  const paymentLanguage = /booking\s+partner|securely|\bpayment\b/i;
  assert.doesNotMatch(source, paymentLanguage);
  assert.doesNotMatch(html, paymentLanguage);
  const notes = content.match(/<h2[^>]*>Good to know<\/h2>([\s\S]*?)<\/section>/)[1];
  assert.equal((notes.match(/<p\b/g) ?? []).length, 3);
  assert.match(notes, /The organizers handle tickets, schedules and venue access/);
  assert.match(copy, /The community concert is free\./);
  assert.doesNotMatch(copy, /Leave the evening for the community concert/i);
  assert.ok(copy.includes("A hotel-style studio at the Park City Mountain base, with a king bed, a futon and a kitchenette."));
  assert.ok(copy.includes("A Midway base, a drive from the festival venues. Mountain views, a full kitchen and a gas fireplace."));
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
