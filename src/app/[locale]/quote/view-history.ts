/**
 * The Back key on the quote page. Every view (trip types, a form, a step of
 * the luxury form) is an entry of its own in the browser history, so that Back
 * goes one view back instead of leaving the page. The address stays the same.
 */
export type QuoteBranch = "corporate" | "luxury" | "vip" | null;
export type QuoteView = { branch: QuoteBranch; step: number };
export type ViewHistory = ReturnType<typeof createViewHistory>;

type Page = Pick<Window, "history" | "addEventListener" | "removeEventListener" | "setTimeout" | "clearTimeout">;

const isSame = (a: QuoteView, b: QuoteView) => a.branch === b.branch && a.step === b.step;

export function createViewHistory(page: Page, first: QuoteView, onShow: (view: QuoteView) => void) {
  /** Marks our entries: a form of an earlier visit holds no text any more. */
  const visit = Math.random();
  /** The views before the present one; the first stands in the page's own entry. */
  const trail: QuoteView[] = [first];
  let depth = 0;
  /** Where we are on the way to: the browser goes back a moment later. */
  let goal: number | null = null;
  let arrived = () => {};
  let closed = false;

  // Next.js keeps marks of its own in every entry and reloads the page at one without them.
  let marks: object = page.history.state;
  const entry = () => {
    marks = page.history.state ?? marks;
    return { ...marks, quoteView: { ...trail[depth], depth, visit } };
  };

  const travel = (to: number) => {
    const moving = goal !== null;
    goal = to;
    if (!moving) page.history.go(to - depth);
    return new Promise<void>((resolve) => {
      const done = () => { goal = null; resolve(); };
      const limit = page.setTimeout(done, 1000);
      arrived = () => {
        page.clearTimeout(limit);
        done();
      };
    });
  };

  const onPopState = ({ state }: PopStateEvent) => {
    // A jump inside the page (skip link) adds an empty entry; the view stays.
    if (!state) return page.history.replaceState(entry(), "");
    const saved = state.quoteView;
    depth = saved?.depth ?? 0;
    trail[depth] = saved?.visit === visit ? { branch: saved.branch, step: saved.step } : first;
    if (goal !== null && depth > goal) return page.history.go(goal - depth);
    onShow(trail[depth]);
    arrived();
  };
  page.addEventListener("popstate", onPopState);

  // After a reload or a visit to another page the forms are empty again:
  // go back to the first entry, or Back would lead through empty steps.
  const start = page.setTimeout(() => {
    const saved = page.history.state?.quoteView;
    if (!saved || saved.visit === visit || saved.depth === 0) return;
    depth = saved.depth;
    trail[depth] = first;
    void travel(0);
  }, 0);

  /** Show a view as a new entry; with `from`, only if that view is still on the screen. */
  const open = (view: QuoteView, from?: QuoteView) => {
    if (closed || (from && !isSame(trail[depth], from))) return;
    // A link to this page replaces our entry with a bare one.
    if (depth > 0 && !page.history.state?.quoteView) page.history.replaceState(entry(), "");
    depth += 1;
    trail.length = depth;
    trail[depth] = view;
    page.history.pushState(entry(), "");
    onShow(view);
  };

  return {
    open,
    /** Go back to an earlier view; open it if there was none. */
    returnTo(view: QuoteView) {
      if (closed || goal !== null) return;
      let to = depth - 1;
      while (to >= 0 && !(trail[to] && isSame(trail[to], view))) to -= 1;
      if (to < 0) open(view);
      else void travel(to);
    },
    /** Make sure that this view is on the screen. */
    bring(view: QuoteView) {
      if (!closed && !isSame(trail[depth], view)) open(view);
    },
    /** Back to the page's own entry; the next press of Back then leaves the page. */
    async toStart() {
      if (closed || depth === 0) return;
      await travel(0);
      // The browser first puts the page back to where it was scrolled before.
      await new Promise((resolve) => page.setTimeout(() => resolve(undefined), 50));
    },
    close() {
      closed = true;
      page.clearTimeout(start);
      page.removeEventListener("popstate", onPopState);
    },
  };
}
