import { after } from "next/server";
import { fail, ok } from "@/lib/api-response";
import type { SpamDoubt } from "@/lib/anti-spam";
import { allowAutoReply, allowMarkedEnquiry } from "@/lib/daily-limits";
import { FROM_EMAIL, TO_EMAIL } from "@/lib/email/config";
import { logLeadDeliveryFailure } from "@/lib/email/lead-log";
import { sendResendEmail } from "@/lib/email/resend";
import { officeSubject, visitorAutoReply, type AutoReplyKind, type EmailLocale } from "@/lib/email/templates";

interface Enquiry {
  /** Name of the form in the log. */
  scope: string;
  /** Result of runAntiSpamChecks; empty for an ordinary enquiry. */
  doubts: SpamDoubt[];
  subject: string;
  html: string;
  kind: AutoReplyKind;
  /** Language of the page the visitor submitted from. */
  locale: EmailLocale;
  visitor: { email?: string; /** Person's name for the greeting. */ name?: string };
}

/**
 * Last step of every enquiry route: send the office email, then answer the
 * visitor. The answer waits only for the office email. The automatic reply
 * follows afterwards, and a failure there never changes the answer.
 */
export async function deliverEnquiry({ scope, doubts, subject, html, kind, locale, visitor }: Enquiry) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || apiKey === "re_your_key_here") {
    logLeadDeliveryFailure(scope, "RESEND_API_KEY not configured");
    return fail("Unable to deliver your enquiry. Please try again or contact us directly.", 503);
  }

  if (doubts.length) {
    const allowed = await allowMarkedEnquiry();
    console.log(`[${scope}] ${allowed ? "Marked" : "Refused, daily limit for marked enquiries"}: ${doubts.join("+")}`);
    if (!allowed) return fail("Submission rejected.", 400);
  }

  // Acknowledgement requires provider acceptance; logs are not durable lead storage.
  try {
    await sendResendEmail(apiKey, {
      from: FROM_EMAIL,
      to: TO_EMAIL,
      reply_to: visitor.email,
      subject: officeSubject(subject, doubts),
      html,
    });
  } catch (err) {
    logLeadDeliveryFailure(scope, err);
    return fail("Unable to deliver your enquiry. Please try again or contact us directly.", 503);
  }

  // Nobody confirmed that a marked enquiry comes from the owner of the address.
  const { email, name } = visitor;
  if (email && !doubts.length) {
    after(async () => {
      try {
        if (!(await allowAutoReply(email))) return;
        const reply = visitorAutoReply(kind, locale, name);
        await sendResendEmail(apiKey, {
          from: FROM_EMAIL,
          to: email,
          // Replies to the acknowledgement must reach the monitored office inbox,
          // not the sending address (audit F-11).
          reply_to: TO_EMAIL,
          subject: reply.subject,
          html: reply.html,
        });
      } catch (err) {
        logLeadDeliveryFailure(`${scope}-auto-reply`, err);
      }
    });
  }

  return ok();
}
