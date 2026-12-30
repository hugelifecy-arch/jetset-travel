"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { fitEnquiryText, typedAnswers } from "@/lib/enquiry-text";
import { trackContactClick } from "@/lib/analytics/gtag";
import { focusAndReveal } from "@/lib/focus-reveal";
import type { SendFailure } from "@/lib/send-enquiry";
import { cn } from "@/lib/utils/cn";

const MESSAGE = { busy: "sendBusy", refused: "sendRefused", unconfirmed: "sendUnconfirmed" } as const;

/** Longest link each program opens safely; a Russian letter counts as six. */
const WHATSAPP_MAX = 6_000;
const EMAIL_MAX = 6_000;
/** Windows cuts longer email links. */
const EMAIL_MAX_WINDOWS = 1_900;

/**
 * Shown by every enquiry form when an enquiry was not confirmed. WhatsApp and
 * email open with what the visitor typed. Both are buttons and not links, so
 * that nothing typed stands in an address that a statistics program can read.
 */
export default function SubmitError({
  failure,
  form,
  earlierAnswers,
  onDark = false,
  hidden = false,
}: {
  failure: SendFailure | null;
  form: RefObject<HTMLFormElement | null>;
  /** Answers that are no longer on the screen ("Label: answer"). */
  earlierAnswers?: () => string[];
  onDark?: boolean;
  /** Keeps the message for later, e.g. while an earlier step is shown. */
  hidden?: boolean;
}) {
  const t = useTranslations("forms");
  const messageRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!failure) return;
    // After revealView: the form may have come back into view for this message.
    const timer = setTimeout(() => focusAndReveal(messageRef.current), 100);
    return () => clearTimeout(timer);
  }, [failure]);

  if (!failure) return null;

  const typedText = (max: number) =>
    fitEnquiryText(
      t("handoffIntro"),
      [...(earlierAnswers?.() ?? []), ...typedAnswers(form.current)],
      t("handoffShortened"),
      max,
    );

  const openWhatsApp = () => {
    trackContactClick("click_whatsapp", { link_region: "form_error" });
    const address = `https://wa.me/35799478073?text=${encodeURIComponent(typedText(WHATSAPP_MAX))}`;
    const opened = window.open(address, "_blank");
    if (opened) opened.opener = null;
    else window.location.assign(address); // no new window, e.g. inside another app
  };
  const openEmail = () => {
    trackContactClick("click_email", { link_region: "form_error" });
    const max = navigator.userAgent.includes("Windows") ? EMAIL_MAX_WINDOWS : EMAIL_MAX;
    const body = typedText(max).replace(/\n/g, "\r\n");
    window.location.assign(
      `mailto:info@jetset.com.cy?subject=${encodeURIComponent(t("handoffSubject"))}&body=${encodeURIComponent(body)}`,
    );
  };

  const buttonClass = cn(
    "inline-flex min-h-[44px] items-center justify-center rounded-full border px-5 py-2.5 text-center text-sm font-semibold transition-colors hover:border-brand-gold",
    onDark ? "border-white/40 text-white" : "border-brand-navy/30 text-brand-navy",
  );
  return (
    <div
      hidden={hidden}
      data-track-region="form_error"
      className={cn(
        "rounded-xl border p-4 text-left",
        onDark ? "border-red-400/60 bg-white/5" : "border-red-700/40 bg-red-50",
      )}
    >
      <p
        ref={messageRef}
        role="alert"
        tabIndex={-1}
        className={cn("text-sm outline-none", onDark ? "text-red-300" : "text-red-800")}
      >
        {t(MESSAGE[failure])}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={openWhatsApp} className={buttonClass}>WhatsApp</button>
        <a href="tel:+35799478073" className={buttonClass}>{t("sendCall")}</a>
        <button type="button" onClick={openEmail} className={buttonClass}>{t("sendEmail")}</button>
      </div>
    </div>
  );
}
