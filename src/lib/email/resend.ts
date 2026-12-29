import { randomUUID } from "node:crypto";

/**
 * Send a transactional email via the Resend HTTP API.
 *
 * We call Resend directly with `fetch` instead of the `resend` SDK so
 * the package doesn't need to be installed at runtime (and so its
 * transitive dependencies aren't pulled into the bundle or audit
 * surface). The REST API accepts snake_case `reply_to`, matching what
 * the callers already pass, so no payload transformation is needed.
 *
 * Self-healing on an unverified sender: if Resend rejects the
 * configured `from:` with a 403 "domain not verified" response — the
 * common failure mode when Vercel still has RESEND_FROM_EMAIL pointing
 * at a domain whose DKIM/SPF records aren't live yet — try again
 * with the sandbox sender `onboarding@resend.dev`. The sandbox always
 * delivers to the Resend account owner's inbox (the office inbox at
 * info@jetset.com.cy), so office-bound notifications still land
 * instead of dropping into the [LEAD_DELIVERY_FAILED] log. Visitor-
 * bound auto-replies will still 403 under the sandbox's
 * owner-only-delivery rule, but those are already caught non-fatally
 * by the callers.
 *
 * A passing fault (broken connection, provider error, too many requests in
 * one second) is tried again, up to three times in all for one sender. While
 * Resend is still busy with an earlier try, we keep asking until the time is
 * up. Every try carries the same Idempotency-Key, so Resend sends the email
 * once even if an earlier try reached it:
 * https://resend.com/docs/dashboard/emails/idempotency-keys
 *
 * Throws on any non-2xx response (including a failed sandbox retry)
 * with the status and response body so the caller's log line explains
 * why the send failed.
 */
const SANDBOX_FROM = "JetSet Travel <onboarding@resend.dev>";

/** Pauses before the second and the third try. */
const PAUSES_MS = [400, 1_200];
/** The visitor is waiting: all tries with one sender together may take this long. */
const TOTAL_MS = 15_000;
const ONE_TRY_MS = 8_000;
/** A try with less time than this has no chance. */
const SHORTEST_TRY_MS = 2_000;

/** Faults that can be gone a moment later. A used-up quota is not one of them. */
async function isPassingFault(response: Response): Promise<boolean> {
  if (response.status >= 500) return true;
  if (response.status !== 429 && response.status !== 409) return false;
  const text = await response.clone().text();
  return response.status === 429 ? !/quota/i.test(text) : text.includes("concurrent_idempotent_requests");
}

async function postEmail(apiKey: string, payload: Record<string, unknown>): Promise<Response> {
  const idempotencyKey = randomUUID();
  const deadline = Date.now() + TOTAL_MS;

  for (let attempt = 0; ; attempt++) {
    let pause: number | undefined = PAUSES_MS[attempt];
    const canTryAgain = () => pause !== undefined && deadline - Date.now() - pause >= SHORTEST_TRY_MS;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(payload),
        // A hung Resend call must not hold the serverless function until the
        // platform kills it.
        signal: AbortSignal.timeout(Math.min(ONE_TRY_MS, Math.max(deadline - Date.now(), 1))),
      });
      const passing = await isPassingFault(response);
      // 409: an earlier try is still being processed, so keep asking.
      if (passing && response.status === 409) pause ??= PAUSES_MS[PAUSES_MS.length - 1];
      if (!passing || !canTryAgain()) return response;
    } catch (error) {
      if (!canTryAgain()) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, pause));
  }
}

export async function sendResendEmail(
  apiKey: string,
  payload: Record<string, unknown>,
) {
  const response = await postEmail(apiKey, payload);

  if (response.ok) {
    // The status 200 is the acceptance; nobody needs the rest of the answer.
    return response.json().catch(() => null);
  }

  const errorText = await response.text();
  const from = typeof payload.from === "string" ? payload.from : "";
  const senderRejected =
    response.status === 403 &&
    /not verif|verify/i.test(errorText) &&
    from !== "" &&
    !from.includes("onboarding@resend.dev");

  if (!senderRejected) {
    throw new Error(`Resend API error (${response.status}): ${errorText}`);
  }

  const retry = await postEmail(apiKey, { ...payload, from: SANDBOX_FROM });

  if (retry.ok) {
    console.warn(
      `[resend] sender "${from}" rejected (403, unverified); delivered via sandbox sender`,
    );
    return retry.json().catch(() => null);
  }

  const retryText = await retry.text();
  throw new Error(
    `Resend API error (${response.status}): ${errorText} — sandbox retry also failed (${retry.status}): ${retryText}`,
  );
}
