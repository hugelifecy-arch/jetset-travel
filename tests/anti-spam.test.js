import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  isGibberish,
  isSubmittedTooFast,
  gibberishFields,
  runAntiSpamChecks,
} from "../src/lib/anti-spam.ts";

describe("isGibberish", () => {
  it("detects random string with mixed case (spam name)", () => {
    assert.ok(isGibberish("JbpIUbHwXqmrjhvjtzjbHsz"));
  });

  it("detects random string (spam company)", () => {
    assert.ok(isGibberish("eRalsJQDSzZuINHRdK"));
  });

  it("detects random string (spam message)", () => {
    assert.ok(isGibberish("BOhSKMQsNZhNfnXQOrXIBcQ"));
  });

  it("allows normal English name", () => {
    assert.equal(isGibberish("John Smith"), false);
  });

  it("allows normal short name", () => {
    assert.equal(isGibberish("Maria"), false);
  });

  it("allows normal long name", () => {
    assert.equal(isGibberish("Christopher Alexander"), false);
  });

  it("allows hyphenated name", () => {
    assert.equal(isGibberish("Jean-Pierre"), false);
  });

  it("allows normal company name", () => {
    assert.equal(isGibberish("Acme Corporation Ltd"), false);
  });

  it("allows normal message with spaces", () => {
    assert.equal(
      isGibberish("Hi, I'd like to book a flight to London next week."),
      false,
    );
  });

  it("allows email addresses (contains @)", () => {
    assert.equal(isGibberish("pepijn@korper.nl"), false);
  });

  it("allows Russian text (non-Latin)", () => {
    assert.equal(isGibberish("Александр Иванов"), false);
  });

  it("allows single word under threshold", () => {
    assert.equal(isGibberish("Hello"), false);
  });

  for (const text of [
    "PwC Cyprus", "PricewaterhouseCoopers", "JPMorgan", "MedMarineCrewMgmtLtd",
    "LCA-DXB-BKK-SGN-HKG", "PFO-LGW/LGW-JFK/JFK-LHR", "LHR,JFK,SFO,HKG,SGN",
    "Saint-Jean-Cap-Ferrat", "London/Paris/St.Moritz",
    "Nguyễn Thị Mỹ Hạnh", "Trịnh Thị Phương Thảo", "Yıldız Yılmaz",
    "Grzegorz Brzęczyszczykiewicz", "Thirunavukkarasu Sivasubramaniam",
    "WhatsApp:+35799123456",
    "Please quote this hotel: https://maps.app.goo.gl/kJhGfDsAqWeRtYuIo",
    "maps.app.goo.gl/kJhGfDsAqWeRtYuIo",
    "https://drive.google.com/file/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZaBcDeF/view",
    "BA2673 PFO-LHR 14MAR2027, back 21MAR2027", "LCA2DXB", "Booking ref X7KQ2M, passport AB1234567",
    "Brrrrrrrrrrrrrrrr it is cold here, somewhere warm please",
    "Thank you so much for your help xxxxxxxxxxxxxxxxxxxx", "XXXXXXXXXXXXXXXX card on file",
    "Our wedding in Paphos, #TheBestIsYetToCome, 40 guests in June", "(#WeAreAllInThisTogether)",
    "Four people, flights LCAtoDXBtoBKKtoLCA in March",
    "TheOldMillHotelLtd", "MedMarineCrewMgmtLtdCyprus", "Wirtschaftskraft",
  ]) {
    it(`allows "${text}"`, () => assert.equal(isGibberish(text), false));
  }

  for (const text of [
    "ZxQvBnMkLpWrTsHgFdKj", "hVQKjTuOYLsGPMZ", "tGbYhNuJmIkOlPq",
    "qwrtpsdfghjklzxcvbnm", "LKJHGFDSQWRTPZXCVB",
    "Hello JbpIUbHwXqmrjhvjtzjbHsz", "eR4alsJ9QDS2zZuI7NHRd8Kq",
  ]) {
    it(`detects "${text}"`, () => assert.equal(isGibberish(text), true));
  }

  it("stays quick on the longest text a form can send", () => {
    const started = performance.now();
    for (const piece of ["A", "aB", "a.", ".aa", "@", "www", "é"]) {
      isGibberish(piece.repeat(Math.floor(32_000 / piece.length)));
    }
    assert.ok(performance.now() - started < 500);
  });

  it("stays quick on thousands of loose accents", () => {
    const text = `a${"\u0345".repeat(8_000)}${"\u0334".repeat(7_700)}`;
    isGibberish("a\u0345"); // the first call compiles the patterns
    const started = performance.now();
    isGibberish(text);
    assert.ok(performance.now() - started < 100);
  });
});

