/** Why an enquiry was not confirmed; each has its own sentence in the form. */
export type SendFailure = "busy" | "refused" | "unconfirmed";

/** The server needs up to about 20 seconds when the email service is slow. */
export const ANSWER_WAIT_MS = 30_000;

/** Send an enquiry to one of our form routes. Null means that it was accepted. */
export async function postEnquiry(
  path: string,
  enquiry: Record<string, unknown>,
): Promise<SendFailure | null> {
  // Chrome before 103 and Safari 15 have no ready-made signal with a time limit.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ANSWER_WAIT_MS);
  try {
    const { ok, status } = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
      signal: controller.signal,
    });
    if (ok) return null;
    if (status === 429) return "busy";
    return status < 500 ? "refused" : "unconfirmed";
  } catch {
    return "unconfirmed";
  } finally {
    clearTimeout(timer);
  }
}
