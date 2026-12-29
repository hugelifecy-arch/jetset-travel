import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";

/** The part that runs in the visitor's browser, with a stand-in for the page. */
let load = 0;
const loader = () => import(`../src/lib/recaptcha.ts?load=${++load}`);
const settle = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };

describe("loading Google's spam check", () => {
  let scripts, savedKey;
  const hosts = () => scripts.map((script) => new URL(script.src).host);
  const arrive = (script, execute = async (_key, { action }) => `token-${action}`) => {
    window.grecaptcha = { ready: (run) => run(), execute };
    script.onload();
  };

  beforeEach(() => {
    mock.timers.enable({ apis: ["setTimeout"] });
    savedKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY = "site-key";
    scripts = [];
    globalThis.window = globalThis;
    globalThis.document = {
      createElement: () => ({ remove() { this.removed = true; } }),
      head: { appendChild: (script) => scripts.push(script) },
    };
  });
  afterEach(() => {
    mock.timers.reset();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.grecaptcha;
    if (savedKey === undefined) delete process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    else process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY = savedKey;
  });

  it("asks www.google.com first and only once", async () => {
    const { getRecaptchaToken, loadRecaptcha } = await loader();
    void loadRecaptcha();
    const token = getRecaptchaToken("contact");
    assert.deepEqual(hosts(), ["www.google.com"]);
    arrive(scripts[0]);
    assert.equal(await token, "token-contact");
    assert.equal(scripts.length, 1);
  });

  it("asks www.recaptcha.net as soon as the first address fails", async () => {
    const { getRecaptchaToken } = await loader();
    const token = getRecaptchaToken("quote");
    scripts[0].onerror();
    assert.deepEqual(hosts(), ["www.google.com", "www.recaptcha.net"]);
    arrive(scripts[1]);
    assert.equal(await token, "token-quote");
  });

  it("asks www.recaptcha.net after three seconds without an answer", async () => {
    const { getRecaptchaToken } = await loader();
    const token = getRecaptchaToken("quote");
    mock.timers.tick(2_900);
    assert.equal(scripts.length, 1);
    mock.timers.tick(200);
    assert.deepEqual(hosts(), ["www.google.com", "www.recaptcha.net"]);
    arrive(scripts[1]);
    assert.equal(await token, "token-quote");
  });

  it("uses the first address when it answers late", async () => {
    const { getRecaptchaToken } = await loader();
    const token = getRecaptchaToken("quote");
    mock.timers.tick(3_100);
    arrive(scripts[0]);
    assert.equal(await token, "token-quote");
  });

  it("gives up at once when both addresses are blocked, and tries again at the next submit", async () => {
    const { getRecaptchaToken } = await loader();
    const token = getRecaptchaToken("quote");
    scripts[0].onerror();
    scripts[1].onerror();
    assert.equal(await token, null);
    void getRecaptchaToken("quote");
    assert.equal(scripts.length, 3);
  });

  for (const [name, prepare] of [
    ["nothing answers", () => {}],
    ["the script loads but never becomes ready", () => { window.grecaptcha = { ready() {} }; }],
    ["the token never arrives", () => { window.grecaptcha = { ready: (run) => run(), execute: () => new Promise(() => {}) }; }],
  ]) {
    it(`keeps the visitor waiting for six seconds at most when ${name}`, async () => {
      const { getRecaptchaToken } = await loader();
      prepare();
      let result = "waiting";
      void getRecaptchaToken("quote").then((token) => { result = token; });
      mock.timers.tick(5_900);
      await settle();
      assert.equal(result, "waiting");
      mock.timers.tick(200);
      await settle();
      assert.equal(result, null);
    });
  }

  it("returns null when Google refuses to give a token", async () => {
    const { getRecaptchaToken } = await loader();
    const token = getRecaptchaToken("quote");
    arrive(scripts[0], async () => { throw new Error("no"); });
    assert.equal(await token, null);
  });

  it("does nothing without a site key", async () => {
    delete process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    const { getRecaptchaToken } = await loader();
    assert.equal(await getRecaptchaToken("quote"), null);
    assert.equal(scripts.length, 0);
  });
});
