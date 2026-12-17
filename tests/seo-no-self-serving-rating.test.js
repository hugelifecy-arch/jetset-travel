/**
 * SEO regression test: the site must not publish `AggregateRating`
 * structured data about itself.
 *
 * Google's review snippet guidelines exclude "self-serving" reviews: "If the
 * entity that's being reviewed controls the reviews about itself, their pages
 * that use LocalBusiness or any other type of Organization structured data
 * are ineligible for star review feature", and "Don't aggregate reviews or
 * ratings from other websites." The figure the site used came from its Google
 * Business Profile, so the markup could not earn stars and sat against the
 * second rule. The owner chose to remove it on 17 December 2026.
 * https://developers.google.com/search/docs/appearance/structured-data/review-snippet
 *
 * The rating itself is still shown to visitors as plain text with a link to
 * the Google profile (`REVIEW_AGGREGATE` in `src/lib/seo.ts`). That is allowed
 * and is not what this test guards.
 *
 * Source-level and runtime-free, like the other SEO guards in this folder.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.join(__dirname, "..", "src");

/** Every .ts / .tsx file under src/, as paths relative to the repo root. */
function sourceFiles(dir = SRC_DIR) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (/\.tsx?$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** Files whose source matches `pattern`, relative to the repo root. */
function filesMatching(pattern) {
  return sourceFiles()
    .filter((file) => pattern.test(fs.readFileSync(file, "utf8")))
    .map((file) => path.relative(path.join(__dirname, ".."), file))
    .sort();
}

describe("seo: no self-serving AggregateRating markup", () => {
  it("finds source files to scan", () => {
    assert.ok(sourceFiles().length > 50, "expected to scan the src/ tree");
  });

  it("no JSON-LD object sets an `aggregateRating` property", () => {
    assert.deepEqual(
      filesMatching(/["']?aggregateRating["']?\s*:/),
      [],
      "Do not publish aggregateRating about the business itself: Google " +
        "does not show stars for it and its guidelines forbid aggregating " +
        "ratings from other websites.",
    );
  });

  it('no JSON-LD object declares the "AggregateRating" type', () => {
    assert.deepEqual(
      filesMatching(/["']AggregateRating["']/),
      [],
      'Do not emit "@type": "AggregateRating" in the site\'s structured data.',
    );
  });
});
