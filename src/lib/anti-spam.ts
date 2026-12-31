/* ------------------------------------------------------------------ */
/*  Server-side anti-spam utilities                                    */
/* ------------------------------------------------------------------ */

import { MIN_FILL_MS } from "./enquiry-limits.ts";

const HASHTAG_OR_LINK = /^\W*#|https?:\/\/|www\.|@|\.[a-z]{2,}\//i;

/**
 * Detect random letters in a form text field, one word at a time: a long word
 * that changes between capital and small letters all the time, or a very long
 * word with almost no vowels. Names, companies, airport codes and links pass.
 * Skips non-Latin text (e.g. Russian).
 */
export function isGibberish(text: string): boolean {
  if (!text) return false;
  // Hashtags, links and addresses are not ordinary words and are left out.
  // Accents and digits are removed (Nguyễn → Nguyen), a stretched letter is
  // shortened (hmmmmm → hm), then everything that is not a letter ends a word.
  // An itinerary (LCA-DXB-BKK, LCAtoDXBtoBKK) falls apart into short pieces.
  const words = text
    .split(/\s+/)
    .filter((piece) => !HASHTAG_OR_LINK.test(piece))
    .join(" ")
    // Loose accents go first: sorting thousands of them would hold up the server.
    .replace(/\p{M}+/gu, "")
    .normalize("NFD")
    .replace(/[\p{M}\d]/gu, "")
    .replace(/(.)\1{2,}/gi, "$1")
    .replace(/([A-Z]{3})to(?=[A-Z]{3})/g, "$1 ")
    .split(/[^A-Za-z]+/);

  return words.some((word) => {
    if (word.length < 12) return false;
    // Capital letters split a word into parts: MedMarineCrewMgmtLtd has 5,
    // eRalsJQDSzZuINHRdK has 8.
    const parts = word.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+/g)?.length ?? 1;
    if (parts >= 6 && word.length / parts < 4) return true;
    const vowels = word.match(/[aeiouy]/gi)?.length ?? 0;
    return word.length >= 16 && vowels / word.length < 0.12;
  });
}

/** Free-text fields worth checking for gibberish */
const GIBBERISH_FIELDS = [
  "name",
  "message",
  "companyName",
  "notes",
  "specialRequirements",
  "requirements",
  "organisation",
  "route",
  "destinations",
] as const;

/** Names of the free-text fields that hold random letters. */
export function gibberishFields(data: Record<string, unknown>): string[] {
  return GIBBERISH_FIELDS.filter((field) => {
    const value = data[field];
    return typeof value === "string" && isGibberish(value);
  });
}

/**
 * True when a form was sent within 3 seconds after it appeared (bots fill
 * forms instantly). Both times come from the visitor's own clock, so a clock
 * that runs fast or slow makes no difference. A page opened before this field
 * existed sends no `formSentAt`; then our clock stands in, and a time in the
 * future only means that the visitor's clock runs fast.
 */
export function isSubmittedTooFast(formLoadedAt: unknown, formSentAt?: unknown): boolean {
  if (typeof formLoadedAt !== "number" || formLoadedAt <= 0) return false;
  const sentAt = typeof formSentAt === "number" && formSentAt > 0 ? formSentAt : Date.now();
  const elapsed = sentAt - formLoadedAt;
  return elapsed >= 0 && elapsed < MIN_FILL_MS;
}

/** Hosts that serve our forms; previews can be added through the environment. */
function ownHostnames(): Set<string> {
  return new Set(
    (process.env.RECAPTCHA_ALLOWED_HOSTNAMES || "www.jetset-travel.com,jetset-travel.com")
      .split(",").map((host) => host.trim().toLowerCase()).filter(Boolean),
  );
}

/** Browsers name the sending page's address in the Origin header; simple scripts do not. */
function isOwnPage(origin: string | null): boolean {
  if (!origin || !URL.canParse(origin)) return false;
  return ownHostnames().has(new URL(origin).hostname);
}

/** Verify server-issued reCAPTCHA evidence for this form and deployment. */
export async function verifyRecaptcha(
  token: unknown,
  expectedAction: string = "submit",
): Promise<boolean> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY?.trim();
  if (!secretKey || secretKey === "your_recaptcha_secret_key") {
    // Local development can run without Google credentials. On the live
  // site every enquiry then counts as unconfirmed.
    if (process.env.NODE_ENV === "production") {
      console.error("[anti-spam] reCAPTCHA configuration missing");
      return false;
    }
    return true;
  }
  if (typeof token !== "string" || !token.trim()) return false;

  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: secretKey, response: token }).toString(),
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as {
      success?: boolean; score?: number; action?: string; hostname?: string;
    } | null;
    return data?.success === true &&
      typeof data.score === "number" && Number.isFinite(data.score) &&
      data.score >= 0.5 && data.score <= 1 &&
      data.action === expectedAction && typeof data.hostname === "string" &&
      ownHostnames().has(data.hostname.toLowerCase());
  } catch {
    console.error("[anti-spam] reCAPTCHA verification unavailable");
    return false;
  }
}

/* ------------------------------------------------------------------ */
/*  All checks on a raw request body                                   */
/* ------------------------------------------------------------------ */

/** What made us unsure about an enquiry that is delivered all the same. */
export type SpamDoubt = "recaptcha" | "hidden_field" | "random_text";

export type AntiSpamResult =
  | { blocked: true; /** For the log, not for the visitor. */ reason: string }
  | { blocked: false; doubts: SpamDoubt[] };

/**
 * One doubt alone does not refuse an enquiry: an ad blocker or an office
 * firewall can stop Google's check, and a password manager can fill the
 * hidden box. Such enquiries reach the office with a mark (at most 30 a day,
 * see daily-limits.ts). Refused are submissions without a time or within
 * three seconds, random letters in several fields or together with another
 * doubt, and anything Google did not confirm that also filled the hidden box
 * or did not come from one of our pages.
 */
export async function runAntiSpamChecks(
  body: Record<string, unknown>,
  expectedAction: string = "submit",
  origin: string | null = null,
): Promise<AntiSpamResult> {
  if (typeof body._formLoadedAt !== "number" || !Number.isFinite(body._formLoadedAt) || body._formLoadedAt <= 0) {
    return { blocked: true, reason: "missing_timing" };
  }
  if (isSubmittedTooFast(body._formLoadedAt, body._formSentAt)) {
    return { blocked: true, reason: "too_fast" };
  }

  const randomFields = gibberishFields(body);
  if (randomFields.length > 1) {
    return { blocked: true, reason: `random_text:${randomFields.join(",")}` };
  }

  const confirmed = await verifyRecaptcha(body._recaptchaToken, expectedAction);
  const hiddenFieldFilled = Boolean(body.website);
  const doubts: SpamDoubt[] = [];
  if (!confirmed) doubts.push("recaptcha");
  if (hiddenFieldFilled) doubts.push("hidden_field");
  if (randomFields.length) doubts.push("random_text");

  const blocked =
    (randomFields.length > 0 && doubts.length > 1) ||
    (!confirmed && (hiddenFieldFilled || !isOwnPage(origin)));
  return blocked ? { blocked, reason: doubts.join("+") } : { blocked, doubts };
}
