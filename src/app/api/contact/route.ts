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
const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  phone: z.string().max(30).optional(),
  companyName: z.string().max(120).optional(),
  message: z.string().max(2000).optional(),
  travelType: z.string().max(50).optional(),
  travelers: z.string().max(50).optional(),
  urgency: z.string().max(50).optional(),
  budget: z.string().max(50).optional(),
  contactMethod: z.string().max(50).nullish(),
  dates: z.string().max(200).optional(),
});

function buildNotification(data: z.infer<typeof contactSchema>, attribution: unknown, doubts: SpamDoubt[]): string {
  const rows = [
    emailRow("Name", data.name),
    emailRow("Email", data.email),
    data.phone ? emailRow("Phone", data.phone) : "",
    data.companyName ? emailRow("Company", data.companyName) : "",
    data.travelType ? emailRow("Travel Type", data.travelType) : "",
    data.travelers ? emailRow("Travelers", data.travelers) : "",
    data.urgency ? emailRow("Urgency", data.urgency) : "",
    data.budget ? emailRow("Budget Band", data.budget) : "",
    data.contactMethod ? emailRow("Preferred Contact", data.contactMethod) : "",
    data.dates ? emailRow("Dates", data.dates) : "",
    data.message ? emailRow("Message", data.message) : "",
  ].join("");

  return notificationEmail(
    data.travelType ? "New Quote Request" : "New Contact Message",
    rows,
    attribution,
    doubts,
  );
}

/* ------------------------------------------------------------------ */
/*  Route handler                                                      */
/* ------------------------------------------------------------------ */

export async function POST(request: Request) {
  const ip = getClientIp(request);

  const limited = await rateLimitGuard(ip, "contact");
  if (limited) return limited;

  const input = await readJsonObject(request);
  if (!input.ok) return fail(input.error, input.status);
  const body = input.body;
  // Language of the page the visitor submitted from (EN/RU auto-reply).
  const locale = emailLocale(body.locale);

  /* ---- Anti-spam checks (honeypot, timestamp, reCAPTCHA, gibberish) ---- */
  const spam = await runAntiSpamChecks(body, "contact", request.headers.get("origin"));
  if (spam.blocked) {
    console.log(`[contact] Spam blocked: ${spam.reason}`, ip);
    return fail("Submission rejected.", 400);
  }

  const result = contactSchema.safeParse(stripMetaFields(body));
  if (!result.success) {
    return fail("Validation failed.", 400);
  }

  const data = result.data;

  return deliverEnquiry({
    scope: "contact",
    doubts: spam.doubts,
    subject: data.travelType
      ? `New Quote Request — ${data.name} (${data.travelType})`
      : `New Contact Message — ${data.name}`,
    html: buildNotification(data, body._attribution, spam.doubts),
    kind: "contact",
    locale,
    visitor: { email: data.email, name: data.name },
  });
}
