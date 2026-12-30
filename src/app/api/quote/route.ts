import { readJsonObject } from "@/lib/json-body";
import { deliverEnquiry } from "@/lib/email/deliver-enquiry";
import { emailRow, notificationEmail, emailLocale } from "@/lib/email/templates";
import { runAntiSpamChecks, type SpamDoubt } from "@/lib/anti-spam";
import { getClientIp } from "@/lib/client-ip";
import { fail, rateLimitGuard, stripMetaFields } from "@/lib/api-response";
import {
  QuoteSchema,
  formatTripTypes,
  quoteTypeLabel,
  VIP_AIRPORT_LABELS,
  VIP_SERVICE_LABELS,
  type QuoteData,
} from "@/lib/quote-schemas";

export const runtime = "nodejs";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function isCorporate(data: QuoteData): data is Extract<QuoteData, { type: "corporate" }> {
  return "type" in data && data.type === "corporate";
}

function buildNotification(data: QuoteData, attribution: unknown, doubts: SpamDoubt[]): string {
  let heading: string;
  let rows: string;

  if (isCorporate(data)) {
    heading = "New Corporate Quote Request";
    rows =
      emailRow("Company", data.companyName) +
      (data.name ? emailRow("Contact Person", data.name) : "") +
      emailRow("Email", data.email) +
      emailRow("Phone", data.phone) +
      emailRow("Travellers", data.travellers) +
      emailRow("Travel Dates", data.travelDates) +
      emailRow("Destinations", data.destinations) +
      emailRow("VAT Invoice Required", data.invoiceRequired ? "Yes" : "No") +
      (data.notes ? emailRow("Notes", data.notes) : "");
  } else if ("type" in data && data.type === "luxury") {
    heading = "New Luxury Quote Request";
    rows =
      emailRow("Name", data.name) +
      emailRow("Email", data.email) +
      emailRow("Phone", data.phone) +
      (data.tripTypes?.length ? emailRow("Trip Types", formatTripTypes(data.tripTypes)) : "") +
      emailRow("Destinations", data.destinations) +
      emailRow("Dates", data.dates) +
      emailRow("Group Size", data.groupSize) +
      emailRow("Budget (whole group)", data.budget) +
      (data.specialRequirements ? emailRow("Special Requirements", data.specialRequirements) : "");
  } else if ("type" in data && data.type === "vip") {
    heading = "New VIP Airport Service Request";
    rows =
      emailRow("Name", data.name) +
      emailRow("Email", data.email) +
      emailRow("Phone", data.phone) +
      emailRow("Airport", VIP_AIRPORT_LABELS[data.airport]) +
      emailRow("Service", VIP_SERVICE_LABELS[data.service]) +
      emailRow("Date", data.date) +
      (data.flightNumber ? emailRow("Flight Number", data.flightNumber) : "") +
      emailRow("Passengers", data.passengers) +
      (data.notes ? emailRow("Notes", data.notes) : "");
  } else {
    heading = "New Quick Quote Request";
    rows =
      emailRow("Name", data.name) +
      emailRow("Phone", data.phone) +
      emailRow("Route / Details", data.route);
  }

  return notificationEmail(heading, rows, attribution, doubts);
}

function getContactName(data: QuoteData): string {
  return isCorporate(data) ? data.companyName : data.name;
}

function getEmail(data: QuoteData): string | undefined {
  if ("email" in data && data.email) return data.email;
  return undefined;
}

/* ------------------------------------------------------------------ */
/*  Route handler                                                      */
/* ------------------------------------------------------------------ */

export async function POST(req: Request) {
  const ip = getClientIp(req);

  const limited = await rateLimitGuard(ip, "quote");
  if (limited) return limited;

  const input = await readJsonObject(req);
  if (!input.ok) return fail(input.error, input.status);
  const rawBody = input.body;
  // Language of the page the visitor submitted from (EN/RU auto-reply).
  const locale = emailLocale(rawBody.locale);

  /* ---- Anti-spam checks (honeypot, timestamp, reCAPTCHA, gibberish) ---- */
  const spam = await runAntiSpamChecks(rawBody, "quote", req.headers.get("origin"));
  if (spam.blocked) {
    console.log(`[quote] Spam blocked: ${spam.reason}`, ip);
    return fail("Submission rejected.", 400);
  }

  const parsed = QuoteSchema.safeParse(stripMetaFields(rawBody));
  if (!parsed.success) {
    return fail("Invalid input", 400);
  }

  const data = parsed.data;
  return deliverEnquiry({
    scope: "quote",
    doubts: spam.doubts,
    subject: `New ${quoteTypeLabel(data)} Quote Request — ${getContactName(data)}`,
    html: buildNotification(data, rawBody._attribution, spam.doubts),
    kind: "quote",
    locale,
    // A company is not greeted, only a person.
    visitor: { email: getEmail(data), name: data.name },
  });
}
