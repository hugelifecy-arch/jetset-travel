/**
 * When a page breaks or does not exist, the visitor must still find the phone
 * number, WhatsApp and the way to the main services, in their own language.
 *
 * There is no browser here, so the test reads the source of the pages.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../src/app/sitemap.ts";

const root = join(import.meta.dirname, "..");
const read = (file) => {
  assert.ok(existsSync(join(root, file)), `${file} is missing`);
  return readFileSync(join(root, file), "utf8");
};
const EN = JSON.parse(read("src/messages/en.json"));
const RU = JSON.parse(read("src/messages/ru.json"));

describe("a page that breaks", () => {
  for (const file of ["src/app/[locale]/error.tsx", "src/app/global-error.tsx"]) {
    it(`${file}: phone, WhatsApp and a second try, in English and Russian`, () => {
      const source = read(file);
      assert.match(source, /^"use client";/);
      assert.match(source, /href="tel:\+35799478073"/);
      assert.match(source, /href="https:\/\/wa\.me\/35799478073"/);
      assert.match(source, /onClick=\{\(\) => retry\(\)\}/);
      for (const text of ["This page did not load", "Страница не загрузилась", "Try again", "Попробовать ещё раз"]) {
        assert.ok(source.includes(text), text);
      }
    });
  }

  it("comes into view when the visitor was further down the page", () => {
    assert.match(read("src/app/[locale]/error.tsx"), /useEffect\(\(\) => \{[^}]*window\.scrollTo\(0, 0\);/);
  });

  it("the page for a broken layout brings its own document", () => {
    const source = read("src/app/global-error.tsx");
    assert.match(source, /<html lang="en">/);
    assert.match(source, /<body/);
    assert.match(source, /lang="ru"/);
  });
});

describe("a page that does not exist", () => {
  const source = read("src/app/[locale]/not-found.tsx");
  const paths = [...source.matchAll(/href: `\/\$\{locale\}(\/[a-z-]+)`/g)].map((m) => m[1]);

  it("starts with the services people look for most", () => {
    assert.deepEqual(paths.slice(0, 5), [
      "/visa-services",
      "/corporate-travel",
      "/luxury-travel",
      "/labour-vfr-flights-cyprus",
      "/cruises",
    ]);
  });

  it("links only to live pages, in both languages", () => {
    const live = new Set(sitemap().map((entry) => new URL(entry.url).pathname));
    for (const path of paths) for (const locale of ["en", "ru"]) assert.ok(live.has(`/${locale}${path}`), path);
  });

  it("says what happened, and offers WhatsApp before the list", () => {
    assert.match(EN.notFound.description, /does not exist or has moved.*WhatsApp/);
    assert.match(RU.notFound.description, /Такой страницы нет.*WhatsApp/u);
    assert.ok(source.indexOf("https://wa.me/") < source.indexOf("links.map"));
  });

  // Reading the visitor's language for the title inside not-found.tsx makes
  // unknown blog addresses answer 500, so the translated title sits in the
  // catch-all page and not-found.tsx carries a fixed one.
  it("has a title of its own, not the one of the home page", () => {
    assert.match(source, /export const metadata: Metadata = \{/);
    assert.match(source, /Page not found \/ Страница не найдена/);
    assert.doesNotMatch(source, /generateMetadata/);
    assert.match(read("src/app/[locale]/[...rest]/page.tsx"), /generateMetadata[\s\S]*t\("title"\)/);
  });

  // Without this an unknown article, and an address such as /feed.xml that
  // reaches the home page template, would name the home page as its original.
  it("never names the home page as its canonical address", () => {
    assert.match(read("src/app/[locale]/[...rest]/page.tsx"), /alternates: \{\}/);
    assert.match(read("src/app/[locale]/blog/[slug]/page.tsx"), /if \(!post\) \{\s*return \{[^}]*alternates: \{\}/);
    assert.match(read("src/app/[locale]/page.tsx"), /locale !== "en" && locale !== "ru"\) \{\s*return \{[^}]*alternates: \{\}/);
  });
});
