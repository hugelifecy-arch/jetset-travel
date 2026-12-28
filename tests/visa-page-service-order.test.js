/**
 * Content-order regression test for the visa services page.
 *
 * On 18 December 2026 the owner asked for Schengen visas to be listed last on
 * /visa-services: the service stays, but UK and US visas lead. This test fails
 * if the Schengen entry moves back ahead of the others in the "Visa Types We
 * Assist With" list, the "Popular Visa Destinations" cards or the FAQ, or if
 * the page's opening copy names Schengen before UK and US visas.
 *
 * It does not guard the link to the Schengen hub; tests/seo-link-graph.test.js
 * does that.
 *
 * Source-level and runtime-free, like the other guards in this folder.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

const pageSrc = fs.readFileSync(
  path.join(ROOT, "src", "app", "[locale]", "visa-services", "page.tsx"),
  "utf-8",
);

/** The source text of `const <name> = [ ... ];` in the page file. */
function arrayLiteral(name) {
  const start = pageSrc.indexOf(`const ${name} = [`);
  assert.notEqual(start, -1, `const ${name} not found in the visa page`);
  const end = pageSrc.indexOf("\n  ];", start);
  assert.notEqual(end, -1, `end of const ${name} not found`);
  return pageSrc.slice(start, end);
}

/** Message keys used through t("...") in a piece of source, in order. */
function keysIn(src) {
  return [...src.matchAll(/t\("([A-Za-z0-9]+)"\)/g)].map((m) => m[1]);
}

describe("visa services page: Schengen is listed last", () => {
  it("visa types end with the Schengen entry", () => {
    const titles = keysIn(arrayLiteral("visaTypes")).filter((k) =>
      k.endsWith("VisaTitle"),
    );
    assert.ok(titles.length >= 2, "expected several visa types");
    assert.equal(
      titles.at(-1),
      "schengenVisaTitle",
      `Schengen must be the last visa type; order is ${titles.join(", ")}`,
    );
    assert.deepEqual(
      titles.slice(0, 2),
      ["ukVisaTitle", "usVisaTitle"],
      "UK and US visas lead the visa types list",
    );
  });

  it("destination cards end with the Schengen card", () => {
    const countries = keysIn(arrayLiteral("visaCards")).filter(
      (k) => !k.endsWith("Time"),
    );
    assert.ok(countries.length >= 2, "expected several destination cards");
    assert.equal(
      countries.at(-1),
      "schengen",
      `Schengen must be the last destination card; order is ${countries.join(", ")}`,
    );
  });

  it("the Schengen question is the last FAQ entry", () => {
    const questions = keysIn(arrayLiteral("faqs")).filter((k) =>
      /^faq\d+Q$/.test(k),
    );
    // faq1 is the Schengen question in both message files (checked below).
    assert.equal(
      questions.at(-1),
      "faq1Q",
      `the Schengen question (faq1) must be last; order is ${questions.join(", ")}`,
    );
  });

  for (const locale of ["en", "ru"]) {
    const messages = JSON.parse(
      fs.readFileSync(
        path.join(ROOT, "src", "messages", `${locale}.json`),
        "utf-8",
      ),
    ).visaPage;
    const schengen = locale === "ru" ? /шенген/i : /schengen/i;
    const uk = locale === "ru" ? /британ/i : /\bUK\b/;
    const us = locale === "ru" ? /американ|США/i : /\bUS\b/;

    it(`${locale}: faq1 is the Schengen question, and no other FAQ is`, () => {
      assert.match(messages.faq1Q, schengen);
      for (const n of [2, 3, 4, 5, 6, 7]) {
        assert.doesNotMatch(messages[`faq${n}Q`], schengen);
      }
    });

    for (const key of ["heroSubtitle", "introP2"]) {
      it(`${locale}: ${key} names UK and US visas before Schengen`, () => {
        const text = messages[key];
        const at = (re) => text.search(re);
        assert.notEqual(at(schengen), -1, `${key} still mentions Schengen`);
        assert.notEqual(at(uk), -1, `${key} mentions UK visas`);
        assert.notEqual(at(us), -1, `${key} mentions US visas`);
        assert.ok(
          at(uk) < at(schengen) && at(us) < at(schengen),
          `${key} must name UK and US visas before Schengen: "${text}"`,
        );
      });
    }
  }
});
