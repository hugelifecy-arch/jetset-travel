/**
 * Cyrillic font wiring (audit 2026-12-17).
 *
 * Two bugs this guards against:
 *
 * 1. The Cyrillic faces sat AFTER the Latin brand faces in every stack, and
 *    next/font appends a metric-adjusted `local(Arial)` fallback to each
 *    Latin face. Arial has Cyrillic, so on every device that ships Arial
 *    (Windows, macOS, iOS) Russian text matched "dmSans Fallback" /
 *    "playfair Fallback" first: headings and body rendered in Arial and the
 *    Cyrillic brand fonts were never downloaded.
 * 2. Where Arial is missing (Android), the Cyrillic fonts loaded late with
 *    `font-display: swap` and reflowed the page (mobile CLS 0.123 on RU
 *    blog posts in Lighthouse).
 *
 * The fix: hand-written @font-face rules scoped by `unicode-range`, listed
 * FIRST in each stack, `font-display: optional` (never reflows), and a
 * preload of the two upright files on Russian pages only.
 * Fully static — runs in `node --test`.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const css = readFileSync(join(repoRoot, "src", "app", "globals.css"), "utf-8");
const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
const layout = readFileSync(join(repoRoot, "src", "app", "[locale]", "layout.tsx"), "utf-8");
const tailwind = readFileSync(join(repoRoot, "tailwind.config.ts"), "utf-8");

const CYRILLIC_RANGE = "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116";
const FACES = [
  { family: "Inter Cyrillic", style: "normal", file: "inter-cyrillic-wght-normal.woff2" },
  { family: "Inter Cyrillic", style: "italic", file: "inter-cyrillic-wght-italic.woff2" },
  { family: "Playfair Display Cyrillic", style: "normal", file: "playfair-display-cyrillic-wght-normal.woff2" },
  { family: "Playfair Display Cyrillic", style: "italic", file: "playfair-display-cyrillic-wght-italic.woff2" },
];

const fontFaces = [...cssNoComments.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);

function faceFor({ file }) {
  return fontFaces.find((body) => body.includes(`/fonts/${file}`));
}

describe("fonts: Cyrillic faces", () => {
  for (const face of FACES) {
    describe(`${face.family} ${face.style}`, () => {
      it("is served from /public/fonts (long-cached, preloadable by URL)", () => {
        assert.ok(existsSync(join(repoRoot, "public", "fonts", face.file)), `${face.file} missing`);
      });

      it("has an @font-face rule with the right family and style", () => {
        const body = faceFor(face);
        assert.ok(body, `no @font-face references /fonts/${face.file}`);
        assert.match(body, new RegExp(`font-family:\\s*"${face.family}"`));
        assert.match(body, new RegExp(`font-style:\\s*${face.style}`));
      });

      it("is limited to Cyrillic by unicode-range, so English pages never fetch it", () => {
        assert.ok(faceFor(face).includes(`unicode-range: ${CYRILLIC_RANGE}`));
      });

      it("uses font-display: optional, so a late font can never reflow the page", () => {
        assert.match(faceFor(face), /font-display:\s*optional/);
      });
    });
  }

  it("declares no other @font-face by hand (Latin faces stay in next/font)", () => {
    assert.equal(fontFaces.length, FACES.length);
  });
});

describe("fonts: stacks put the Cyrillic face before the Latin one", () => {
  const stacks = [...cssNoComments.matchAll(/font-family:\s*([^;]+);/g)]
    .map((m) => m[1].trim())
    .filter((value) => value.includes("var(--font-"));

  it("finds the four brand stacks in globals.css", () => assert.equal(stacks.length, 4));

  for (const [variable, family] of [
    ["--font-dm-sans", "Inter Cyrillic"],
    ["--font-dm-sans-italic", "Inter Cyrillic"],
    ["--font-playfair", "Playfair Display Cyrillic"],
    ["--font-playfair-italic", "Playfair Display Cyrillic"],
  ]) {
    it(`${family} precedes var(${variable})`, () => {
      const stack = stacks.find((value) => value.includes(`var(${variable})`));
      assert.ok(stack, `no stack uses var(${variable})`);
      assert.ok(
        stack.startsWith(`"${family}", var(${variable})`),
        `Latin face first lets its local(Arial) fallback swallow Russian text: ${stack}`,
      );
    });
  }

  it("tailwind font-sans / font-display follow the same order", () => {
    assert.match(tailwind, /sans:\s*\[\s*'"Inter Cyrillic"',\s*"var\(--font-dm-sans\)"/);
    assert.match(tailwind, /display:\s*\[\s*'"Playfair Display Cyrillic"',\s*"var\(--font-playfair\)"/);
  });
});

describe("fonts: locale layout", () => {
  it("no longer builds the Cyrillic faces through next/font", () => {
    assert.doesNotMatch(layout, /\.\.\/fonts\/[a-z-]*cyrillic/);
    assert.doesNotMatch(layout, /--font-(inter|playfair)-cyrillic/);
  });

  it("preloads the two upright Cyrillic files on Russian pages only", () => {
    const list = layout.match(/CYRILLIC_FONT_PRELOADS\s*=\s*\[([\s\S]*?)\]/);
    assert.ok(list, "expected a CYRILLIC_FONT_PRELOADS list");
    const files = [...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(files, [
      "/fonts/inter-cyrillic-wght-normal.woff2",
      "/fonts/playfair-display-cyrillic-wght-normal.woff2",
    ]);
    assert.match(
      layout,
      /if \(locale === "ru"\) \{\s*for \(const href of CYRILLIC_FONT_PRELOADS\) \{\s*preload\(href, \{ as: "font", type: "font\/woff2", crossOrigin: "anonymous" \}\);/,
      "the preload must sit inside the locale === \"ru\" branch",
    );
    const code = layout.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    assert.equal((code.match(/\bpreload\(/g) ?? []).length, 1, "no font preload outside the ru branch");
  });
});
