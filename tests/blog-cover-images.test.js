/**
 * Blog cover guard.
 *
 * - Every cover exists and has the pixel size declared in og:image and
 *   BlogPosting (BLOG_COVER_WIDTH x BLOG_COVER_HEIGHT in src/lib/blog.ts).
 * - A post and its translation share one cover; different articles do not
 *   share a cover, not even as byte-identical files under two names.
 * - Every cover is listed in the source record, docs/image-sources.md.
 *
 * Source-level and runtime-free, like the other guards in this folder.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const POSTS_DIR = path.join(ROOT, "content/blog");
const posts = fs
  .readdirSync(POSTS_DIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => ({
    file: f,
    ...matter(fs.readFileSync(path.join(POSTS_DIR, f), "utf8")).data,
  }));
const bySlug = new Map(posts.map((p) => [p.slug, p]));
const onDisk = (image) => path.join(ROOT, "public", image);

/** Width and height from a JPEG's start-of-frame marker. */
function jpegSize(buf) {
  assert.equal(buf.readUInt16BE(0), 0xffd8, "not a JPEG file");
  let i = 2;
  while (i < buf.length) {
    const marker = buf[i + 1];
    const isFrame =
      marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) {
      return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error("no frame marker");
}

describe("blog cover images", () => {
  it("exist and match the declared dimensions", () => {
    const src = fs.readFileSync(path.join(ROOT, "src/lib/blog.ts"), "utf8");
    const width = Number(src.match(/BLOG_COVER_WIDTH = (\d+)/)[1]);
    const height = Number(src.match(/BLOG_COVER_HEIGHT = (\d+)/)[1]);
    for (const { file, image } of posts) {
      assert.ok(fs.existsSync(onDisk(image)), `${file}: missing ${image}`);
      assert.deepEqual(
        jpegSize(fs.readFileSync(onDisk(image))),
        { width, height },
        `${file}: ${image}`,
      );
    }
  });

  it("are shared by a post and its translation, and by no other post", () => {
    const owner = new Map();
    for (const post of posts) {
      const twin = bySlug.get(post.translationSlug);
      if (twin) assert.equal(post.image, twin.image, post.file);
      const hash = crypto
        .createHash("sha256")
        .update(fs.readFileSync(onDisk(post.image)))
        .digest("hex");
      const pair = [post.slug, post.translationSlug].sort().join(" + ");
      const other = owner.get(hash);
      assert.ok(!other || other === pair, `${pair} reuses the cover of ${other}`);
      owner.set(hash, pair);
    }
  });

  it("are listed in the image source record", () => {
    const record = fs.readFileSync(path.join(ROOT, "docs/image-sources.md"), "utf8");
    for (const { file, image } of posts) {
      assert.ok(record.includes(image.replace("/images/", "")), `${file}: ${image}`);
    }
  });

  it("have a non-empty imageAlt when one is set", () => {
    for (const { file, imageAlt } of posts) {
      assert.ok(imageAlt === undefined || imageAlt.trim().length > 0, file);
    }
  });
});
