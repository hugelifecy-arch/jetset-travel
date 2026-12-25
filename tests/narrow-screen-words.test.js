/**
 * Long Russian words must fit a 320 px wide screen.
 *
 * What this guards against: a word that is wider than its column cannot wrap.
 * "Конфиденциальность" in a heading on /ru/private made the page scroll
 * sideways on screens below 329 px, and "Удовлетворённость" on the home page
 * ran out of its card and was cut off at the edge of the screen. From 360 to
 * 393 px that word fits its card, but sat off-centre.
 *
 * There is no browser here, so the width is worked out from the longest word:
 * characters times the average width measured in Chromium, rounded up. If this
 * fails after a text change, use a smaller size below 360 px
 * (max-[360px]:text-...) or a shorter word.
 *
 * Source-level and runtime-free, like the other guards in this folder.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf-8");
const messages = {
  en: JSON.parse(read("src/messages/en.json")),
  ru: JSON.parse(read("src/messages/ru.json")),
};

const SCREEN = 320;
/** The page padding is px-4 on both sides. */
const COLUMN = SCREEN - 2 * 16;
const FONT_SIZE = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30, "4xl": 36 };

/** Average character width in em. Headings: Noto Serif, which Android shows
    when the web font comes too late; it is wider than Playfair Display (0.58). */
const HEADING_CHAR = 0.62;
/** Inter, medium weight. */
const LABEL_CHAR = 0.59;

/** The value on a screen of this width: below 360 px "max-[360px]:text-2xl" wins over "text-3xl". */
function valueAt(screen, classes, pattern) {
  const all = classes.split(/\s+/);
  const narrow = all.filter((name) => Number(name.match(/^max-\[(\d+)px\]:/)?.[1]) > screen);
  const match = [...narrow.map((name) => name.split("]:")[1]), ...all].map((name) => name.match(pattern)).find(Boolean);
  assert.ok(match, `nothing matches ${pattern} in "${classes}": update tests/narrow-screen-words.test.js`);
  return match[1];
}

const fontSize = (screen, classes) => FONT_SIZE[valueAt(screen, classes, /^text-(xs|sm|base|lg|\d?xl)$/)];
const sidePadding = (screen, classes) => 4 * Number(valueAt(screen, classes, /^px?-([\d.]+)$/));
/** One of two cards side by side, between its borders: page padding, 16 px gap, 1 px borders. */
const cardInside = (screen) => (screen - 2 * 16 - 16) / 2 - 2;

function assertFits(text, charWidth, size, column) {
  const word = text.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a));
  const width = Math.round(word.length * charWidth * size);
  assert.ok(width <= column, `"${word}" needs about ${width} px at ${size} px, its column has ${column} px`);
}

describe("words fit a 320 px wide screen", () => {
  const page = read("src/app/[locale]/private/page.tsx");
  const headings = [...page.matchAll(/<h[12] className="([^"]+)">\s*\{t\("(\w+)"\)\}/g)];

  it("reads every main heading of the private clients page", () => {
    assert.equal(headings.length, page.match(/<h[12]\b/g).length);
  });

  const trust = read("src/components/sections/TrustSection.tsx");
  const card = trust.match(/key=\{stat\.labelKey\}\s+className="([^"]+)"/)?.[1];
  const label = trust.match(/<p className="([^"]+)">\s*\{t\(stat\.labelKey\)\}/)?.[1];
  const labelKeys = [...trust.matchAll(/labelKey: "(\w+)"/g)].map((m) => m[1]);

  for (const [locale, texts] of Object.entries(messages)) {
    it(`${locale}: headings of the private clients page`, () => {
      for (const [, classes, key] of headings) {
        assertFits(texts.privatePage[key], HEADING_CHAR, fontSize(SCREEN, classes), COLUMN);
      }
    });

    it(`${locale}: labels in the figures cards on the home page`, () => {
      assert.ok(card && label && labelKeys.length === 4, "cards not found: update tests/narrow-screen-words.test.js");
      assert.match(trust, /\bgrid grid-cols-2 gap-4\b/);
      const column = cardInside(SCREEN) - 2 * sidePadding(SCREEN, card);
      for (const key of labelKeys) assertFits(texts.trust[key], LABEL_CHAR, fontSize(SCREEN, label), column);
    });
  }

  it("from 360 px up a label may be wider than its column, but is centred inside its card", () => {
    for (const { trust: texts } of Object.values(messages)) {
      for (const key of labelKeys) assertFits(texts[key], LABEL_CHAR, fontSize(360, label), cardInside(360));
    }
    assert.match(label, /(^| )flex justify-center( |$)/, "with text-center alone a wide word sticks out on the right only");
  });
});