describe("isSubmittedTooFast", () => {
  it("rejects submission under 3 seconds", () => {
    const justNow = Date.now() - 500; // 0.5 seconds ago
    assert.ok(isSubmittedTooFast(justNow));
  });

  it("allows submission after 3 seconds", () => {
    const fiveSecondsAgo = Date.now() - 5000;
    assert.equal(isSubmittedTooFast(fiveSecondsAgo), false);
  });

  it("allows when timestamp is missing", () => {
    assert.equal(isSubmittedTooFast(undefined), false);
  });

  it("allows when timestamp is 0", () => {
    assert.equal(isSubmittedTooFast(0), false);
  });

  // The two times come from the visitor's own clock, so a clock that runs
  // fast or slow makes no difference.
  for (const [clock, offset] of [["ten minutes fast", 600_000], ["58 seconds fast", 58_000], ["a day slow", -86_400_000]]) {
    it(`measures the time with the visitor's clock (${clock})`, () => {
      const now = Date.now() + offset;
      assert.equal(isSubmittedTooFast(now - 60_000, now), false);
      assert.equal(isSubmittedTooFast(now - 500, now), true);
    });
  }

  it("draws the line at three seconds", () => {
    const now = Date.now();
    assert.equal(isSubmittedTooFast(now - 2_900, now), true);
    assert.equal(isSubmittedTooFast(now - 3_000, now), false);
  });

  it("does not take a clock ahead of ours for a fast submission", () => {
    assert.equal(isSubmittedTooFast(Date.now() + 600_000), false);
  });
});

describe("gibberishFields", () => {
  it("names every field of the sample spam payload with random letters", () => {
    const spamPayload = {
      name: "JbpIUbHwXqmrjhvjtzjbHsz",
      email: "pepijn@korper.nl",
      companyName: "eRalsJQDSzZuINHRdK",
      message: "BOhSKMQsNZhNfnXQOrXIBcQ",
    };
    assert.deepEqual(gibberishFields(spamPayload), ["name", "message", "companyName"]);
  });

  it("passes clean payload", () => {
    const cleanPayload = {
      name: "John Smith",
      email: "john@example.com",
      companyName: "Acme Corp",
      message: "I'd like to book a trip to Greece.",
    };
    assert.deepEqual(gibberishFields(cleanPayload), []);
  });
});

describe("runAntiSpamChecks — timing field is mandatory", () => {
  // Every first-party form sends _formLoadedAt; omission means the payload
  // didn't come from our UI. (reCAPTCHA is unconfigured in the test env, so
  // these run without network access.)
  it("blocks a payload without _formLoadedAt", async () => {
    const res = await runAntiSpamChecks({
      name: "John Smith",
      email: "john@example.com",
    });
    assert.equal(res.blocked, true);
    assert.equal(res.reason, "missing_timing");
  });

  it("blocks a non-numeric _formLoadedAt", async () => {
    const res = await runAntiSpamChecks({
      name: "John Smith",
      _formLoadedAt: "not-a-number",
    });
    assert.equal(res.blocked, true);
    assert.equal(res.reason, "missing_timing");
  });

  it("still blocks instant submissions", async () => {
    const res = await runAntiSpamChecks({
      name: "John Smith",
      _formLoadedAt: Date.now(),
    });
    assert.equal(res.blocked, true);
    assert.equal(res.reason, "too_fast");
  });

  it("allows a plausibly-timed clean payload", async () => {
    const res = await runAntiSpamChecks({
      name: "John Smith",
      email: "john@example.com",
      message: "I'd like to book a trip to Greece.",
      _formLoadedAt: Date.now() - 30_000,
    });
    assert.equal(res.blocked, false);
  });
});

