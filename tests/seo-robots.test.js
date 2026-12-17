/**
 * Yandex Webmaster audit (Oct 2026): robots.txt carried `Host:` and
 * `Crawl-delay:`, both obsolete (Yandex ignores them; the main mirror comes
 * from the 301/308 redirects and crawl rate is set in Webmaster). robots.ts
 * imports through the "@/" alias, which node --test cannot resolve, so this
 * guard reads the source; scripts/verify-sitemap.mjs checks the served file.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/app/robots.ts", import.meta.url), "utf-8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "");

describe("seo: robots.txt", () => {
  it("emits no Host: line", () => assert.doesNotMatch(src, /\bhost\s*:/));
  it("emits no Crawl-delay: line", () => assert.doesNotMatch(src, /crawlDelay/));
  it("still points crawlers at the sitemap", () => assert.match(src, /sitemap:\s*`\$\{CANONICAL_ORIGIN\}\/sitemap\.xml`/));
  it("keeps the Yandex rule group", () => assert.match(src, /"Yandex", "YandexBot", "Mail\.RU_Bot"/));
});

/**
 * AI crawler tokens, checked against each vendor's own documentation on
 * 17 Dec 2026 (see docs/audits/2026-12-17/05-ai-search-and-structured-data.md).
 * Search and user-initiated fetchers are separate tokens from the training
 * crawlers; naming only the training ones left the "welcome" list out of date.
 */
describe("seo: robots.txt AI crawler list", () => {
  const list = src.match(/AI_CRAWLERS\s*=\s*\[([\s\S]*?)\]/);
  const tokens = list ? [...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];

  it("declares the list", () => assert.ok(tokens.length > 0));

  for (const token of [
    "OAI-SearchBot", // ChatGPT search index
    "ChatGPT-User",
    "Claude-SearchBot", // Claude search index
    "Claude-User",
    "PerplexityBot", // Perplexity search index
    "Perplexity-User",
  ]) {
    it(`names the search / user-fetch token ${token}`, () => assert.ok(tokens.includes(token)));
  }

  it("has no duplicates", () => assert.equal(new Set(tokens).size, tokens.length));

  it("gives AI crawlers the same rules as everyone else (never a blanket Disallow)", () => {
    assert.match(src, /userAgent:\s*AI_CRAWLERS,\s*allow:\s*COMMON_ALLOW,\s*disallow:\s*COMMON_DISALLOW/);
    assert.doesNotMatch(src, /disallow:\s*(\[\s*)?"\/"\s*\]?/);
  });
});
