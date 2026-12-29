import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { sendResendEmail } from "../src/lib/email/resend.ts";

const ENDPOINT = "https://api.resend.com/emails";
const SANDBOX = "JetSet Travel <onboarding@resend.dev>";

function mockFetch(responses) {
  const calls = [];
  const queue = [...responses];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    const next = queue.shift();
    if (!next) throw new Error("no mock response queued");
    return next;
  };
  return calls;
}

function jsonOk(body = { id: "stub" }) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

function errorResponse(status, text) {
  return new Response(text, { status });
}

describe("sendResendEmail — unverified-sender fallback", () => {
  let originalFetch;
  let originalWarn;
  let warnings;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    originalWarn = console.warn;
    warnings = [];
    console.warn = (...args) => warnings.push(args.join(" "));
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    console.warn = originalWarn;
  });

  it("returns the parsed JSON when the first send succeeds", async () => {
    const calls = mockFetch([jsonOk({ id: "abc-123" })]);
    const result = await sendResendEmail("re_test", {
      from: "JetSet Travel <noreply@jetset-travel.com>",
      to: "info@jetset.com.cy",
      subject: "hi",
      html: "<p>hi</p>",
    });
    assert.deepEqual(result, { id: "abc-123" });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, ENDPOINT);
  });

  it("retries with the sandbox sender when the custom domain is unverified", async () => {
    const calls = mockFetch([
      errorResponse(
        403,
        JSON.stringify({
          statusCode: 403,
          message: "The jetset-travel.com domain is not verified.",
        }),
      ),
      jsonOk({ id: "sandbox-ok" }),
    ]);

    const result = await sendResendEmail("re_test", {
      from: "JetSet Travel <noreply@jetset-travel.com>",
      to: "info@jetset.com.cy",
      subject: "hi",
      html: "<p>hi</p>",
    });

    assert.deepEqual(result, { id: "sandbox-ok" });
    assert.equal(calls.length, 2);
    assert.equal(
      calls[0].body.from,
      "JetSet Travel <noreply@jetset-travel.com>",
    );
    assert.equal(calls[1].body.from, SANDBOX);
    // Same to/subject/html preserved on the retry
    assert.equal(calls[1].body.to, "info@jetset.com.cy");
    assert.equal(calls[1].body.subject, "hi");
    assert.ok(warnings.some((msg) => msg.includes("sandbox sender")));
  });

  it("does not retry on a 403 whose message is not a verification failure", async () => {
    const calls = mockFetch([errorResponse(403, "Forbidden: API key disabled")]);
    await assert.rejects(
      () =>
        sendResendEmail("re_test", {
          from: "JetSet Travel <noreply@jetset-travel.com>",
          to: "info@jetset.com.cy",
          subject: "hi",
          html: "<p>hi</p>",
        }),
      /Resend API error \(403\)/,
    );
    assert.equal(calls.length, 1);
  });

  it("does not retry when the sender is already the sandbox", async () => {
    const calls = mockFetch([
      errorResponse(403, "The sandbox can only send to the account owner, not verified recipient."),
    ]);
    await assert.rejects(
      () =>
        sendResendEmail("re_test", {
          from: SANDBOX,
          to: "visitor@example.com",
          subject: "auto-reply",
          html: "<p>hi</p>",
        }),
      /Resend API error \(403\)/,
    );
    assert.equal(calls.length, 1);
  });

  it("does not retry on validation errors (422)", async () => {
    const calls = mockFetch([errorResponse(422, "Invalid `to` field.")]);
    await assert.rejects(
      () =>
        sendResendEmail("re_test", {
          from: "JetSet Travel <noreply@jetset-travel.com>",
          to: "",
          subject: "hi",
          html: "<p>hi</p>",
        }),
      /Resend API error \(422\)/,
    );
    assert.equal(calls.length, 1);
  });

  it("surfaces both the original error and the sandbox-retry error when the retry also fails", async () => {
    mockFetch([
      errorResponse(403, "Domain is not verified."),
      errorResponse(403, "Sandbox can only send to the account owner."),
    ]);
    await assert.rejects(
      () =>
        sendResendEmail("re_test", {
          from: "JetSet Travel <noreply@jetset-travel.com>",
          to: "visitor@example.com",
          subject: "auto-reply",
          html: "<p>hi</p>",
        }),
      /sandbox retry also failed/,
    );
  });
});