describe("runAntiSpamChecks — doubtful enquiries are delivered with a mark", () => {
  const OWN_PAGE = "https://www.jetset-travel.com";
  const RANDOM = ["JbpIUbHwXqmrjhvjtzjbHsz", "BOhSKMQsNZhNfnXQOrXIBcQ"];
  const KEYS = ["NODE_ENV", "RECAPTCHA_SECRET_KEY", "RECAPTCHA_ALLOWED_HOSTNAMES"];
  const verified = { success: true, score: 0.9, action: "contact", hostname: "www.jetset-travel.com" };
  let savedEnv, savedFetch, answer, asked;

  beforeEach(() => {
    savedEnv = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));
    savedFetch = globalThis.fetch;
    process.env.NODE_ENV = "production";
    process.env.RECAPTCHA_SECRET_KEY = "test-secret-not-real";
    delete process.env.RECAPTCHA_ALLOWED_HOSTNAMES;
    answer = async () => Response.json(verified);
    asked = 0;
    globalThis.fetch = (...args) => { asked++; return answer(...args); };
  });
  afterEach(() => {
    globalThis.fetch = savedFetch;
    for (const key of KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  });

  const run = (patch = {}, origin = OWN_PAGE) => runAntiSpamChecks({
    name: "Anna Example", email: "anna@example.com", message: "Two people to London in May.",
    website: "", _formLoadedAt: Date.now() - 30_000, _formSentAt: Date.now(), _recaptchaToken: "token", ...patch,
  }, "contact", origin);

  it("has no doubts about an ordinary enquiry", async () => {
    assert.deepEqual(await run(), { blocked: false, doubts: [] });
  });

  it("has no doubts about company names and routes made of short codes", async () => {
    assert.deepEqual(await run({ companyName: "PwC Cyprus", route: "LCA-DXB-BKK-SGN-HKG" }), { blocked: false, doubts: [] });
  });

  it("has no doubts about a visitor whose clock runs 58 seconds fast", async () => {
    const sentAt = Date.now() + 58_000;
    assert.deepEqual(await run({ _formLoadedAt: sentAt - 60_000, _formSentAt: sentAt }), { blocked: false, doubts: [] });
  });

  it("looks for random letters in every free-text field", async () => {
    for (const field of ["name", "message", "companyName", "notes", "specialRequirements", "requirements", "organisation", "route", "destinations"]) {
      assert.deepEqual(await run({ [field]: RANDOM[0] }), { blocked: false, doubts: ["random_text"] }, field);
    }
  });

  it("delivers when the browser could not reach Google", async () => {
    assert.deepEqual(await run({ _recaptchaToken: null }), { blocked: false, doubts: ["recaptcha"] });
  });

  it("delivers when Google gives a low score", async () => {
    answer = async () => Response.json({ ...verified, score: 0.3 });
    assert.deepEqual(await run(), { blocked: false, doubts: ["recaptcha"] });
  });

  it("delivers when Google's own service is down", async () => {
    answer = async () => { throw new Error("offline"); };
    assert.deepEqual(await run(), { blocked: false, doubts: ["recaptcha"] });
  });

  it("delivers when a password manager filled the hidden box", async () => {
    assert.deepEqual(await run({ website: "https://my-company.example" }), { blocked: false, doubts: ["hidden_field"] });
  });

  it("delivers when only one box looks like random letters", async () => {
    assert.deepEqual(await run({ message: RANDOM[0] }), { blocked: false, doubts: ["random_text"] });
  });

  it("refuses random letters in two boxes without asking Google", async () => {
    assert.equal((await run({ name: RANDOM[0], message: RANDOM[1] })).blocked, true);
    assert.equal(asked, 0);
  });

  it("refuses random letters together with any other doubt", async () => {
    assert.equal((await run({ message: RANDOM[0], _recaptchaToken: null })).blocked, true);
    assert.equal((await run({ message: RANDOM[0], website: "x" })).blocked, true);
  });

  it("refuses a filled hidden box without Google's approval", async () => {
    assert.equal((await run({ website: "x", _recaptchaToken: null })).blocked, true);
  });

  for (const origin of [null, "", "null", "https://other.example", "https://www.jetset-travel.com.other.example", "https://other-jetset-travel.com", "not a url"]) {
    it(`refuses an unconfirmed submission that did not come from our pages (${JSON.stringify(origin)})`, async () => {
      assert.equal((await run({ _recaptchaToken: null }, origin)).blocked, true);
    });
  }

  it("still refuses submissions without a time or within three seconds", async () => {
    assert.deepEqual(await run({ _formLoadedAt: undefined }), { blocked: true, reason: "missing_timing" });
    const now = Date.now();
    assert.deepEqual(await run({ _formLoadedAt: now - 500, _formSentAt: now }), { blocked: true, reason: "too_fast" });
  });

  it("accepts pages of the hosts set for a preview", async () => {
    process.env.RECAPTCHA_ALLOWED_HOSTNAMES = "preview.example";
    assert.equal((await run({ _recaptchaToken: null }, "https://preview.example")).blocked, false);
    assert.equal((await run({ _recaptchaToken: null }, OWN_PAGE)).blocked, true);
  });
});
