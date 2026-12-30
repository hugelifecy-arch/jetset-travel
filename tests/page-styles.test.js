/**
 * Three situations that no normal screen shows: paper, a doubled text size and
 * a phone that is too old for the site's styles (src/app/globals.css).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const read = (file) => readFileSync(join(root, file), "utf8");
const css = read("src/app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** The content of an @-rule, up to its matching bracket. */
function block(start) {
  const from = css.indexOf(start);
  assert.notEqual(from, -1, `${start} is missing`);
  let depth = 0;
  for (let i = css.indexOf("{", from); i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(from, i);
  }
  throw new Error(`${start} is not closed`);
}

describe("on paper", () => {
  it("bars, notices and forms are not printed over the text", () => {
    const print = block("@media print");
    const hidden = print.match(/([^{}]+)\{\s*display: none !important;/)[1];
    for (const part of ["header", "footer", "form", "iframe", ".fixed"]) assert.ok(hidden.includes(part), part);
  });

  it("blocks that fade in while scrolling are visible", () => {
    assert.match(block("@media print"), /animation: none !important;[\s\S]*opacity: 1 !important;/);
  });

  it("hidden pictures and the hidden enquiry form leave no empty space", () => {
    const print = block("@media print");
    assert.match(print, /main \* \{[^}]*min-height: 0 !important;/);
    assert.match(print, /main div:has\(> img\[data-nimg="fill"\]\):not\(:has\([^)]*h1[^)]*\)\) \{\s*display: none !important;/);
  });

  it("logos stay, and rows that scroll sideways are printed in full", () => {
    const print = block("@media print");
    assert.match(print, /main img\[data-nimg="fill"\]:not\(\.object-contain\) \{/);
    assert.match(print, /:not\(:has\([^)]*\.object-contain\)\)/);
    assert.match(print, /main \.overflow-x-auto \{\s*flex-wrap: wrap;\s*overflow: visible !important;/);
  });

  it("figures that count up while scrolling are printed with their full value", () => {
    const page = read("src/app/[locale]/cruises/CruisesContent.tsx");
    assert.match(page, /className="print:hidden"[\s\S]{0,120}\{count\}[\s\S]{0,120}className="hidden print:inline">\{target\}/);
  });

  it("address and phone are at the end, in the language of the page", () => {
    const print = block("@media print");
    assert.match(print, /main::after[\s\S]*26A Agapinoros, 8049 Paphos[^"]*\+357 99 478 073/);
    assert.match(print, /:lang\(ru\) main::after[\s\S]*Агапинорос 26А, 8049 Пафос[^"]*\+357 99 478 073/u);
  });
});

describe("with the text size doubled on a phone", () => {
  it("long words break instead of widening the page", () => {
    assert.match(block("@media (max-width: 16rem)"), /overflow-wrap: anywhere;/);
  });

  it("cards wrap instead of splitting words into columns, tables scroll as before", () => {
    const large = block("@media (max-width: 16rem)");
    assert.match(large, /main :is\(\.flex, \.inline-flex\)[^{]*\{\s*flex-wrap: wrap;/);
    assert.match(large, /table \{\s*overflow-wrap: normal;\s*hyphens: manual;/);
  });

  it("the map box grows with its text", () => {
    assert.match(read("src/app/[locale]/contact/OfficeMap.tsx"), /relative flex min-h-\[400px\]/);
  });
});

describe("on a very old phone", () => {
  // iOS 15 is the last system of the iPhone 6s and 7. Older targets make the
  // build add every language of the form library (zod), 53 KB more to load.
  it("the scripts are built for browsers from autumn 2021 on, not older", () => {
    assert.deepEqual(JSON.parse(read("package.json")).browserslist, [
      "chrome 94",
      "edge 94",
      "firefox 93",
      "safari 15",
      "ios_saf 15",
    ]);
  });

  // Safari reads (?<=…) and (?<!…) only from 16.4; before that the whole script
  // file fails, and no build setting translates it.
  it("no component uses a look-behind pattern", () => {
    const files = readdirSync(join(root, "src"), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
      .map((entry) => join(entry.parentPath, entry.name));
    assert.deepEqual(files.filter((file) => /\(\?<[=!]/.test(readFileSync(file, "utf8"))), []);
  });

  it("a page without its design is still readable", () => {
    assert.match(read("src/app/[locale]/layout.tsx"), /"CSSLayerBlockRule" in window[^']*data-old-browser/);
    assert.match(css, /html\[data-old-browser\] body \{/);
    assert.match(css, /html\[data-old-browser\] \[aria-hidden="true"\]:not\(svg, svg \*\) \{\s*display: none !important;/);
  });
});
