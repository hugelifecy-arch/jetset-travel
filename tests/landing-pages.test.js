/**
 * Service landing pages (src/lib/landing-pages, Dec 2026): every page has a
 * route folder, complete copy in both locales, SERP-safe and unique
 * metadata, a sitemap date and a breadcrumb name, and only links to pages
 * that exist.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { LANDING_PAGES, LANDING_PARENTS, getLandingPage } from "../src/lib/landing-pages/index.ts";
import { PAGE_LAST_MODIFIED } from "../src/lib/page-dates.ts";
import { discoverPageRoutes } from "../src/lib/page-routes.ts";
import { resolvePathRedirect } from "../src/lib/redirects.ts";
import { MAX_TITLE_LENGTH, titleLength } from "../src/lib/seo-title.ts";
import { whatsAppTopic } from "../src/lib/whatsapp-message.ts";

const LOCALES = ["en", "ru"];
const breadcrumbSource = readFileSync(
  new URL("../src/components/seo/breadcrumb-names.ts", import.meta.url),
  "utf-8",
);
const routes = new Set(discoverPageRoutes());
const chars = (s) => [...s].length;

describe("landing pages: registry", () => {
  it("has eleven pages with unique slugs", () => {
    assert.equal(LANDING_PAGES.length, 11);
    assert.equal(new Set(LANDING_PAGES.map((p) => p.slug)).size, 11);
  });

  it("parent pages are live routes in both locales", () => {
    for (const parent of Object.values(LANDING_PARENTS)) {
      for (const locale of LOCALES) {
        assert.ok(routes.has(parent.path[locale]), `${parent.path[locale]} is not a route`);
        assert.equal(resolvePathRedirect(`/${locale}${parent.path[locale]}`), null);
      }
    }
  });
});

for (const page of LANDING_PAGES) {
  describe(`landing page /${page.slug}`, () => {
    it("has a route folder, a sitemap date and no redirect", () => {
      assert.ok(existsSync(new URL(`../src/app/[locale]/${page.slug}/page.tsx`, import.meta.url)));
      assert.ok(routes.has(`/${page.slug}`));
      assert.match(String(PAGE_LAST_MODIFIED[`/${page.slug}`]), /^\d{4}-\d{2}-\d{2}$/);
      for (const locale of LOCALES) assert.equal(resolvePathRedirect(`/${locale}/${page.slug}`), null);
    });

    it("links only to other landing pages, never to itself", () => {
      assert.ok(page.related.length >= 2);
      for (const slug of page.related) {
        assert.notEqual(slug, page.slug);
        assert.doesNotThrow(() => getLandingPage(slug));
      }
    });

    it("has one icon per service card and a page-aware WhatsApp topic", () => {
      for (const locale of LOCALES) {
        assert.equal(page.copy[locale].services.length, page.icons.length);
        assert.notEqual(whatsAppTopic(`/${locale}/${page.slug}`), "generic");
      }
    });

    for (const locale of LOCALES) {
      const copy = page.copy[locale];

      it(`${locale}: title and description fit the SERP`, () => {
        const t = titleLength(copy.metaTitle);
        assert.ok(t >= 30 && t <= MAX_TITLE_LENGTH, `title is ${t} chars: "${copy.metaTitle}"`);
        const d = chars(copy.metaDescription);
        assert.ok(d >= 110 && d <= 160, `description is ${d} chars: "${copy.metaDescription}"`);
      });

      it(`${locale}: copy is complete`, () => {
        for (const key of [
          "name", "cardText", "heroLabel", "heroTitle", "heroSubtitle", "summary", "servicesTitle",
          "factsTitle", "ctaTitle", "ctaText", "whatsapp", "schemaDescription", "serviceType",
        ]) {
          assert.ok(copy[key]?.trim(), `${key} is empty`);
        }
        assert.equal(copy.services.length, 6);
        assert.ok(copy.facts.length >= 3);
        assert.ok(copy.faqs.length >= 5);
        assert.ok(copy.keywords.length >= 4);
        for (const s of copy.services) assert.ok(s.title.trim() && s.text.trim());
        for (const f of copy.faqs) assert.ok(f.q.trim().endsWith("?") && f.a.trim());
        assert.equal(new Set(copy.faqs.map((f) => f.q)).size, copy.faqs.length);
      });

      it(`${locale}: same structure as the other locale`, () => {
        const other = page.copy[locale === "en" ? "ru" : "en"];
        assert.equal(copy.services.length, other.services.length);
        assert.equal(copy.facts.length, other.facts.length);
        assert.equal(copy.faqs.length, other.faqs.length);
      });

      it(`${locale}: Russian copy is Cyrillic, English copy is not`, () => {
        const cyrillic = /[А-Яа-яЁё]/.test(copy.heroTitle + copy.summary);
        assert.equal(cyrillic, locale === "ru");
      });

      it(`${locale}: breadcrumb name matches the page name`, () => {
        assert.ok(
          breadcrumbSource.includes(`"${page.slug}": "${copy.name}"`),
          `add "${page.slug}": "${copy.name}" to breadcrumb-names.ts (${locale})`,
        );
      });

      it(`${locale}: quotes no price`, () => {
        const text = JSON.stringify(copy);
        assert.doesNotMatch(text, /[€£$]\s?\d|\d\s?(EUR|евро)/);
      });
    }
  });
}

describe("landing pages: metadata is unique across the set", () => {
  for (const locale of LOCALES) {
    for (const key of ["metaTitle", "metaDescription", "heroTitle"]) {
      it(`${locale}: ${key}`, () => {
        const values = LANDING_PAGES.map((p) => p.copy[locale][key]);
        assert.equal(new Set(values).size, values.length);
      });
    }
  }
});
