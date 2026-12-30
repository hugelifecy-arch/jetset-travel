/**
 * Move keyboard focus to an element and bring it into view without the
 * browser's own focus scroll, which can leave it tucked under the sticky
 * header. Smooth scrolling only when the visitor has not asked for reduced
 * motion.
 */
export function focusAndReveal(
  focusTarget: HTMLElement | null | undefined,
  options: { scrollTarget?: HTMLElement | null; block?: ScrollLogicalPosition } = {},
): void {
  if (!focusTarget) return;
  focusTarget.focus({ preventScroll: true });
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  (options.scrollTarget ?? focusTarget).scrollIntoView({
    block: options.block ?? "center",
    behavior: reduce ? "auto" : "smooth",
  });
}

/**
 * Show a view from its top after it has replaced another one, a moment later:
 * after a press of Back the browser first restores the old scroll position.
 * Returns the clean-up for an effect.
 */
export function revealView(heading: HTMLElement | null, top: HTMLElement | null): () => void {
  const timer = setTimeout(() => focusAndReveal(heading, { scrollTarget: top, block: "start" }), 50);
  return () => clearTimeout(timer);
}

/**
 * Bring a box with a mistake into view near the top of the screen, with its
 * label above and the reason below it: the cookie box and the call bar can
 * cover the lower half of a phone.
 */
export function revealInvalid(box: HTMLElement | null | undefined): void {
  const group = box?.closest("fieldset") ?? box?.parentElement;
  if (group) group.style.scrollMarginTop = "6rem"; // the page header
  focusAndReveal(box, { scrollTarget: group, block: "start" });
}

/**
 * The same for the first box with a mistake, in the order of the page. After
 * revealView: the form may have come back into view for this mistake.
 */
export function revealFirstInvalid(form: HTMLFormElement | null, errors: object): void {
  const boxes = Array.from(form?.elements ?? []) as HTMLInputElement[];
  const first = boxes.find(({ name }) => name && name in errors);
  setTimeout(() => revealInvalid(first), 100);
}
