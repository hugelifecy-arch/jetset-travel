import { z } from "zod";
import { createPrivateEnquirySchema } from "@/lib/private-enquiry-schema";
import { readJsonObject } from "@/lib/json-body";
import { deliverEnquiry } from "@/lib/email/deliver-enquiry";
import { emailRow, notificationEmail, emailLocale } from "@/lib/email/templates";
import { runAntiSpamChecks, type SpamDoubt } from "@/lib/anti-spam";
import { getClientIp } from "@/lib/client-ip";
import { fail, rateLimitGuard, stripMetaFields } from "@/lib/api-response";

export const runtime = "nodejs";

/* ------------------------------------------------------------------ */
/*  Schema                                                             */
/* ------------------------------------------------------------------ */

/* Deliberately minimal — the Private & Family Office page asks only who is
   enquiring and how they prefer to be contacted. No budget, dates or trip
   type. Max lengths mirror the other lead routes' caps so an oversized
   payload can't be relayed into a multi-megabyte staff email. */
const privateEnquirySchema = createPrivateEnquirySchema({
  required: "Required", invalidEmail: "Invalid email", invalidPhone: "Invalid phone",
});

function buildNotification(data: z.infer<typeof privateEnquirySchema>, attribution: unknown, doubts: SpamDoubt[]): string {
  const rows = [
    ["Name", data.name],
    data.organisation ? ["Organisation / Family Office", data.organisation] : null,
    ["Email", data.email],
    data.phone ? ["Phone", data.phone] : null,
    ["Preferred Contact", data.contactMethod],
    data.message ? ["Message", data.message] : null,
  ].filter(Boolean) as [string, string][];

  return notificationEmail(
    "Private Clients — Introduction Request",
    rows.map(([label, value]) => emailRow(label, value)).join(""),
    attribution,
    doubts,
  );
}

/* ------------------------------------------------------------------ */
/*  Route handler                                                      */
/* ------------------------------------------------------------------ */

export async function POST(request: Request) {
  const ip = getClientIp(request);

  const limited = await rateLimitGuard(ip, "private-enquiry");
  if (limited) return limited;

  const input = await readJsonObject(request);
  if (!input.ok) return fail(input.error, input.status);
  const body = input.body;
  // Language of the page the visitor submitted from (EN/RU auto-reply).
  const locale = emailLocale(body.locale);

  /* Anti-spam checks */
  const spam = await runAntiSpamChecks(body, "private_enquiry", request.headers.get("origin"));
  if (spam.blocked) {
    console.log(`[private-enquiry] Spam blocked: ${spam.reason}`, ip);
    return fail("Submission rejected.", 400);
  }

  const result = privateEnquirySchema.safeParse(stripMetaFields(body));
  if (!result.success) {
    return fail("Validation failed.", 400);
  }

  const data = result.data;

  return deliverEnquiry({
    scope: "private-enquiry",
    doubts: spam.doubts,
    subject: "Private Clients — Introduction Request",
    html: buildNotification(data, body._attribution, spam.doubts),
    kind: "private",
    locale,
    visitor: { email: data.email, name: data.name },
  });
}
