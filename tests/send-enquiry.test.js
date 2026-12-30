/**
 * What a visitor learns when an enquiry is not confirmed, and the text that
 * WhatsApp or the email program opens with.
 */
import { describe, it, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { postEnquiry, ANSWER_WAIT_MS } from "../src/lib/send-enquiry.ts";
import { isSubmittedTooFast } from "../src/lib/anti-spam.ts";
import { fitEnquiryText, typedAnswers } from "../src/lib/enquiry-text.ts";

afterEach(() => mock.restoreAll());
const answer = (status, body = status === 200 ? '{"success":true}' : "{}") => mock.method(globalThis, "fetch", async () => new Response(body, { status }));

describe("sending an enquiry", () => {
  it("posts JSON and reports nothing when the server accepts it", async () => {
    const sent = answer(200);
    assert.equal(await postEnquiry("/api/contact", { name: "Anna" }), null);
    const [path, init] = sent.mock.calls[0].arguments;
    assert.deepEqual([path, init.method, init.headers["Content-Type"], JSON.parse(init.body).name], ["/api/contact", "POST", "application/json", "Anna"]);
  });

  // For example a company network that answers in the place of our server.
  for (const body of ["<html>Welcome</html>", "", "{}", '{"success":false}']) {
    it(`does not call it sent when the answer is ${body || "empty"}`, async () => {
      answer(200, body);
      assert.equal(await postEnquiry("/api/contact", {}), "unconfirmed");
    });
  }

  // Who fills in the boxes before the page is ready can press Send at once.
  it("waits until the server no longer takes the visitor for a robot", async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_800_000_000_000 });
    const sent = answer(200);
    const result = postEnquiry("/api/contact", { _formLoadedAt: Date.now() - 500 });
    mock.timers.tick(2_499);
    await Promise.resolve();
    assert.equal(sent.mock.callCount(), 0);
    mock.timers.tick(1);
    assert.equal(await result, null);
    const { _formLoadedAt, _formSentAt } = JSON.parse(sent.mock.calls[0].arguments[1].body);
    assert.equal(_formSentAt, Date.now());
    assert.equal(isSubmittedTooFast(_formLoadedAt, _formSentAt), false);
    mock.timers.reset();
  });

  it("sends at once when the form has been open for longer, also after the clock was set back", () => {
    for (const age of [5_000, 3_000, -1, -2_000, -60_000]) {
      const sent = answer(200);
      void postEnquiry("/api/contact", { _formLoadedAt: Date.now() - age });
      assert.equal(sent.mock.callCount(), 1, `${age} ms`);
      const { _formLoadedAt, _formSentAt } = JSON.parse(sent.mock.calls[0].arguments[1].body);
      assert.equal(isSubmittedTooFast(_formLoadedAt, _formSentAt), false, `${age} ms`);
      mock.restoreAll();
    }
  });

  for (const [status, failure] of [[429, "busy"], [400, "refused"], [403, "refused"], [413, "refused"], [500, "unconfirmed"], [503, "unconfirmed"], [504, "unconfirmed"]]) {
    it(`HTTP ${status} is "${failure}"`, async () => {
      answer(status);
      assert.equal(await postEnquiry("/api/contact", {}), failure);
    });
  }

  it("a broken connection is not a refusal", async () => {
    mock.method(globalThis, "fetch", async () => { throw new TypeError("Failed to fetch"); });
    assert.equal(await postEnquiry("/api/contact", {}), "unconfirmed");
  });

  it("stops waiting for a server that never answers", async () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    mock.method(globalThis, "fetch", (path, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason))));
    const result = postEnquiry("/api/contact", {});
    // The server needs up to about 20 seconds when the email service is slow.
    assert.ok(ANSWER_WAIT_MS >= 25_000 && ANSWER_WAIT_MS <= 40_000);
    mock.timers.tick(ANSWER_WAIT_MS);
    assert.equal(await result, "unconfirmed");
    mock.timers.reset();
  });

  // Chrome 94–102 and Safari 15 have no AbortSignal.timeout; calling it there
  // would stop every enquiry before it is sent.
  it("uses nothing that the oldest supported browsers lack", () => {
    const src = join(fileURLToPath(new URL(".", import.meta.url)), "..", "src");
    const inBrowser = readdirSync(src, { recursive: true }).map(String).filter((file) => /\.tsx?$/.test(file))
      .map((file) => [file, readFileSync(join(src, file), "utf8")])
      .filter(([file, code]) => /^\s*"use client"/m.test(code) || file.endsWith("send-enquiry.ts"));
    for (const [file, code] of inBrowser) assert.doesNotMatch(code, /AbortSignal\.(timeout|any)\(/, file);
  });
});

/** Stand-ins for form elements: only what typedAnswers reads. */
const box = (name, value, label, extra = {}) => ({ name, value, type: "text", labels: label ? [{ textContent: label }] : [], closest: () => null, ...extra });
const choice = (type, checked, label, legend) => box("x", label, label, { type, checked, closest: () => (legend ? { querySelector: () => ({ textContent: legend }) } : null) });

describe("the answers that WhatsApp and the email open with", () => {
  it("lists what was typed under its label and leaves out the rest", () => {
    const form = { elements: [
      box("hp_field_7", "robot", ""),
      box("name", " Anna Example ", "Full name *"),
      box("phone", "", "Phone"),
      box("budget", "10k", "Budget *", { type: "select-one", selectedOptions: [{ text: "€10,000+" }] }),
      box("cabin", "", "Cabin", { type: "select-one", selectedOptions: [{ text: "Not sure" }] }),
      choice("radio", false, "Phone call", "Contact method"), choice("radio", true, "WhatsApp", "Contact method"),
      choice("checkbox", true, "VAT invoice required"), choice("checkbox", false, "Newsletter"),
      { type: "button", value: "", textContent: "Leisure", getAttribute: () => "true" },
      { type: "button", value: "", textContent: "Visa", getAttribute: () => "false" },
      box("", "Send", "", { type: "submit" }),
    ] };
    assert.deepEqual(typedAnswers(form), ["Full name: Anna Example", "Budget: €10,000+", "Contact method: WhatsApp", "VAT invoice required", "Leisure"]);
    assert.deepEqual(typedAnswers(null), []);
  });

  it("keeps a text that fits as it is", () => {
    assert.equal(fitEnquiryText("Hello", ["Name: Anna", "Route: LCA–LHR"], "[shortened]", 1900), "Hello\n\nName: Anna\nRoute: LCA–LHR");
  });

  it("shortens the longest answer, says so and keeps the contact details", () => {
    const lines = [`Маршрут: ${"Ларнака – Лондон 🛫 ".repeat(300)}`, "Имя: Анна", "Эл. почта: anna@example.com"];
    for (const max of [1900, 4000]) {
      const text = fitEnquiryText("Здравствуйте!", lines, "[Текст сокращён]", max);
      assert.ok(encodeURIComponent(text).length <= max, `${encodeURIComponent(text).length} > ${max}`);
      assert.ok(encodeURIComponent(text).length > max * 0.8, "cut more than needed");
      assert.ok(text.startsWith("Здравствуйте!\n\nМаршрут: Ларнака"));
      for (const kept of ["Имя: Анна", "Эл. почта: anna@example.com", "…", "[Текст сокращён]"]) assert.ok(text.includes(kept), kept);
    }
  });

  it("copes with half an emoji", () => {
    assert.ok(encodeURIComponent(fitEnquiryText("Hi", ["Note: \ud83d"], "[shortened]", 1900)));
  });
});
