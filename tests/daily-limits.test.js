import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";

/**
 * Two daily limits protect the email quota: enquiries that are delivered with
 * a "possible spam" mark, and automatic replies to one address. They count in
 * Upstash; without it each server counts for itself. When Upstash fails, no
 * server knows what the others let through, so each one allows only 5 marked
 * enquiries.
 */
let load = 0;
async function limits({ store }) {
  if (store) {
    process.env.UPSTASH_REDIS_REST_URL = "https://store.example.invalid";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token-not-real";
  } else {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  }
  globalThis.__dailyCounts = undefined;
  return import(`../src/lib/daily-limits.ts?load=${++load}`);
}
const allowedOf = async (times, ask) => {
  let allowed = 0;
  for (let i = 0; i < times; i++) if (await ask()) allowed++;
  return allowed;
};

describe("daily limits", () => {
  const KEYS = ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"];
  let savedEnv, savedFetch, savedWarn, savedError, commands, counters, storeWorks, RealDate;

  beforeEach(() => {
    savedEnv = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));
    savedFetch = globalThis.fetch;
    savedWarn = console.warn;
    savedError = console.error;
    RealDate = globalThis.Date;
    console.warn = () => {};
    console.error = () => {};
    commands = [];
    counters = new Map();
    storeWorks = true;
    globalThis.fetch = async (url, init) => {
      if (!storeWorks) throw new TypeError("fetch failed");
      assert.equal(url, "https://store.example.invalid/pipeline");
      const batch = JSON.parse(init.body);
      commands.push(...batch);
      return Response.json(batch.map(([command, key]) => {
        if (command !== "INCR") return { result: 1 };
        counters.set(key, (counters.get(key) ?? 0) + 1);
        return { result: counters.get(key) };
      }));
    };
  });
  afterEach(() => {
    globalThis.fetch = savedFetch;
    globalThis.Date = RealDate;
    console.warn = savedWarn;
    console.error = savedError;
    for (const key of KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  });

  const setDay = (day) => {
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [`${day}T10:00:00Z`])); }
      static now() { return new RealDate(`${day}T10:00:00Z`).getTime(); }
    };
  };

  for (const [name, store, works, marked] of [
    ["the shared store", true, true, 30],
    ["no store", false, true, 30],
    ["a store that is down", true, false, 5],
  ]) {
    it(`delivers at most ${marked} marked enquiries a day with ${name}`, async () => {
      setDay("2027-01-05");
      const { allowMarkedEnquiry } = await limits({ store });
      storeWorks = works;
      assert.equal(await allowedOf(40, allowMarkedEnquiry), marked);
      setDay("2027-01-06");
      assert.equal(await allowedOf(40, allowMarkedEnquiry), marked);
    });

    it(`sends at most 3 automatic replies a day to one address with ${name}`, async () => {
      setDay("2027-02-05");
      const { allowAutoReply } = await limits({ store });
      storeWorks = works;
      assert.equal(await allowedOf(6, () => allowAutoReply("anna@example.com")), 3);
      assert.equal(await allowAutoReply(" Anna@Example.COM "), false);
      assert.equal(await allowAutoReply("other@example.com"), true);
      setDay("2027-02-06");
      assert.equal(await allowAutoReply("anna@example.com"), true);
    });
  }

  it("counts on when the store stops during the day", async () => {
    setDay("2027-03-05");
    const { allowMarkedEnquiry } = await limits({ store: true });
    storeWorks = false;
    assert.equal(await allowedOf(6, allowMarkedEnquiry), 5);
    storeWorks = true;
    assert.equal(await allowMarkedEnquiry(), true);
  });

  it("allows only the small number when the store answers with an error", async () => {
    const { allowMarkedEnquiry } = await limits({ store: true });
    globalThis.fetch = async (url, init) =>
      Response.json(JSON.parse(init.body).map(() => ({ error: "ERR max requests limit exceeded" })));
    assert.equal(await allowedOf(10, allowMarkedEnquiry), 5);
  });

  it("does not start again when calls of two days overlap at midnight", async () => {
    const { allowMarkedEnquiry } = await limits({ store: true });
    storeWorks = false;
    let allowed = 0;
    for (let i = 0; i < 40; i++) {
      setDay(i % 2 ? "2027-04-06" : "2027-04-05");
      if (await allowMarkedEnquiry()) allowed++;
    }
    assert.ok(allowed <= 11, `${allowed} allowed`);
  });

  it("stores no email address and lets every counter expire within a day", async () => {
    const { allowAutoReply, allowMarkedEnquiry } = await limits({ store: true });
    await allowAutoReply("anna@example.com");
    await allowMarkedEnquiry();
    assert.doesNotMatch(JSON.stringify(commands), /anna|example\.com/i);
    const counted = commands.filter(([command]) => command === "INCR").map(([, key]) => key);
    const expiring = commands.filter(([command]) => command === "EXPIRE");
    assert.equal(counted.length, 2);
    assert.deepEqual(expiring.map(([, key]) => key), counted);
    // NX: a later use on the same day must not prolong the storage.
    for (const [, , seconds, condition] of expiring) {
      assert.equal(seconds, 86_400);
      assert.equal(condition, "NX");
    }
  });
});
