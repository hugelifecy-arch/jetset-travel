/**
 * Blog index: every published post must have a server-rendered link from
 * /<locale>/blog (audit 2026-12-17).
 *
 * The card grid shows 12 posts and pages the rest with client-side buttons,
 * so the HTML crawlers receive linked only the newest 12 of 25 posts per
 * language. Thirteen posts per language had no link from the blog index and
 * two (including a ranking, do-not-disturb URL) were linked from nowhere but
 * the sitemap. BlogTopicIndex lists every post by topic below the grid.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { BLOG_CATEGORIES, getPublishedPosts, groupPostsByCategory } from "../src/lib/blog.ts";

const repoRoot = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const read = (...parts) => readFileSync(join(repoRoot, ...parts), "utf-8");

describe("blog index: groupPostsByCategory", () => {
  for (const locale of ["en", "ru"]) {
    const posts = getPublishedPosts(locale);
    const groups = groupPostsByCategory(posts);

    it(`${locale}: has posts beyond the first grid page (otherwise this guard is moot)`, () => {
      assert.ok(posts.length > 12, `only ${posts.length} posts`);
    });

    it(`${locale}: every published post appears exactly once`, () => {
      const grouped = groups.flatMap((g) => g.posts.map((p) => p.frontmatter.slug)).sort();
      assert.deepEqual(grouped, posts.map((p) => p.frontmatter.slug).sort());
    });

    it(`${locale}: groups follow the filter order and none is empty`, () => {
      const order = BLOG_CATEGORIES.filter((c) => c !== "all");
      const seen = groups.map((g) => g.category);
      assert.deepEqual(seen, order.filter((c) => seen.includes(c)));
      for (const g of groups) assert.ok(g.posts.length > 0, `${g.category} is empty`);
    });

    it(`${locale}: keeps newest-first order inside a group`, () => {
      for (const g of groups) {
        const dates = g.posts.map((p) => new Date(p.frontmatter.date).getTime());
        assert.deepEqual(dates, [...dates].sort((a, b) => b - a), g.category);
      }
    });
  }

  it("a post with an unknown category is still listed (never silently dropped)", () => {
    const groups = groupPostsByCategory([
      { frontmatter: { slug: "a", category: "cruises", date: "2026-01-01" } },
      { frontmatter: { slug: "b", category: "something-new", date: "2026-01-02" } },
    ]);
    assert.deepEqual(groups.flatMap((g) => g.posts.map((p) => p.frontmatter.slug)).sort(), ["a", "b"]);
  });
});

describe("blog index: server-rendered topic index", () => {
  const component = read("src", "components", "blog", "BlogTopicIndex.tsx");
  const page = read("src", "app", "[locale]", "blog", "page.tsx");

  it("BlogTopicIndex is a server component (its links are in the HTML)", () => {
    assert.doesNotMatch(component, /^\s*["']use client["']/m);
    assert.doesNotMatch(component, /\buse(State|Effect|SearchParams)\b/);
  });

  it("links each post by its slug and does not page or slice the list", () => {
    assert.match(component, /href=\{`\/\$\{locale\}\/blog\/\$\{post\.frontmatter\.slug\}`\}/);
    assert.doesNotMatch(component, /\.slice\(/);
  });

  it("the blog page renders it with the full post list, outside the client grid's Suspense", () => {
    assert.match(page, /<BlogTopicIndex\s+locale=\{locale\}\s+posts=\{posts\}\s*\/>/);
    const suspense = page.match(/<Suspense[\s\S]*?<\/Suspense>/);
    assert.ok(suspense, "expected the client grid inside <Suspense>");
    assert.ok(!suspense[0].includes("BlogTopicIndex"));
  });
});
