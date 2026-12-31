import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  emailRow,
  greetingName,
  notificationEmail,
  officeSubject,
  visitorAutoReply,
} from "../src/lib/email/templates.ts";

describe("greeting in the automatic reply", () => {
  for (const name of [
    "Anna Example", "Mary-Kate O'Shaughnessy", "D’Arcy Example", "Nguyễn Thị Mỹ Hạnh", "Александр Щербаков-Жуков",
    "Χριστόδουλος Χατζηχριστοδούλου", "J.R. Example", "И.И. Иванов", "Md. Rahman Example", "María José de la Example",
    "É.M. Example", "J. R. R. Example", "'t Example", "Nguyễn Thị Mỹ Hạnh".normalize("NFD"), "अनीता शर्मा", "김민준",
  ]) {
    it(`greets ${name} by name`, () => {
      const shown = name.normalize("NFC");
      assert.equal(greetingName(name), shown);
      assert.ok(visitorAutoReply("contact", "en", name).html.includes(`Thank you, ${shown.replace("'", "&#39;")}!`));
    });
  }

  it("tidies spaces", () => assert.equal(greetingName("  Anna \n Example "), "Anna Example"));

  for (const text of [
    "https://refund.example/claim", "Anna www.other.example", "other.example", "x.co", "a.b.co", "t.me/offer", "bit.ly/abc",
    "Call +357 99 000000", "Refund EUR 480", "refund@other.example", "refund＠other.example", "other。example", "Anna<script>",
    "Dear customer your refund is ready now", "A".repeat(41), "", "   ", undefined, "..", "--", "'",
    // A dot after a space or a sign, and characters that look like a dot.
    "Claim at other .example", "other-.example", "other'.example", "Claim at other\uA4F8example", "other\uABECexample",
    // Invisible characters or accents beside the dot, and words joined by one.
    "Claim at other\u034F.example", "Claim at other.\u034Fexample", "other\uFE0F.example", "other\u180B.example",
    "other\u0301.example", "other.\u0334example", "Your\u3164refund\u3164is\u3164ready\u3164reply\u3164now", "Anna\u200BExample",
  ]) {
    it(`leaves out ${JSON.stringify(text)}`, () => {
      assert.equal(greetingName(text), null);
      assert.match(visitorAutoReply("contact", "en", text).html, />Thank you!</);
      assert.match(visitorAutoReply("contact", "ru", text).html, />Спасибо!</);
    });
  }
});

describe("rows of the office email", () => {
  it("shows what the visitor typed as text, never as HTML", () => {
    assert.ok(emailRow("Name", '<a href="x">').includes("&lt;a href="));
    assert.ok(!emailRow("Name", '<a href="x">').includes("<a "));
  });

  it("keeps the lines of a pasted itinerary", () => {
    const row = emailRow("Destinations", "LCA–LHR 3 Mar\nLHR–IAH 5 Mar");
    assert.match(row, /<td style="[^"]*white-space:pre-line[^"]*">LCA–LHR 3 Mar\nLHR–IAH 5 Mar<\/td>/);
  });
});

describe("mark on a doubtful enquiry (office email only)", () => {
  it("changes nothing on an ordinary enquiry", () => {
    assert.equal(officeSubject("New Contact Message — Anna", []), "New Contact Message — Anna");
    assert.equal(notificationEmail("Heading", "<tr></tr>", undefined, []), notificationEmail("Heading", "<tr></tr>"));
    assert.doesNotMatch(notificationEmail("Heading", "<tr></tr>", undefined, []), /Spam check/);
  });

  it("starts the subject with a warning", () => {
    assert.equal(
      officeSubject("New Contact Message — Anna", ["recaptcha"]),
      "[Check: possible spam] New Contact Message — Anna",
    );
  });

  it("explains every reason in plain words above the enquiry", () => {
    const html = notificationEmail("Heading", "<tr><td>Name</td></tr>", undefined, ["recaptcha", "hidden_field", "random_text"]);
    assert.ok(html.indexOf("Spam check") > 0 && html.indexOf("Spam check") < html.indexOf(">Name<"));
    for (const words of [/Google/, /hidden box/, /random letters/]) assert.match(html, words);
    assert.doesNotMatch(html, /recaptcha|hidden_field|random_text/);
    assert.match(html, /The visitor got no automatic reply/);
  });
});
