/**
 * The answers of an enquiry form as plain text, for the visitor to send by
 * WhatsApp or email when the form could not. It never goes anywhere else.
 */

/** What a browser gives us of a form field; tests use plain objects. */
type Field = {
  type: string;
  value: string;
  checked?: boolean;
  labels?: ArrayLike<{ textContent: string | null }> | null;
  selectedOptions?: ArrayLike<{ text: string }>;
  textContent?: string | null;
  getAttribute?: (name: string) => string | null;
  closest: (selector: string) => { querySelector: (selector: string) => { textContent: string | null } | null } | null;
};

const plain = (text: string | null | undefined) => (text ?? "").replace(/\s+/g, " ").replace(/\s*\*\s*$/, "").trim();

/** "Label: answer" for every filled field. The hidden box has no label and is left out. */
export function typedAnswers(form: { elements: Iterable<unknown> | ArrayLike<unknown> } | null): string[] {
  const answers: string[] = [];
  for (const field of Array.from((form?.elements ?? []) as ArrayLike<Field>)) {
    const label = plain(field.labels?.[0]?.textContent);
    switch (field.type) {
      case "checkbox":
      case "radio": {
        const group = plain(field.closest("fieldset")?.querySelector("legend")?.textContent);
        if (field.checked && label) answers.push(group ? `${group}: ${label}` : label);
        break;
      }
      case "button":
        // The travel types in the exit window are buttons.
        if (field.getAttribute?.("aria-pressed") === "true") answers.push(plain(field.textContent));
        break;
      case "submit":
      case "fieldset":
        break;
      default: {
        const value = field.selectedOptions ? field.value && field.selectedOptions[0]?.text : field.value;
        if (label && value?.trim()) answers.push(`${label}: ${value.trim()}`);
      }
    }
  }
  return answers;
}

/** Length inside a link; email programs want every line break as two characters. */
const linkLength = (text: string) => encodeURIComponent(text.replace(/\n/g, "\r\n")).length;

/**
 * Intro and answers in at most `max` characters of a link. When they are
 * longer, the longest answer is cut first and `shortened` says so at the end.
 */
export function fitEnquiryText(intro: string, lines: readonly string[], shortened: string, max: number): string {
  // Half an emoji (a text cut in the middle) cannot stand in a link.
  const answers = lines.map((line) => line.replace(/\p{Surrogate}/gu, "\ufffd"));
  const text = (note = "") => [intro, answers.join("\n"), note].filter(Boolean).join("\n\n");
  if (linkLength(text()) <= max) return text();

  const fits = () => linkLength(text(shortened)) <= max;
  while (answers.length && !fits()) {
    const longest = answers.reduce((found, line, i) => (line.length > answers[found].length ? i : found), 0);
    const letters = Array.from(answers[longest]);
    let keep = 0;
    let tooMany = letters.length;
    while (tooMany - keep > 1) {
      const middle = (keep + tooMany) >> 1;
      answers[longest] = `${letters.slice(0, middle).join("")}…`;
      if (fits()) keep = middle;
      else tooMany = middle;
    }
    if (keep) answers[longest] = `${letters.slice(0, keep).join("")}…`;
    else answers.splice(longest, 1);
  }
  return text(shortened);
}
