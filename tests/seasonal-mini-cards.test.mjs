import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { seasonalItems } from "../src/data/seasonal-items.ts";

const require = createRequire(import.meta.url);
// Transpile just this server component; empty rendering must never invoke its children.
const source = fs.readFileSync("src/components/seasonal/SeasonalMiniCards.tsx", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } }).outputText;
const exports = {};
runInNewContext(compiled, { exports, require: name => name === "react/jsx-runtime" ? require(name) : {} });
test("SeasonalMiniCards renders no markup or heading for an empty list", () => {
  assert.equal(renderToStaticMarkup(React.createElement(exports.SeasonalMiniCards, {
    items: [], headingLevel: "h2", columns: 3, placement: "properties",
  })), "");
});
test("January uses the winter photograph", () => {
  const item = seasonalItems.find(item => item.id === "midway-january");
  assert.equal(item.image, "/images/about/local-by-nature.jpg");
  assert.equal(item.imageAlt, "A photographer on a frosted stream below snowy peaks at dawn");
});
