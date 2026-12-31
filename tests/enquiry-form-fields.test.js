/**
 * Every enquiry form must send the same protection fields: the shared hidden
 * box, the time the form appeared, and Google's token. Without the time an
 * enquiry is refused and without the token it is marked. A missing hidden box
 * goes unnoticed, so this test looks for all. postEnquiry adds the time of
 * sending (see send-enquiry.test.js).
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
const forms = components.filter(([, code]) => /postEnquiry\("\/api\/(contact|quote|cruise-enquiry|private-enquiry)"/.test(code));

describe("protection fields in the enquiry forms", () => {
  it("finds all eight forms", () => assert.equal(forms.length, 8, forms.map(([file]) => file).join(", ")));

  for (const [file, code] of forms) {
    it(file, () => {
      assert.match(code, /<HoneypotField ref=\{honeypotRef\} \/>/);
      assert.match(code, /website: honeypotRef\.current\?\.value \|\| ""/);
      assert.match(code, /_formLoadedAt: formLoadedAt\.current/);
      assert.match(code, /_recaptchaToken: recaptchaToken/);
    });
  }
});

describe("what a visitor sees in every form", () => {
  for (const [file, code] of forms) {
    it(`${file}: one shared message when sending fails, with the typed text`, () => {
      assert.match(code, /<SubmitError\s+failure=\{failure\}\s+form=\{formRef\}/);
      assert.match(code, /<form\s+ref=\{formRef\}/);
    });

    // The browser's own way can leave the box under the header of the page.
    it(`${file}: brings the first box with a mistake into view`, () => {
      assert.match(code, /shouldFocusError: false/);
      assert.match(code, /revealFirstInvalid\(formRef\.current, |revealFirstError\(/);
    });

    it(`${file}: moves to the thank-you text`, () => {
      // The quote page shows the thank-you for the two forms it holds.
      const shownBy = code.includes("onSuccess: () => Promise<void>;") ? "app/[locale]/quote/QuoteContent.tsx" : file;
      assert.match(components.find(([name]) => name === shownBy)[1], /focusAndReveal\(/);
    });

    // maxlength cuts the end of a pasted itinerary without a word.
    it(`${file}: never cuts a text`, () => assert.doesNotMatch(code, /maxLength/));

    it(`${file}: phones can fill in name, email and phone`, () => {
      assert.match(code, /autoComplete="name"/);
      assert.match(code, /autoComplete="email"/);
      if (/type="tel"/.test(code)) assert.match(code, /autoComplete="tel"/);
    });
  }

  // These stand in the HTML and can be sent before their scripts have loaded.
  for (const page of ["contact/ContactContent.tsx", "cruises/CruiseEnquiryForm.tsx", "private/PrivateIntroductionForm.tsx", "VipAirportForm.tsx"]) {
    it(`${page}: says so when it is sent before the page is ready`, () => {
      const code = forms.find(([file]) => file.endsWith(page))?.[1] ?? "";
      assert.match(code, /method="post"\s+action=\{`\/api\/form-not-sent\?lang=\$\{locale\}`\}/);
    });
  }

  // react-hook-form clears a ticked button when it takes over the form.
  for (const page of ["contact/ContactContent.tsx", "private/PrivateIntroductionForm.tsx", "VipAirportForm.tsx"]) {
    it(`${page}: keeps a choice made before the page was ready`, () => {
      const code = forms.find(([file]) => file.endsWith(page))?.[1] ?? "";
      const groups = new Set([...code.matchAll(/type="radio".*?register\("(\w+)"/gs)].map(([, name]) => name));
      const kept = code.match(/useKeepTicked\(formId, \[([^\]]+)\]/)?.[1] ?? "";
      assert.ok(groups.size > 0);
      for (const name of groups) assert.ok(kept.includes(`"${name}"`), name);
      assert.match(code, /<form\s+ref=\{formRef\}\s+id=\{formId\}/);
      // A fixed id would also find the form of the other language, which is still there.
      assert.match(code, /const (formId|id) = useId\(\);/);
    });
  }

  it("the quote page keeps every opened form and blocks the button until the thank-you is there", () => {
    const code = (name) => components.find(([file]) => file.endsWith(name))[1];
    assert.match(code("quote/QuoteContent.tsx"), /hidden=\{branch !== id\}/);
    for (const name of ["quote/CorporateForm.tsx", "quote/LuxuryForm.tsx", "forms/VipAirportForm.tsx"]) {
      assert.match(code(name), /await onSuccess\(\)/, name);
      assert.match(code(name), /onFailure\??\.?\(/, name);
    }
  });

  it("the quote page sends one enquiry at a time, and offers another one afterwards", () => {
    const code = (name) => components.find(([file]) => file.endsWith(name))[1];
    const page = code("quote/QuoteContent.tsx");
    assert.match(page, /disabled=\{sending !== null\}/);
    assert.match(page, /inert=\{sending !== null && sending !== id\}/);
    assert.match(page, /t\("sendAnother"\)/);
    for (const name of ["quote/CorporateForm.tsx", "quote/LuxuryForm.tsx", "forms/VipAirportForm.tsx"]) {
      assert.match(code(name), /onSending\?\.\(isSubmitting\)/, name);
    }
  });

  // The address would lose its ?type=, and with it everything typed.
  it("the header's quote buttons do nothing to a quote form that is open", () => {
    const header = readFileSync(join(src, "components/layout/HeaderClient.tsx"), "utf8");
    const buttons = [...header.matchAll(/<Link\s+href=\{ctaHref\}[^>]*>/g)].map(([tag]) => tag);
    assert.equal(buttons.length, 2);
    for (const tag of buttons) assert.match(tag, /onNavigate=\{stayOnQuotePage\}/);
    // After sending they start a new enquiry; both files must use the same name.
    const page = components.find(([file]) => file.endsWith("quote/QuoteContent.tsx"))[1];
    assert.match(header, /dispatchEvent\(new Event\(QUOTE_BUTTON\)\)/);
    assert.match(page, /addEventListener\(QUOTE_BUTTON, onAnother\)/);
  });

  // A number box hides "2-3" from the enquiry without a word.
  it("the cruise form sends the number of people as it was typed", () => {
    assert.doesNotMatch(forms.find(([file]) => file.endsWith("CruiseEnquiryForm.tsx"))[1], /type="number"/);
  });

  it("keeps what was typed out of links, where statistics programs read it", () => {
    const code = readFileSync(join(src, "components/forms/SubmitError.tsx"), "utf8");
    assert.deepEqual(code.match(/href=\S+/g), ['href="tel:+35799478073"']);
    assert.match(code, /window\.open\(/);
  });

  it("keeps the Tab key inside the exit window when a message has the focus", () => {
    const dialog = readFileSync(join(src, "components/layout/ExitIntentDialog.tsx"), "utf8");
    assert.match(dialog, /focusables\.some\(\(item\) => active\.compareDocumentPosition\(item\) & side\)/);
  });

  it("does not close the exit window over the thank-you text", () => {
    assert.doesNotMatch(readFileSync(join(src, "components/layout/ExitIntentPopup.tsx"), "utf8"), /setTimeout\(\(\) => setVisible\(false\)/);
  });
});

describe("texts of the enquiry forms", () => {
  for (const [locale, limit, hint] of [["en", "5,000", "airport codes"], ["ru", "5\u00a0000", "коды аэропортов"]]) {
    const messages = JSON.parse(readFileSync(join(src, "messages", `${locale}.json`), "utf8"));
    it(`${locale}: the reason under a box names the limit`, async () => {
      const { createTranslator } = await import("next-intl");
      const t = createTranslator({ locale, messages, namespace: "forms" });
      assert.ok(t("tooLong", { max: 5000 }).includes(limit), t("tooLong", { max: 5000 }));
    });
    it(`${locale}: the company form asks for a whole route, passports, cabin class and budget`, () => {
      const { quotePage } = messages;
      assert.ok(quotePage.itineraryHelp.includes(hint));
      for (const word of { en: ["Passports", "cabin class", "budget"], ru: ["Паспорта", "класс", "бюджет"] }[locale]) {
        assert.ok(quotePage.additionalNotes.includes(word), word);
      }
    });
    it(`${locale}: example dates are not in the past`, () => {
      for (const text of [messages.quotePage.datesPlaceholder, messages.quotePage.luxuryDatesPlaceholder, messages.cta.datesPlaceholder]) {
        assert.ok(Number(text.match(/20\d\d/)?.[0]) >= 2027, text);
      }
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
