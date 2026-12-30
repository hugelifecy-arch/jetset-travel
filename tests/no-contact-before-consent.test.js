/**
 * Opening a page must not connect the visitor to Google, WhatsApp or a tracker
 * before they agree or press something themselves.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const files = readdirSync(join(root, "src"), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name));
const read = (file) => readFileSync(file, "utf8");
const short = (file) => file.slice(root.length + 1);

describe("before the visitor agrees", () => {
  it("the Google map is only in OfficeMap, which waits for a click", () => {
    const withMap = files.filter((file) => /google\.[a-z]+\/maps\/embed/.test(read(file))).map(short);
    assert.deepEqual(withMap, ["src/app/[locale]/contact/OfficeMap.tsx"]);
    const map = read(join(root, withMap[0]));
    assert.match(map, /useState\(false\)/);
    assert.match(map, /if \(showMap\) \{\s*return \(/);
  });

  it("the contact page and both Paphos pages use that map", () => {
    for (const page of ["contact", "paphos-travel-agency", "turisticheskoe-agentstvo-pafos"]) {
      const source = files.filter((file) => short(file).startsWith(`src/app/[locale]/${page}/`)).map(read).join("\n");
      assert.match(source, /<OfficeMap \/>/, page);
    }
  });

  it("early connections exist only in components that ask for consent", () => {
    for (const file of files) {
      const source = read(file);
      if (!/rel="(preconnect|dns-prefetch)"/.test(source)) continue;
      assert.match(source, /hasConsent\("(analytics|marketing)"\)/, `${short(file)} connects before consent`);
    }
  });
});
