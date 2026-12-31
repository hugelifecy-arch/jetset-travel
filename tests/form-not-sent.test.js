/**
 * Enquiries sent before the page is ready.
 *
 * On a slow phone a form is visible some seconds before its scripts work.
 * Whoever pressed Send then lost everything without a message, and the name,
 * email and message were written into the page address. The form tag now posts
 * to /api/form-not-sent, which says so and keeps nothing.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GET, POST } from "../src/app/api/form-not-sent/route.ts";

const send = (query = "") =>
  POST(new Request(`http://127.0.0.1/api/form-not-sent${query}`, {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "name=Anna+Test&email=anna%40example.com",
  }));

describe("the page for an enquiry sent too early", () => {
  for (const [query, lang, title, contact] of [
    ["?lang=en", "en", "Your enquiry has not been sent", "/en/contact"],
    ["?lang=ru", "ru", "Ваш запрос не отправлен", "/ru/contact"],
    ["", "en", "Your enquiry has not been sent", "/en/contact"],
    ["?lang=<script>", "en", "Your enquiry has not been sent", "/en/contact"],
  ]) {
    it(`speaks the language of the page: ${query || "none given"}`, async () => {
      const html = await (await send(query)).text();
      assert.match(html, new RegExp(`<html lang="${lang}">`));
      assert.ok(html.includes(`<h1>${title}</h1>`));
      assert.ok(html.includes(`href="${contact}"`), "way back to a form");
      for (const way of ["https://wa.me/35799478073", "tel:+35799478073", "mailto:info@jetset.com.cy"]) assert.ok(html.includes(way), way);
      assert.ok(!html.includes("<script>"));
    });
  }

  it("is no success, is not stored and stays out of search results", async () => {
    const response = await send("?lang=en");
    assert.ok(response.status >= 400);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.match(response.headers.get("content-type"), /text\/html; charset=utf-8/);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
  });

  it("repeats nothing of what was typed", async () => {
    assert.doesNotMatch(await (await send("?lang=en")).text(), /Anna|anna@/);
  });

  it("also answers when a phone opens the address again later", async () => {
    const html = await (await GET(new Request("http://127.0.0.1/api/form-not-sent?lang=ru"))).text();
    assert.ok(html.includes("Ваш запрос не отправлен"));
  });
});
