import type { z } from "zod";
import { cruiseSchema } from "@/lib/cruise-schema";
import { readJsonObject } from "@/lib/json-body";
import { deliverEnquiry } from "@/lib/email/deliver-enquiry";
import { emailRow, notificationEmail, emailLocale } from "@/lib/email/templates";
import { runAntiSpamChecks, type SpamDoubt } from "@/lib/anti-spam";
import { getClientIp } from "@/lib/client-ip";
import { fail, rateLimitGuard, stripMetaFields } from "@/lib/api-response";

export const runtime = "nodejs";

function buildNotification(data: z.infer<typeof cruiseSchema>, attribution: unknown, doubts: SpamDoubt[]): string {
  const rows = [
    ["Name", data.name],
    ["Email", data.email],
    data.phone ? ["Phone", data.phone] : null,
    data.country ? ["Country", data.country] : null,
    data.destination ? ["Destination", data.destination] : null,
    data.cruiseLine ? ["Cruise Line", data.cruiseLine] : null,
    data.dates ? ["Travel Dates", data.dates] : null,
    data.duration ? ["Duration", data.duration] : null,
    data.adults ? ["Adults", data.adults] : null,
    data.children ? ["Children", data.children] : null,
    data.cabin ? ["Cabin Preference", data.cabin] : null,
    data.budget ? ["Budget (per person)", data.budget] : null,
    data.occasion ? ["Special Occasion", data.occasion] : null,
    data.requirements ? ["Requirements", data.requirements] : null,
  ].filter(Boolean) as [string, string][];

  return notificationEmail(
    "New Cruise Enquiry",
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

  const limited = await rateLimitGuard(ip, "cruise-enquiry");
  if (limited) return limited;

  const input = await readJsonObject(request);
  if (!input.ok) return fail(input.error, input.status);
  const body = input.body;
  // Language of the page the visitor submitted from (EN/RU auto-reply).
  const locale = emailLocale(body.locale);

  /* Anti-spam checks */
  const spam = await runAntiSpamChecks(body, "cruise_enquiry", request.headers.get("origin"));
  if (spam.blocked) {
    console.log(`[cruise-enquiry] Spam blocked: ${spam.reason}`, ip);
    return fail("Submission rejected.", 400);
  }

  const result = cruiseSchema.safeParse(stripMetaFields(body));
  if (!result.success) {
    return fail("Validation failed.", 400);
  }

  const data = result.data;

  return deliverEnquiry({
    scope: "cruise-enquiry",
    doubts: spam.doubts,
    subject: `New Cruise Enquiry — ${data.name}${data.destination ? ` (${data.destination})` : ""}`,
    html: buildNotification(data, body._attribution, spam.doubts),
    kind: "cruise",
    locale,
    visitor: { email: data.email, name: data.name },
  });
}
