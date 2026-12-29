import { z } from "zod";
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

/* Max lengths mirror the quote route's caps so an oversized payload can't
   be relayed into a multi-megabyte staff email. */
const cruiseEnquirySchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  phone: z.string().max(30).optional(),
  country: z.string().max(80).optional(),
  destination: z.string().max(120).optional(),
  cruiseLine: z.string().max(120).optional(),
  dates: z.string().max(200).optional(),
  duration: z.string().max(50).optional(),
  adults: z.string().max(20).optional(),
  children: z.string().max(20).optional(),
  cabin: z.string().max(80).optional(),
  budget: z.string().max(50).optional(),
  occasion: z.string().max(120).optional(),
  requirements: z.string().max(2000).optional(),
});

function buildNotification(data: z.infer<typeof cruiseEnquirySchema>, attribution: unknown, doubts: SpamDoubt[]): string {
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
    data.budget ? ["Budget", data.budget] : null,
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

  const result = cruiseEnquirySchema.safeParse(stripMetaFields(body));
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
