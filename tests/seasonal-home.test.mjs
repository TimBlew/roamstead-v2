import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { SEASONAL_REVALIDATE_SECONDS } from "../src/lib/seasonal-items.ts";
const read = path => fs.readFileSync(path, "utf8");
const css = read("src/app/globals.css");
for (const token of ["--rs-ink: #1F3125", "--rs-ink-gradient:", "--rs-green-gradient:", ".rs-ink-band", ".rs-green-band", "feTurbulence", "--space-12: 96px", "#FFFCFB", "#B6C5B9", "#DCE3DE", "#C9D3CB", "#B9C4BC"]) assert.ok(css.includes(token), token);
for (const file of fs.readdirSync("src", { recursive: true, withFileTypes: true })) {
  if (file.isFile()) assert.ok(!read(`${file.parentPath ?? file.path}/${file.name}`).includes("text-[#8F7E73]"), file.name);
}
assert.equal(SEASONAL_REVALIDATE_SECONDS, 3600);
assert.match(read("src/app/page.tsx"), /export const revalidate = 3600;/);
const source = read("src/components/sections/SeasonalDates.tsx");
assert.doesNotMatch(source, /—|streetAddress|695 East|30 South 700|Unit 104|1415 Lowell|ski-in|\bdiscount\b|\bdeal\b|home away from home/i);
const approved = new Set([
  "Coming up next", "Fits:", "This winter", "Dates worth planning around", "Local note",
  "What's happening in Midway and Park City between now and late January, and which of our homes suits each one.",
  "Canyons Village and Mountain Village are separate bases of Park City Mountain. On a holiday weekend, give yourself time to cross between them.",
  "Event dates come from each organizer and can change. Each page links the official source. Cards drop off after their dates pass.",
]);
const tree = ts.createSourceFile("SeasonalDates.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function visit(node) {
  if (ts.isJsxText(node) && node.text.trim()) assert.ok(approved.has(node.text.trim()), node.text);
  ts.forEachChild(node, visit);
}
visit(tree);
assert.match(source, /getSeasonalModule\(new Date\(\)\)/);
assert.match(source, /if \(!featured\) return null/);
assert.match(source, /item\.homes\.map\(seasonalHomeName\)/);
assert.match(read("docs/booking-funnel-events.md"), /## Seasonal cards[\s\S]*seasonal_card_click/);
assert.match(read("src/components/seasonal/SeasonalCardLink.tsx"), /trackRoamsteadEvent\("seasonal_card_click", \{ target_path: path, placement \}\)/);
console.log("PASS: seasonal home tokens, copy, revalidation and event contract");
