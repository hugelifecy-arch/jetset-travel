/**
 * Every enquiry form must send the same protection fields: the shared hidden
 * box, the two times from the visitor's own clock, and Google's token.
 * Without the load time an enquiry is refused and without the token it is
 * marked. A missing hidden box goes unnoticed, and without the sent time a
 * visitor whose clock runs fast can be refused, so this test looks for all.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const src = join(fileURLToPath(new URL(".", import.meta.url)), "..", "src");
const components = readdirSync(src, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => [file, readFileSync(join(src, file), "utf8")]);
const forms = components.filter(([, code]) => /fetch\("\/api\/(contact|quote|cruise-enquiry|private-enquiry)"/.test(code));

describe("protection fields in the enquiry forms", () => {
  it("finds all eight forms", () => assert.equal(forms.length, 8, forms.map(([file]) => file).join(", ")));

  for (const [file, code] of forms) {
    it(file, () => {
      assert.match(code, /<HoneypotField ref=\{honeypotRef\} \/>/);
      assert.match(code, /website: honeypotRef\.current\?\.value \|\| ""/);
      assert.match(code, /_formLoadedAt: formLoadedAt\.current/);
      assert.match(code, /_formSentAt: Date\.now\(\)/);
      assert.match(code, /_recaptchaToken: recaptchaToken/);
    });
  }
});

describe("the hidden box", () => {
  const box = readFileSync(join(src, "components/forms/HoneypotField.tsx"), "utf8");

  it("is hidden from people, screen readers and the Tab key", () => {
    assert.match(box, /aria-hidden="true"/);
    assert.match(box, /-left-\[9999px\]/);
    assert.match(box, /tabIndex=\{-1\}/);
  });

  it("hands its value to the form", () => assert.match(box, /<input\s+ref=\{ref\}/));

  // Without a label of its own, Chrome takes the text of the whole form as the
  // label, finds "Email" in it and puts the saved address into this box.
  it("has its own label, so that Chrome does not take it for the email field", () => {
    assert.match(box, /aria-label="Leave this box empty"/);
  });

  it("gives browsers and password managers no reason to fill it", () => {
    const name = box.match(/name="([^"]+)"/)?.[1];
    assert.ok(name);
    assert.doesNotMatch(name, /web|site|url|name|mail|phone|tel|company|org|address|city|user|pass|title/i);
    assert.match(box, /autoComplete="off"/);
    for (const mark of ['data-1p-ignore', 'data-lpignore="true"', 'data-bwignore', 'data-form-type="other"', 'data-protonpass-ignore']) {
      assert.ok(box.includes(mark), `missing ${mark}`);
    }
  });

  it("stands in no form under an old name", () => {
    for (const [file, code] of components) {
      assert.doesNotMatch(code, /name="(b_)?website"|register\("website"\)/, file);
    }
  });
});
