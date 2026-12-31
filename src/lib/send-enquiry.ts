import { MIN_FILL_MS } from "./enquiry-limits.ts";

/** Why an enquiry was not confirmed; each has its own sentence in the form. */
export type SendFailure = "busy" | "refused" | "unconfirmed";

/** The server needs up to about 20 seconds when the email service is slow. */
export const ANSWER_WAIT_MS = 30_000;

/** Send an enquiry to one of our form routes. Null means that it was accepted. */
export async function postEnquiry(
  path: string,
  enquiry: Record<string, unknown>,
): Promise<SendFailure | null> {
  // Someone who filled in the boxes before the page was ready can press Send
  // at once. Wait instead of being refused as a robot (see anti-spam.ts).
  const loadedAt = Number(enquiry._formLoadedAt) || 0;
  const early = loadedAt + MIN_FILL_MS - Date.now();
  // A longer wait means that the clock was set back; the server accepts that.
  if (early > 0 && early <= MIN_FILL_MS) await new Promise((resolve) => setTimeout(resolve, early));

  // Chrome before 103 and Safari 15 have no ready-made signal with a time limit.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ANSWER_WAIT_MS);
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiry, _formSentAt: Date.now() }),
      signal: controller.signal,
    });
    const { ok, status } = response;
    // Something between the visitor and our server can answer in its place.
    if (ok) return (await response.json())?.success === true ? null : "unconfirmed";
    if (status === 429) return "busy";
    return status < 500 ? "refused" : "unconfirmed";
  } catch {
    return "unconfirmed";
  } finally {
    clearTimeout(timer);
  }
}
