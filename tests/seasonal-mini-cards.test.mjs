import { SEASONAL_CONTENT_ENABLED } from "../src/lib/feature-flags.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { seasonalItems } from "../src/data/seasonal-items.ts";
import { seasonalHomeName } from "../src/lib/seasonal-items.ts";

const require = createRequire(import.meta.url);
// Render the real server component with lightweight image, link, and CSS adapters.
const source = fs.readFileSync("src/components/seasonal/SeasonalMiniCards.tsx", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } }).outputText;
const exports = {};
runInNewContext(compiled, { exports, require: name => {
  if (name === "react/jsx-runtime") return require(name);
  if (name === "@/lib/feature-flags") return { SEASONAL_CONTENT_ENABLED };
  if (name === "@/lib/seasonal-items") return { seasonalHomeName };
  if (name === "next/image") return { default: props => React.createElement("img", props) };
  if (name === "./SeasonalCardLink") return {
    SeasonalCardLink: ({ path, children, className }) => React.createElement("a", { href: path, className }, children),
  };
  if (name === "./SeasonalMiniCards.module.css") return { default: { homes: "homes" } };
  throw new Error(`Unexpected component import: ${name}`);
} });
test("SeasonalMiniCards renders no markup or heading for an empty list", () => {
  assert.equal(renderToStaticMarkup(React.createElement(exports.SeasonalMiniCards, {
    items: [], headingLevel: "h2", columns: 3, placement: "properties",
  })), "");
});
test("mini card home lists omit town suffixes", { skip: !SEASONAL_CONTENT_ENABLED && "Seasonal content is disabled by SEASONAL_CONTENT_ENABLED" }, () => {
  const html = renderToStaticMarkup(React.createElement(exports.SeasonalMiniCards, {
    items: seasonalItems, headingLevel: "h2", columns: 3, placement: "properties",
  }));
  const homeLists = [...html.matchAll(/<p class="homes">([^<]*)<\/p>/g)].map(match => match[1]);
  assert.equal(homeLists.length, seasonalItems.length);
  for (const homes of homeLists) {
    assert.doesNotMatch(homes, /, (?:Park City|Midway)/);
  }
  assert.ok(homeLists.some(homes => homes.split(" · ").includes("The Lowell")));
});
test("January uses the winter photograph", () => {
  const item = seasonalItems.find(item => item.id === "midway-january");
  assert.equal(item.image, "/images/about/local-by-nature.jpg");
  assert.equal(item.imageAlt, "A photographer on a frosted stream below snowy peaks at dawn");
});
test("mini cards use each item's image and alt text in every placement", { skip: !SEASONAL_CONTENT_ENABLED && "Seasonal content is disabled by SEASONAL_CONTENT_ENABLED" }, () => {
  for (const placement of ["home_featured", "home_list", "properties", "property", "place", "seasonal"]) {
    for (const item of seasonalItems) {
      const html = renderToStaticMarkup(React.createElement(exports.SeasonalMiniCards, {
        items: [item], headingLevel: "h2", columns: 3, placement,
      }));
      const image = html.match(/<img\b[^>]*>/)[0];
      assert.ok(image.includes(`src="${item.image}"`), `${placement}: ${item.id} image`);
      assert.ok(image.includes(`alt="${item.imageAlt}"`), `${placement}: ${item.id} alt`);
    }
  }
});

test("disabled mini cards render nothing even with populated items", { skip: SEASONAL_CONTENT_ENABLED }, () => {
  assert.equal(renderToStaticMarkup(React.createElement(exports.SeasonalMiniCards, {
    items: seasonalItems, headingLevel: "h2", columns: 3, placement: "properties",
  })), "");
});
