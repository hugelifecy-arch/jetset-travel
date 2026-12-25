/**
 * The header bar must fit the screen at every width, in English and Russian.
 *
 * What this guards against: the full bar (menu links, phone number, language
 * switch, gold button) was shown from 768 px, but on one line it needs about
 * 970 px in English, 1068 px on the English /private page (longer button) and
 * 1114 px in Russian. On tablets held upright the page slid sideways, the
 * button was cut off and the phone number broke over several lines.
 *
 * There is no browser here, so the width is worked out from the labels the bar
 * really shows: 0.6em per character plus its fixed parts. That lands slightly
 * above what Chromium measures (1141 instead of 1114 px in Russian), so the
 * test fails a little early rather than too late. If it fails after a menu item
 * or a longer label was added, shorten the bar or show it from a wider screen.
 *
 * Source-level and runtime-free, like the other guards in this folder.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const read = (...parts) => readFileSync(join(repoRoot, ...parts), "utf-8");

const header = read("src", "components", "layout", "HeaderClient.tsx");
const bottomBar = read("src", "components", "layout", "MobileActionBar.tsx");
const floatingButtons = read("src", "components", "layout", "WhatsAppButton.tsx");
const labels = {
  en: JSON.parse(read("src", "messages", "en.json")).nav,
  ru: JSON.parse(read("src", "messages", "ru.json")).nav,
};

/** Tailwind's own breakpoints in px (the last test checks they are not changed). */
const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 };

/** A breakpoint counts the scrollbar, the page does not get to use it. */
const SCROLLBAR = 17;

/** Fixed parts of the bar in px, from the classes in HeaderClient.tsx. */
const PAGE_PADDING = 64;
const LOGO = 133;
const LINK_PADDING = 24;
const LINK_GAP = 4;
const SERVICES_ARROW = 18;
/** Phone icon, separators, globe, EN | RU, gaps and the button's padding. */
const CONTACT_BLOCK = 186;
const HAMBURGER = 52;

const textWidth = (text, fontSize) => text.length * 0.6 * fontSize;

/** First capture of `pattern`, or a failure that says what is missing. */
function find(source, pattern, what) {
  const match = source.match(pattern);
  assert.ok(match, `${what} not found: update the patterns in tests/header-fit.test.js`);
  return match[1];
}

/** Width in px from which a "hidden xl:flex" element is shown. */
function shownFrom(classes) {
  const name = find(classes, /\bhidden (\w+):flex\b/, `"hidden <breakpoint>:flex" in "${classes}"`);
  assert.ok(name in BREAKPOINTS, `unknown breakpoint "${name}"`);
  return BREAKPOINTS[name];
}

/** Width in px from which an "xl:hidden" element is gone. */
function hiddenFrom(classes) {
  const name = find(classes, /(?:^| )(\w+):hidden\b/, `"<breakpoint>:hidden" in "${classes}"`);
  assert.ok(name in BREAKPOINTS, `unknown breakpoint "${name}"`);
  return BREAKPOINTS[name];
}

const keysIn = (source) => [...source.matchAll(/\bt\("(\w+)"\)/g)].map((m) => m[1]);

// The menu links of the full bar: the first <nav> in the file.
const menuFrom = shownFrom(find(header, /<nav className="([^"]+)"/, "the menu links"));
const menuKeys = [
  ...keysIn(header.slice(header.indexOf("<nav className="), header.indexOf("</nav>"))),
  ...[...find(header, /const topLevelLinks = \[([\s\S]*?)\]/, "topLevelLinks").matchAll(/key: "(\w+)"/g)].map(
    (m) => m[1],
  ),
];

// Phone number, language switch and gold button.
const contactFrom = shownFrom(
  find(header, /<div className="([^"]+)">\s*<a\s+href="tel:/, "the block with the phone number"),
);
const phoneNumber = find(header, /<span>(\+[\d ]+)<\/span>/, "the phone number");
const buttonKeys = keysIn(find(header, /const ctaLabel = ([^;]+);/, "the gold button's label"));

