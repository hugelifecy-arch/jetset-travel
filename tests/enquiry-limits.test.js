/**
 * One list of lengths for the enquiry forms and the server.
 *
 * What this guards against: a box that lets people type more than the server
 * accepts. The enquiry was then refused with "please try again", and trying
 * again never helped. Difficult trips need long texts, so this hit the
 * enquiries that take the most work to write.
 *
 * Every form is checked with its real browser rules and the real server rules:
 * the longest text the list allows passes both, and one character more is
 * refused in the browser, with the reason under that box.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LIMITS } from "../src/lib/enquiry-limits.ts";
import { readJsonObject } from "../src/lib/json-body.ts";
import { contactResolver } from "../src/app/[locale]/contact/validation.ts";
import { corporateResolver, luxuryResolver } from "../src/app/[locale]/quote/validation.ts";
import { cruiseResolver } from "../src/app/[locale]/cruises/validation.ts";
import { privateEnquiryResolver } from "../src/app/[locale]/private/validation.ts";
import { ctaLeadFormResolver, exitIntentResolver } from "../src/components/forms/validation.ts";
import { vipResolver } from "../src/components/forms/vip-validation.ts";
import { contactSchema } from "../src/lib/contact-schema.ts";
import { cruiseSchema } from "../src/lib/cruise-schema.ts";
import { QuoteSchema } from "../src/lib/quote-schemas.ts";
import { createPrivateEnquirySchema } from "../src/lib/private-enquiry-schema.ts";

const m = {
  required: "required", invalidEmail: "invalid email", invalidPhone: "invalid phone", tripTypes: "trip types",
  flightNumberInvalid: "invalid flight", tooLong: (max) => `at most ${max}`,
};
const email = "anna@example.com";
const phone = "+357 99 000000";

/** Form → browser rules, server rules, a short valid enquiry, and the limit of each box people type in. */
const FORMS = {
  contact: {
    browser: contactResolver((key) => key, m.tooLong), server: contactSchema,
    enquiry: { name: "Anna Example", email, phone, companyName: "", travelType: "", contactMethod: null, message: "" },
    boxes: { name: LIMITS.name, phone: LIMITS.phone, companyName: LIMITS.company, message: LIMITS.text },
  },
  home: {
    browser: ctaLeadFormResolver(m), server: contactSchema,
    enquiry: { name: "Anna Example", email, phone: "", travelType: "", travelers: "", urgency: "", budget: "", dates: "", message: "" },
    boxes: { name: LIMITS.name, phone: LIMITS.phone, dates: LIMITS.dates, message: LIMITS.text },
  },
  exit: {
    browser: exitIntentResolver(m), server: contactSchema,
    enquiry: { name: "Anna Example", email, travelType: "Visa" },
    boxes: { name: LIMITS.name },
  },
  corporate: {
    browser: corporateResolver(m), server: QuoteSchema, type: "corporate",
    enquiry: { companyName: "Example Ltd", name: "", email, phone, travellers: "4", travelDates: "March", destinations: "London", invoiceRequired: false, notes: "" },
    boxes: { companyName: LIMITS.company, name: LIMITS.name, phone: LIMITS.phone, travellers: LIMITS.people, travelDates: LIMITS.dates, destinations: LIMITS.route, notes: LIMITS.text },
  },
  luxury: {
    browser: luxuryResolver(m), server: QuoteSchema, type: "luxury",
    enquiry: { tripTypes: ["villa"], destinations: "Maldives", dates: "June", groupSize: "2 adults", budget: "10k-plus", name: "Anna Example", email, phone, specialRequirements: "" },
    boxes: { destinations: LIMITS.route, dates: LIMITS.dates, groupSize: LIMITS.people, name: LIMITS.name, phone: LIMITS.phone, specialRequirements: LIMITS.text },
  },
  vip: {
    browser: vipResolver(m), server: QuoteSchema, type: "vip",
    enquiry: { airport: "LCA", service: "both", date: "14 June", flightNumber: "", passengers: "2", name: "Anna Example", email, phone, notes: "" },
    boxes: { date: LIMITS.dates, flightNumber: LIMITS.flights, passengers: LIMITS.people, name: LIMITS.name, phone: LIMITS.phone, notes: LIMITS.text },
  },
  cruise: {
    browser: cruiseResolver(m), server: cruiseSchema,
    enquiry: { name: "Anna Example", email, phone: "", country: "", destination: "", cruiseLine: "", dates: "", duration: "", adults: "2", children: "0", cabin: "", budget: "", occasion: "", requirements: "" },
    boxes: { name: LIMITS.name, phone: LIMITS.phone, country: LIMITS.country, dates: LIMITS.dates, requirements: LIMITS.text },
  },
  private: {
    browser: privateEnquiryResolver(m), server: createPrivateEnquirySchema(m),
    enquiry: { name: "Anna Example", organisation: "", email, phone: "", contactMethod: "email", message: "" },
    boxes: { name: LIMITS.name, organisation: LIMITS.company, message: LIMITS.text },
  },
};

