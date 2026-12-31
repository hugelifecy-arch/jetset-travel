/**
 * Contact form: an enquiry with only the required fields must be accepted.
 *
 * "Preferred contact method" is an optional group of radio buttons.
 * react-hook-form reports a radio group nobody touched as null, not undefined,
 * and the schema only allowed undefined. The browser refused the form without
 * showing any message, so nothing was sent.
 *
 * This runs the page's real resolver. The API side of the same case is checked
 * over HTTP in scripts/smoke-forms.mjs (npm run test:forms).
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { contactResolver } from "../src/app/[locale]/contact/validation.ts";

// Messages stand in for their own keys, so a failure names the rule.
const resolve = contactResolver((key) => key, (max) => `at most ${max}`);
const options = { fields: {}, shouldUseNativeValidation: false };

/** What react-hook-form hands over when only the required fields are filled in. */
const requiredOnly = {
  name: "Smoke Example",
  email: "visitor@example.invalid",
  phone: "+357 99 000000",
  companyName: "",
  travelType: "",
  contactMethod: null,
  message: "",
};

describe("contact form validation", () => {
  it("accepts the form when no contact method is chosen", async () => {
    const { errors } = await resolve(requiredOnly, undefined, options);
    assert.deepEqual(errors, {});
  });

  for (const contactMethod of ["whatsapp", "phone", "email"]) {
    it(`accepts and keeps the chosen contact method: ${contactMethod}`, async () => {
      const { values, errors } = await resolve({ ...requiredOnly, contactMethod }, undefined, options);
      assert.deepEqual(errors, {});
      assert.equal(values.contactMethod, contactMethod);
    });
  }

  for (const [field, value, message] of [
    ["name", "", "nameMinLength"],
    ["email", "not-an-address", "invalidEmail"],
    ["phone", "+357 ", "phoneRequired"],
  ]) {
    it(`still refuses the form when ${field} is not filled in properly`, async () => {
      const { errors } = await resolve({ ...requiredOnly, [field]: value }, undefined, options);
      assert.deepEqual(Object.keys(errors), [field]);
      assert.equal(errors[field].message, message);
    });
  }
});
