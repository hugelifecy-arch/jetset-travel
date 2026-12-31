/**
 * The Back key on the quote page. The fake page below keeps a list of entries
 * like a browser does: go() moves later, a jump inside the page adds an entry
 * without a state, and pushing removes the entries ahead.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createViewHistory } from "../src/app/[locale]/quote/view-history.ts";

const CHOICE = { branch: null, step: 0 };
const COMPANY = { branch: "corporate", step: 0 };
const VIP = { branch: "vip", step: 0 };
const LUX = [0, 1, 2].map((step) => ({ branch: "luxury", step }));
/** What Next.js keeps in the state of every entry; without it a Back press reloads the page. */
const MARKS = { __NA: true, tree: "quote" };

function fakePage(entries = [{ __NA: true, tree: "about" }, MARKS], index = entries.length - 1) {
  const listeners = new Set();
  let waiting = [];
  const fire = () => [...listeners].forEach((listener) => listener({ state: entries[index] }));
  const page = {
    history: {
      get state() { return entries[index]; },
      pushState(state) { entries = [...entries.slice(0, index + 1), state]; index += 1; },
      replaceState(state) { entries[index] = state; },
      go(by) { waiting.push(by); },
    },
    addEventListener: (_, listener) => listeners.add(listener),
    removeEventListener: (_, listener) => listeners.delete(listener),
    setTimeout: (...args) => setTimeout(...args),
    clearTimeout: (id) => clearTimeout(id),
    /** Carries out what go() asked for. */
    settle() { while (waiting.length) { index += waiting.shift(); fire(); } },
    press(by) { page.history.go(by); page.settle(); },
    skipLink() { page.history.pushState(null); fire(); },
    headerLink() { entries[index] = { ...MARKS }; },
    get index() { return index; },
    get entries() { return entries; },
  };
  return page;
}
function start(page, initial = CHOICE) {
  const shown = [];
  const views = createViewHistory(page, initial, (view) => shown.push(view));
  return { views, shown, now: () => shown.at(-1) ?? initial };
}

describe("Back on the quote page", () => {
  it("goes one view back, and forward again", () => {
    const page = fakePage();
    const { views, now } = start(page);
    for (const view of LUX) views.open(view);
    page.press(-1);
    assert.deepEqual(now(), LUX[1]);
    page.press(-1);
    page.press(-1);
    assert.deepEqual(now(), CHOICE);
    page.press(2);
    assert.deepEqual(now(), LUX[1]);
  });

  it("keeps what Next.js stores in every entry", () => {
    const page = fakePage();
    const { views } = start(page);
    views.open(LUX[0]);
    page.skipLink();
    views.open(LUX[1]);
    for (const entry of page.entries) assert.equal(entry.__NA, true);
  });

  it("opens the next view only from the view it was asked for", () => {
    const page = fakePage();
    const { views, now } = start(page, LUX[0]);
    views.open(LUX[1], LUX[0]);
    views.open(LUX[1], LUX[0]); // second tap on Next
    page.press(-1);
    assert.deepEqual(now(), LUX[0]);
    page.press(-1); // left the form while its rules were loading
    views.open(LUX[1], LUX[1]);
    assert.deepEqual(now(), LUX[0]);
  });

  it("returns to an earlier view, or opens it when there is none", () => {
    const page = fakePage();
    const { views, now } = start(page);
    for (const view of LUX) views.open(view);
    views.returnTo(CHOICE);
    views.returnTo(CHOICE); // second tap
    page.settle();
    assert.deepEqual([now(), page.index], [CHOICE, 1]);

    const linked = fakePage();
    const luxury = start(linked, LUX[0]);
    luxury.views.returnTo(CHOICE);
    assert.deepEqual([luxury.now(), linked.index], [CHOICE, 2]);
  });

  it("the skip link keeps the view, and one press still returns to the trip types", () => {
    const page = fakePage();
    const { views, shown, now } = start(page);
    views.open(LUX[0]);
    page.skipLink();
    assert.deepEqual(now(), LUX[0]);
    views.open(LUX[1]);
    views.returnTo(CHOICE);
    page.settle();
    assert.deepEqual([now(), page.index], [CHOICE, 1]);
    assert.ok(shown.length >= 3);
  });

  it("a link to the quote page inside a form does not lose the way back", () => {
    const page = fakePage();
    const { views, now } = start(page);
    views.open(LUX[0]);
    views.open(LUX[1]);
    page.headerLink();
    views.open(LUX[2]);
    page.press(-1);
    assert.deepEqual(now(), LUX[1]);
  });

  it("brings a form back whose enquiry was not sent", () => {
    const page = fakePage();
    const { views, shown, now } = start(page);
    views.open(COMPANY);
    views.bring(COMPANY);
    assert.equal(shown.length, 1);
    page.press(-1);
    views.bring(COMPANY);
    assert.deepEqual(now(), COMPANY);
  });
});

describe("after sending", () => {
  it("goes to the first entry, so that one press leaves the page", async () => {
    const page = fakePage();
    const { views } = start(page);
    for (const view of LUX) views.open(view);
    page.skipLink();
    const done = views.toStart();
    page.settle();
    await done;
    assert.equal(page.index, 1);
  });

  it("is ready at once when nothing was opened", async () => {
    const page = fakePage();
    await start(page, LUX[0]).views.toStart();
    assert.equal(page.index, 1);
  });

  it("does not wait for ever, and does not go too far after a tap on Back", async () => {
    const page = fakePage();
    const { views } = start(page);
    for (const view of LUX) views.open(view);
    views.returnTo(LUX[1]);
    const done = views.toStart();
    page.settle();
    assert.equal(page.index, 1);
    await done;
    views.open(COMPANY);
    await views.toStart(); // settle() is not called: the browser never answers
  });
});

describe("another page in between", () => {
  it("nothing happens to the page the visitor went to", async () => {
    const page = fakePage();
    const { views, shown } = start(page);
    views.open(COMPANY);
    page.history.pushState({ __NA: true, tree: "faq" });
    views.close();
    views.bring(COMPANY);
    views.open(VIP);
    views.returnTo(CHOICE);
    await views.toStart();
    page.settle();
    assert.deepEqual([page.index, shown.length], [3, 1]);
  });

  it("coming back or reloading starts at the first entry with the first view", async () => {
    const page = fakePage();
    const before = start(page);
    for (const view of LUX) before.views.open(view);
    before.views.close();
    const { views, now } = start(page);
    await new Promise((resolve) => setTimeout(resolve, 5));
    page.settle();
    assert.deepEqual([now(), page.index], [CHOICE, 1]);
    page.press(2); // entries of the earlier visit hold no text any more
    assert.deepEqual(now(), CHOICE);
    views.open(VIP);
    views.returnTo(CHOICE);
    page.settle();
    assert.deepEqual(now(), CHOICE);
  });
});
