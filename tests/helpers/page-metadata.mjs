import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as places from "../../src/data/places.ts";
import * as properties from "../../src/data/properties.ts";
import * as seasonalPages from "../../src/data/seasonal-pages.ts";
import * as seasonalMetadata from "../../src/lib/seasonal-metadata.ts";
import * as site from "../../src/lib/site.ts";

// Run the route's metadata exports with the real data and helpers, without rendering React.
const imports = {
  "@/data/places": places,
  "@/data/properties": properties,
  "@/data/seasonal-pages": seasonalPages,
  "@/lib/seasonal-metadata": seasonalMetadata,
  "@/lib/site": site,
};

function loadPage(fileName) {
  const { outputText } = ts.transpileModule(fs.readFileSync(fileName, "utf8"), {
    fileName,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: id => imports[id] ?? {} }, { filename: fileName });
  return exports;
}

const propertyPage = loadPage("src/app/properties/[slug]/page.tsx");

export function pageMetadata(path) {
  if (path.startsWith("/properties/")) {
    const slug = path.slice("/properties/".length);
    return propertyPage.generateMetadata({ params: Promise.resolve({ slug }) });
  }
  return loadPage(`src/app${path}/page.tsx`).metadata;
}

export const layoutMetadata = loadPage("src/app/layout.tsx").metadata;
