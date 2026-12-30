/**
 * Blog search (src/lib/blog-search.ts) on the real articles.
 *
 * The box used to look for the exact phrase, so "UK visa" and "St Moritz"
 * found nothing although both articles exist.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getPublishedPosts } from "../src/lib/blog.ts";
import { matchesSearch } from "../src/lib/blog-search.ts";

const find = (locale, query) =>
  getPublishedPosts(locale)
    .filter(({ frontmatter: { title, description, tags } }) => matchesSearch(query, [title, description, ...tags]))
    .map(({ frontmatter }) => frontmatter.slug);

const UK = { en: "uk-eta-cyprus-residents", ru: "eta-velikobritaniya-dlya-zhitelej-kipra" };
const SKI = { en: "switzerland-ski-holidays-from-cyprus", ru: "gornolyzhnyj-otdykh-shvejcariya-s-kipra" };

describe("blog search", () => {
  for (const [locale, query, slug] of [
    ["en", "UK visa", UK.en],
    ["en", "visa for the UK", UK.en],
    ["en", "uk", UK.en],
    ["en", "St Moritz", SKI.en],
    ["en", "st. moritz", SKI.en],
    ["en", "Schengen visas", "schengen-visa-guide-cyprus-residents"],
    ["en", "cruise 2027", "luxury-cruises-from-cyprus-2027"],
    ["en", "airport VIP Larnaca", "vip-airport-service-larnaca-paphos"],
    ["ru", "виза Великобритания", UK.ru],
    ["ru", "Визы в Великобританию", UK.ru],
    ["ru", "Санкт Мориц", SKI.ru],
    ["ru", "перелет на Мальдивы", "maldivy-s-kipra-gid"],
    ["ru", "круизов из Лимассола", "luchshie-kruizy-iz-limassola-2026"],
    ["en", "visa fees", UK.en],
    ["en", "travel policies", "corporate-travel-policy-template-cyprus"],
    ["ru", "Британия", UK.ru],
    ["ru", "билеты на Мальдивы", "maldivy-s-kipra-gid"],
    ["ru", "шенгенскую визу", "shengenskaya-viza-dlya-zhitelej-kipra"],
    ["ru", "горных лыж", SKI.ru],
    ["ru", "круизом", "luchshie-kruizy-iz-limassola-2026"],
    ["ru", "лыжный отдых", SKI.ru],
  ]) {
    it(`${locale}: "${query}" finds ${slug}`, () => {
      assert.ok(find(locale, query).includes(slug), JSON.stringify(find(locale, query)));
    });
  }

  it("needs every word, and whole short words", () => {
    assert.deepEqual(find("en", "US visa"), [], "no article is about US visas");
    assert.deepEqual(find("en", "visa US"), [], "\"use\" is not \"US\"");
    assert.deepEqual(find("en", "UK Maldives"), []);
    assert.deepEqual(find("en", "chalet"), []);
    assert.deepEqual(find("en", "sport"), [], "\"passport\" is not \"sport\"");
    assert.deepEqual(find("ru", "Англия"), [], "\"Бангладеш\" is not \"Англия\"");
  });

  it("keeps showing results while a word is being typed", () => {
    for (let end = 1; end <= "UK visa".length; end++) {
      const typed = "UK visa".slice(0, end);
      assert.ok(find("en", typed).includes(UK.en), typed);
    }
    for (let end = 1; end <= "круизы".length; end++) {
      assert.ok(find("ru", "круизы".slice(0, end)).length > 0, "круизы".slice(0, end));
    }
  });

  it("is what the blog page uses, with the number of results and the way back up", () => {
    const list = readFileSync(join(import.meta.dirname, "../src/components/blog/BlogFilters.tsx"), "utf8");
    assert.match(list, /matchesSearch\(searchQuery, /);
    assert.match(list, /role="status"[\s\S]*t\("resultCount"/);
    assert.match(list, /focusAndReveal\(listTopRef\.current\)/);
  });

  it("says only once that nothing was found: the count line above does it", () => {
    for (const locale of ["en", "ru"]) {
      const { blogPage } = JSON.parse(readFileSync(join(import.meta.dirname, `../src/messages/${locale}.json`), "utf8"));
      assert.match(blogPage.resultCount, /=0 \{(No articles|Статей нет)\}/u);
      assert.doesNotMatch(blogPage.noResults, /found|найден/u);
    }
  });

  it("shows everything for an empty box or punctuation only", () => {
    const all = getPublishedPosts("en").length;
    for (const query of ["", "  ", "?", "the"]) assert.equal(find("en", query).length, all, query);
  });
});
