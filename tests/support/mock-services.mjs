// Only loaded by the local production-build smoke runner, never by the app.
import { appendFileSync } from "node:fs";

if (process.env.JETSET_HTTP_SMOKE !== "1") throw new Error("Smoke adapter requires an isolated test process");

/** How long the stand-in email service takes for an address that starts with "slow-reply". */
const SLOW_REPLY_MS = 3_000;
/** Tries per Idempotency-Key. */
const attempts = new Map();

globalThis.fetch = async (input, init) => {
  const url = String(input);
  if (url === "https://www.google.com/recaptcha/api/siteverify") {
    const token = new URLSearchParams(init.body).get("response");
    return Response.json({
      success: token?.startsWith("smoke-") === true,
      score: 0.9,
      action: token?.slice(6),
      hostname: "localhost",
    });
  }
  if (url === "https://api.resend.com/emails") {
    const body = JSON.parse(init.body);
    const key = new Headers(init.headers).get("idempotency-key");
    const attempt = (attempts.get(key) ?? 0) + 1;
    attempts.set(key, attempt);
    if (body.to.startsWith("slow-reply")) await new Promise((resolve) => setTimeout(resolve, SLOW_REPLY_MS));
    const failed = body.html.includes("Delivery Failure") || body.to.startsWith("reply-fails") ||
      (body.html.includes("Passing Fault") && attempt < 3);
    // Synthetic payloads only; lets the smoke runner assert on what would be sent.
    if (process.env.JETSET_SMOKE_RECORD) {
      appendFileSync(process.env.JETSET_SMOKE_RECORD, `${JSON.stringify({ ...body, attempt, accepted: !failed })}\n`);
    }
    return failed ? new Response("Simulated email outage", { status: 503 }) : Response.json({ id: "smoke-email" });
  }
  throw new Error(`Unexpected outbound request in isolated smoke test: ${new URL(url).origin}`);
};
