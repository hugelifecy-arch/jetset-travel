/**
 * Entry rules named on the visa services page.
 *
 * The paragraph above the destination cards on /visa-services
 * (visaPage.destSubtitle) tells EU citizens which trips need no visa. The rules
 * have end dates and exceptions, and the English and Russian texts are edited
 * by hand. This test keeps the two languages in step and fails if a rule goes
 * missing or an outdated one comes back.
 *
 * Rules as of 25 December 2026. When a rule or its wording changes, update
 * RULES and both message files together:
 *   - China: no visa for stays of up to 30 days until 31 December 2028, for
 *     citizens of all EU countries except Czechia and Lithuania.
 *   - USA: Cyprus, Bulgaria and Romania are the only EU countries outside the
 *     Visa Waiver Program; citizens of the others can usually use ESTA for
 *     stays of up to 90 days.
 *   - UK: Irish citizens need no ETA. The section "UK Visa" higher up on the
 *     page (visaPage.ukVisaDesc) and the card of the UK ETA article further
 *     down (the description in the article's frontmatter) say so too.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPublishedPosts } from "../src/lib/blog.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

/**
 * What a text has to say about each country, per language. The first pattern
 * finds the sentences about the country; each of them must match all the others.
 */
const RULES = {
  en: {
    China: [/\bChina\b/, /31 December 2028/, /30 days/, /except Czech and Lithuanian/],
    "the USA": [/United States/, /Cyprus, Bulgaria and Romania need a visa/, /\bESTA\b/, /90 days/],
    "the UK": [/\bETA\b/, /Irish citizens need none/],
  },
  ru: {
    China: [/Кита[йея]/, /31 декабря 2028 года/, /30 дней/, /кроме Чехии и Литвы/],
    "the USA": [/США/, /Кипра, Болгарии и Румынии нужна виза/, /\bESTA\b/, /90 дней/],
    "the UK": [/\bETA\b/, /гражданам Ирландии не требуется/],
  },
};

/** The UK ETA article in each language, and how its short summary names the exception. */
const UK_ETA_ARTICLE = {
  en: { slug: "uk-eta-cyprus-residents", patterns: [/\bETA\b/, /except Irish/] },
  ru: { slug: "eta-velikobritaniya-dlya-zhitelej-kipra", patterns: [/\bETA\b/, /кроме Ирландии/] },
};

function assertRule(source, text, [country, ...facts]) {
  const sentences = text.split(/(?<=\.)\s+/).filter((sentence) => country.test(sentence));
  const missing = facts.filter((fact) => !sentences.every((s) => fact.test(s)));
  assert.ok(
    sentences.length > 0 && missing.length === 0,
    `${source}: ${missing.join(", ") || country} not found in "${sentences.join(" ") || text}". ` +
      "If the rule or its wording has changed on purpose, update this test and both languages.",
  );
}

for (const [locale, rules] of Object.entries(RULES)) {
  const file = `src/messages/${locale}.json`;
  const { visaPage } = JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf-8"));

  describe(`visa services page: entry rules (${locale})`, () => {
    for (const [country, patterns] of Object.entries(rules)) {
      it(`the paragraph above the cards gives the complete rule for ${country}`, () => {
        assertRule(`${file}, visaPage.destSubtitle`, visaPage.destSubtitle, patterns);
      });
    }

    it('the section "UK Visa" names the same exception from the ETA', () => {
      assertRule(`${file}, visaPage.ukVisaDesc`, visaPage.ukVisaDesc, rules["the UK"]);
    });

    it("the card of the UK ETA article names it as well", () => {
      const { slug, patterns } = UK_ETA_ARTICLE[locale];
      const { frontmatter } = getPublishedPosts(locale).find((post) => post.frontmatter.slug === slug);
      assertRule(`content/blog/${slug}.md, description`, frontmatter.description, patterns);
    });
  });
}