describe("sendResendEmail — three tries for a passing fault", () => {
  const payload = { from: "JetSet Travel <quotes@example.invalid>", to: "office@example.invalid", subject: "hi", html: "<p>hi</p>" };
  const busy = () => errorResponse(503, JSON.stringify({ name: "service_unavailable" }));
  let originalFetch, originalSetTimeout, waits;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    originalSetTimeout = globalThis.setTimeout;
    waits = [];
    // Skip the pauses between two tries, but note how long they would be.
    globalThis.setTimeout = (fn, ms) => { waits.push(ms); return originalSetTimeout(fn, 0); };
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
    globalThis.setTimeout = originalSetTimeout;
  });

  /** Each entry is a Response, or an Error to throw. */
  function answers(...queue) {
    const calls = [];
    globalThis.fetch = async (url, init) => {
      calls.push({ key: new Headers(init.headers).get("idempotency-key"), body: JSON.parse(init.body) });
      const next = queue.shift();
      if (next instanceof Error) throw next;
      return next;
    };
    return calls;
  }

  for (const [fault, make] of [
    ["the service is unavailable (503)", busy],
    ["an unexpected error (500)", () => errorResponse(500, "{}")],
    ["the connection breaks", () => new TypeError("fetch failed")],
    ["too many requests in one second (429)", () => errorResponse(429, JSON.stringify({ name: "rate_limit_exceeded" }))],
    ["the first try is still being processed (409)", () => errorResponse(409, JSON.stringify({ name: "concurrent_idempotent_requests" }))],
  ]) {
    it(`tries again when ${fault}`, async () => {
      const calls = answers(make(), make(), jsonOk({ id: "third" }));
      assert.deepEqual(await sendResendEmail("re_test", payload), { id: "third" });
      assert.equal(calls.length, 3);
    });
  }

  it("uses one key for all tries, so the email is sent once", async () => {
    const calls = answers(busy(), busy(), jsonOk());
    await sendResendEmail("re_test", payload);
    assert.ok(calls[0].key?.length >= 16);
    assert.deepEqual(new Set(calls.map((call) => call.key)).size, 1);
  });

  it("uses a new key for the next email", async () => {
    const calls = answers(jsonOk(), jsonOk());
    await sendResendEmail("re_test", payload);
    await sendResendEmail("re_test", payload);
    assert.notEqual(calls[0].key, calls[1].key);
  });

  it("uses a new key for the sandbox sender, because the email is different", async () => {
    const calls = answers(errorResponse(403, "The domain is not verified."), jsonOk());
    const warn = console.warn;
    console.warn = () => {};
    try { await sendResendEmail("re_test", payload); } finally { console.warn = warn; }
    assert.notEqual(calls[0].key, calls[1].key);
  });

  it("gives up after the third try", async () => {
    const calls = answers(busy(), busy(), busy(), jsonOk());
    await assert.rejects(() => sendResendEmail("re_test", payload), /Resend API error \(503\)/);
    assert.equal(calls.length, 3);
    assert.ok(waits.reduce((sum, ms) => sum + ms, 0) <= 3_000, `pauses too long: ${waits}`);
  });

  it("keeps asking while the first try is still being processed", async () => {
    const stillWorking = () => errorResponse(409, JSON.stringify({ name: "concurrent_idempotent_requests" }));
    const calls = answers(new TypeError("fetch failed"), stillWorking(), stillWorking(), stillWorking(), jsonOk({ id: "first" }));
    assert.deepEqual(await sendResendEmail("re_test", payload), { id: "first" });
    assert.equal(calls.length, 5);
    assert.equal(new Set(calls.map((call) => call.key)).size, 1);
  });

  it("takes the status 200 as accepted, even when the rest of the answer is cut off", async () => {
    const calls = answers(new Response('{"id":', { status: 200 }), jsonOk());
    await sendResendEmail("re_test", payload);
    assert.equal(calls.length, 1);
  });

  describe("time limits", () => {
    let savedNow, savedTimeout, clock, tries;
    beforeEach(() => {
      savedNow = Date.now;
      savedTimeout = AbortSignal.timeout;
      clock = 1_800_000_000_000;
      tries = [];
      Date.now = () => clock;
      AbortSignal.timeout = (ms) => ({ ms });
      globalThis.setTimeout = (fn, ms) => { clock += ms; return originalSetTimeout(fn, 0); };
    });
    afterEach(() => {
      Date.now = savedNow;
      AbortSignal.timeout = savedTimeout;
    });

    it("ends within 15 seconds when the service stays silent", async () => {
      const started = clock;
      globalThis.fetch = async (url, init) => {
        tries.push(init.signal.ms);
        clock += init.signal.ms;
        throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
      };
      await assert.rejects(() => sendResendEmail("re_test", payload), /timeout/);
      assert.ok(clock - started <= 15_000, `${clock - started} ms`);
      assert.ok(tries.length >= 2, `${tries.length} tries`);
      for (const ms of tries) assert.ok(ms >= 2_000 && ms <= 8_000, `${ms} ms for one try`);
    });

    it("ends within 15 seconds when the first try is never finished", async () => {
      const started = clock;
      globalThis.fetch = async () => errorResponse(409, JSON.stringify({ name: "concurrent_idempotent_requests" }));
      await assert.rejects(() => sendResendEmail("re_test", payload), /\(409\)/);
      assert.ok(clock - started > 5_000 && clock - started <= 15_000, `${clock - started} ms`);
    });
  });

  it("reports the broken connection when all tries fail", async () => {
    answers(new TypeError("fetch failed"), new TypeError("fetch failed"), new TypeError("fetch failed"));
    await assert.rejects(() => sendResendEmail("re_test", payload), /fetch failed/);
  });

  for (const [reason, status, name] of [
    ["the daily quota is used up", 429, "daily_quota_exceeded"],
    ["the monthly quota is used up", 429, "monthly_quota_exceeded"],
    ["the key was used for another email", 409, "invalid_idempotent_request"],
    ["the key is not valid", 401, "validation_error"],
  ]) {
    it(`does not try again when ${reason}`, async () => {
      const calls = answers(errorResponse(status, JSON.stringify({ name })), jsonOk());
      await assert.rejects(() => sendResendEmail("re_test", payload), new RegExp(`\\(${status}\\).*${name}`));
      assert.equal(calls.length, 1);
    });
  }
});