const hamburgerUntil = hiddenFrom(
  find(header, /<div className="([^"]+)">\s*<button\s+ref=\{mobileToggleRef\}/, "the hamburger button"),
);
const hamburgerMenuUntil = hiddenFrom(
  find(header, /id="mobile-navigation"\s+className="([^"]+)"/, "the hamburger menu"),
);

const contactWidth = (nav, buttonKey) =>
  CONTACT_BLOCK + textWidth(phoneNumber, 12) + textWidth(nav[buttonKey], 14);

function menuWidth(nav) {
  const links = menuKeys.map((key) => textWidth(nav[key], 14) + LINK_PADDING);
  return links.reduce((sum, width) => sum + width, SERVICES_ARROW + LINK_GAP * (links.length - 1));
}

function assertFits(width, from, what) {
  const needed = Math.round(width) + SCROLLBAR;
  assert.ok(
    needed <= from,
    `${what} needs a screen of about ${needed} px (scrollbar included), but is shown from ${from} px`,
  );
}

describe("header bar fits the screen", () => {
  it("reads the labels the bar really shows", () => {
    assert.deepEqual([...menuKeys].sort(), ["about", "blog", "contact", "privateClients", "services"]);
    assert.deepEqual([...buttonKeys].sort(), ["getQuote", "requestIntroduction"]);
  });

  for (const [locale, nav] of Object.entries(labels)) {
    for (const buttonKey of buttonKeys) {
      it(`${locale}, button "${nav[buttonKey]}": the full bar is only shown where it fits`, () => {
        assertFits(PAGE_PADDING + LOGO + menuWidth(nav) + contactWidth(nav, buttonKey), menuFrom, "the full bar");
      });

      it(`${locale}, button "${nav[buttonKey]}": the short bar beside the hamburger fits too`, () => {
        assertFits(PAGE_PADDING + LOGO + contactWidth(nav, buttonKey) + HAMBURGER, contactFrom, "the short bar");
      });
    }
  }
});

describe("header bar: nothing goes missing or overlaps between the switch widths", () => {
  it("the hamburger button and its menu stay until the menu links are shown", () => {
    assert.equal(hamburgerUntil, menuFrom);
    assert.equal(hamburgerMenuUntil, menuFrom);
  });

  it("the bottom Call / WhatsApp bar stays until the header shows the phone number", () => {
    const bottomBarUntil = hiddenFrom(find(bottomBar, /className="(fixed [^"]*)"/, "the bottom bar"));
    assert.equal(bottomBarUntil, contactFrom);
  });

  it("the floating buttons replace the bottom bar and lie under the header and its open menu", () => {
    const layer = (classes) => Number(find(classes, /(?:^| )z-(\d+)\b/, `"z-<number>" in "${classes}"`));
    const headerLayer = layer(find(header, /<header\s+className=\{`([^`$]+)/, "the header"));
    const buttons = [...floatingButtons.matchAll(/className="([^"]*\bfixed\b[^"]*)"/g)].map((m) => m[1]);
    assert.equal(buttons.length, 2, "expected the WhatsApp and the Telegram button");
    for (const classes of buttons) {
      assert.equal(shownFrom(classes), contactFrom);
      assert.ok(
        layer(classes) < headerLayer,
        "a floating button would cover the hamburger button on a low screen, or the last items of its menu",
      );
    }
  });

  // Around a tap the browser also reports the mouse leaving, which closed the
  // list again right after the tap had opened it.
  it("the Services list opens and closes by hovering for a mouse only, so a tap is not undone", () => {
    assert.doesNotMatch(header, /\bonMouse(Enter|Leave|Over|Out)=/);
    for (const name of ["handlePointerEnter", "handlePointerLeave"]) {
      const start = header.indexOf(`const ${name} = `);
      assert.ok(start > 0 && header.includes(`={${name}}`), `${name} not found`);
      assert.match(header.slice(start, header.indexOf("};", start)), /if \(e\.pointerType !== "mouse"\) return;/);
    }
  });

  it("Tailwind's breakpoints are the default ones, as assumed above", () => {
    assert.doesNotMatch(read("src", "app", "globals.css"), /--breakpoint-/);
    assert.doesNotMatch(read("tailwind.config.ts"), /\bscreens\b/);
  });
});