const check = (form, enquiry) => form.browser(enquiry, undefined, { fields: {}, shouldUseNativeValidation: false });
const accepted = (form, enquiry) => form.server.safeParse(form.type ? { type: form.type, ...enquiry } : enquiry).success;
/** An address of exactly this length that is a valid one. */
const longEmail = (length) => `${"a".repeat(60)}@${"b".repeat(50)}.${"c".repeat(length - 60 - 50 - 6)}.com`;

describe("length limits", () => {
  it("leave room for difficult trips", () => {
    assert.ok(LIMITS.route >= 2000 && LIMITS.text >= 5000);
    assert.ok(LIMITS.phone >= 60, "two phone numbers in one box");
  });

  for (const [name, form] of Object.entries(FORMS)) {
    it(`${name}: a short enquiry passes the browser and the server`, async () => {
      assert.deepEqual((await check(form, form.enquiry)).errors, {});
      assert.equal(accepted(form, form.enquiry), true);
    });

    for (const [box, max] of Object.entries(form.boxes)) {
      it(`${name}: "${box}" takes ${max} characters and says when it is more`, async () => {
        const full = { ...form.enquiry, [box]: "9".repeat(max) };
        assert.deepEqual((await check(form, full)).errors, {}, "refused in the browser at the limit");
        assert.equal(accepted(form, full), true, "refused by the server at the limit");
        const { errors } = await check(form, { ...form.enquiry, [box]: "9".repeat(max + 1) });
        assert.deepEqual(Object.keys(errors), [box]);
        assert.equal(errors[box].message, m.tooLong(max));
      });
    }

    it(`${name}: the server knows every address the browser accepts`, async () => {
      const full = { ...form.enquiry, email: longEmail(LIMITS.email) };
      assert.equal(full.email.length, LIMITS.email);
      assert.deepEqual((await check(form, full)).errors, {});
      assert.equal(accepted(form, full), true);
      const { errors } = await check(form, { ...form.enquiry, email: longEmail(LIMITS.email + 1) });
      assert.equal(errors.email?.message, m.tooLong(LIMITS.email));
    });
  }

  it("a cruise enquiry needs an address that the server accepts too", async () => {
    const { errors } = await check(FORMS.cruise, { ...FORMS.cruise.enquiry, email: "anna@example" });
    assert.equal(errors.email?.message, "invalid email");
  });

  it("the longest Russian enquiry is not too large for the server", async () => {
    for (const [name, form] of Object.entries(FORMS)) {
      const longest = Object.fromEntries(Object.entries(form.boxes).map(([box, max]) => [box, "«Ж»\n".repeat(max / 4)]));
      const body = JSON.stringify({ ...form.enquiry, ...longest, _recaptchaToken: "x".repeat(4000) });
      const request = new Request("http://127.0.0.1/", { method: "POST", headers: { "content-type": "application/json" }, body });
      assert.equal((await readJsonObject(request)).ok, true, name);
    }
  });
});
