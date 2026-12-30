"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type Ref } from "react";
import { flushSync } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import {
  Building2,
  Palmtree,
  PlaneLanding,
  CheckCircle,
  MessageCircle,
  ArrowLeft,
  type LucideIcon,
} from "lucide-react";
import CorporateForm from "./CorporateForm";
import LuxuryForm from "./LuxuryForm";
import NoScriptContact from "@/components/forms/NoScriptContact";
import VipAirportForm from "@/components/forms/VipAirportForm";
import FormTrustElements from "@/components/forms/FormTrustElements";
import type { QuoteTFunction } from "./shared";
import { createViewHistory, type QuoteBranch, type QuoteView, type ViewHistory } from "./view-history";
import { focusAndReveal, revealView } from "@/lib/focus-reveal";
import { QUOTE_BUTTON } from "@/lib/quote-constants";

function SuccessScreen({
  t,
  headingRef,
  onAnother,
}: {
  t: QuoteTFunction;
  headingRef: Ref<HTMLHeadingElement>;
  onAnother?: () => void;
}) {
  const locale = useLocale();
  const whatsAppText =
    locale === "ru"
      ? "Здравствуйте, я только что отправил запрос на предложение на вашем сайте."
      : "Hi, I just submitted a quote request on your website.";
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 lg:py-24">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-brand-gold/10 mb-8">
        <CheckCircle className="h-10 w-10 text-brand-gold" />
      </div>
      <h2 ref={headingRef} tabIndex={-1} className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
        {t("successTitle")}
      </h2>
      <p className="text-brand-navy/70 text-lg max-w-md mb-8">
        {t("successMessage")}
      </p>
      <a
        href={`https://wa.me/35799478073?text=${encodeURIComponent(whatsAppText)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 rounded-full bg-[#25D366] px-8 py-4 text-sm font-semibold text-brand-dark hover:bg-[#22c35e] transition-colors"
      >
        <MessageCircle className="h-5 w-5" />
        {t("successWhatsApp")}
      </a>
      <button
        type="button"
        onClick={onAnother}
        className="mt-6 min-h-[44px] text-sm font-semibold text-brand-navy underline underline-offset-4 hover:text-brand-gold-ink transition-colors"
      >
        {t("sendAnother")}
      </button>
    </div>
  );
}

const BRANCHES: ReadonlyArray<{
  id: Exclude<QuoteBranch, null>;
  Icon: LucideIcon;
  title: string;
  desc: string;
  enquiry: string;
}> = [
  { id: "corporate", Icon: Building2, title: "corporateTitle", desc: "corporateDesc", enquiry: "corporateEnquiry" },
  { id: "luxury", Icon: Palmtree, title: "luxuryTitle", desc: "luxuryDesc", enquiry: "luxuryEnquiry" },
  { id: "vip", Icon: PlaneLanding, title: "vipTitle", desc: "vipDesc", enquiry: "vipEnquiry" },
];

/** The three trip types to choose from. */
const CHOICE: QuoteView = { branch: null, step: 0 };

export default function QuoteContent() {
  const type = useSearchParams().get("type");
  const initialBranch = type === "corporate" || type === "luxury" || type === "vip" ? type : null;
  /** Rises with every further enquiry; each one starts with empty forms. */
  const [round, setRound] = useState(0);
  return (
    <QuoteFlow
      key={`${initialBranch}-${round}`}
      initialBranch={round > 0 ? null : initialBranch}
      isAnother={round > 0}
      onAnother={() => setRound(round + 1)}
    />
  );
}

export function QuoteFlow({
  initialBranch,
  isAnother = false,
  onAnother,
}: {
  initialBranch: QuoteBranch;
  /** Opened with "Send another enquiry". */
  isAnother?: boolean;
  onAnother?: () => void;
}) {
  const t = useTranslations("quotePage");
  const tCommon = useTranslations("common");
  const [branch, setBranch] = useState<QuoteBranch>(initialBranch);
  /** Step of the luxury form (0-2). */
  const [step, setStep] = useState(0);
  // Every form that was opened stays on the page, hidden while the visitor
  // looks at something else, so that nothing typed is lost.
  const [opened, setOpened] = useState<QuoteBranch[]>([initialBranch]);
  const [success, setSuccess] = useState(false);
  /** The form being sent. Only one at a time, or its answer would hide the other. */
  const [sending, setSending] = useState<QuoteBranch>(null);

  // The option cards, the forms and the success message replace each other in
  // place; move focus to the new view's heading (instead of letting it fall
  // back to the page body) and scroll the view's top into sight.
  const viewRef = useRef<HTMLDivElement>(null);
  const formHeadingRef = useRef<HTMLHeadingElement>(null);
  const selectionHeadingRef = useRef<HTMLHeadingElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  // After "Send another enquiry" the trip types are a new view as well.
  const shownBranch = useRef<QuoteBranch | undefined>(isAnother ? undefined : initialBranch);
  useEffect(() => {
    if (shownBranch.current === branch) return;
    shownBranch.current = branch;
    const heading = (branch ? formHeadingRef : selectionHeadingRef).current;
    return revealView(heading, viewRef.current);
  }, [branch]);
  useEffect(() => {
    if (success) focusAndReveal(successHeadingRef.current, { scrollTarget: viewRef.current, block: "start" });
  }, [success]);

  useEffect(() => {
    if (!success || !onAnother) return;
    // Not at once: a press meant for the form must not remove the thank-you text.
    const timer = setTimeout(() => window.addEventListener(QUOTE_BUTTON, onAnother), 1_000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(QUOTE_BUTTON, onAnother);
    };
  }, [success, onAnother]);

  const views = useRef<ViewHistory | null>(null);
  const sent = useRef(false);
  useEffect(() => {
    const history = createViewHistory(window, { branch: initialBranch, step: 0 }, (view) => {
      if (sent.current) return;
      setBranch(view.branch);
      setOpened((before) => (before.includes(view.branch) ? before : [...before, view.branch]));
      if (view.branch === "luxury") setStep(view.step);
    });
    views.current = history;
    return () => {
      history.close();
      views.current = null;
    };
  }, [initialBranch]);

  const reportSending = useMemo(() => {
    const report = (id: QuoteBranch) => (isSending: boolean) =>
      setSending((before) => (isSending ? id : before === id ? null : before));
    return { corporate: report("corporate"), luxury: report("luxury"), vip: report("vip") };
  }, []);

  /** After sending, one press of Back leaves the page. Nothing happens if the visitor has left it already. */
  const finish = async () => {
    if (!views.current || sent.current) return;
    sent.current = true;
    await views.current.toStart();
    setSuccess(true);
  };
  /**
   * An enquiry that was not sent comes back into view, with its message. At
   * once, so that on a slow phone the focus goes to the heading first and then
   * to the message or the box to correct.
   */
  const failed = (view: QuoteView) => flushSync(() => views.current?.bring(view));

  return (
    <>
      {/* Hero. Compact on phones: this is a task page, and with the full-size
          hero the trip-type choice started below the first screen. */}
      <section className="bg-brand-navy text-white py-10 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-brand-gold font-semibold text-sm uppercase tracking-wider mb-3 sm:mb-4">
            {t("heroLabel")}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4 sm:mb-6">
            {t("heroTitle")}
          </h1>
          <p className="text-base sm:text-lg text-white/70 max-w-2xl mx-auto">
            {t("heroSubtitle")}
          </p>
        </div>
      </section>

      {/* Form Area */}
      <section className="py-10 sm:py-20 bg-white">
        <div
          ref={viewRef}
          className={`scroll-mt-24 mx-auto px-4 sm:px-6 lg:px-8 ${
            branch === null && !success ? "max-w-5xl" : "max-w-3xl"
          }`}
        >
          {success ? (
            <SuccessScreen t={t} headingRef={successHeadingRef} onAnother={onAnother} />
          ) : (
            <>
              <p role="status" className="text-center font-semibold text-brand-navy not-empty:mb-6">
                {sending !== null && sending !== branch && t("sendingWait")}
              </p>
              {/* Step 1: Choose Branch */}
              <div hidden={branch !== null}>
                <div className="text-center mb-8 sm:mb-12">
                  <h2
                    ref={selectionHeadingRef}
                    tabIndex={-1}
                    className="text-2xl md:text-3xl font-bold text-brand-navy mb-3"
                  >
                    {t("typeTitle")}
                  </h2>
                  <p className="text-brand-navy/70">
                    {t("typeSubtitle")}
                  </p>
                  <NoScriptContact className="mt-6 rounded-2xl border border-brand-navy/20 p-6 text-brand-navy" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                  {BRANCHES.map(({ id, Icon, title, desc }) => (
                    <button
                      key={id}
                      type="button"
                      disabled={sending !== null}
                      onClick={() => views.current?.open({ branch: id, step: 0 }, CHOICE)}
                      className="group flex items-start gap-4 text-left p-5 sm:flex-col sm:items-center sm:text-center sm:p-8 rounded-2xl border-2 border-brand-navy/10 hover:border-brand-gold hover:shadow-luxury transition-all disabled:pointer-events-none disabled:opacity-60"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex shrink-0 items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-brand-gold/10 text-brand-gold-ink sm:mb-2 group-hover:bg-brand-gold group-hover:text-brand-navy transition-colors"
                      >
                        <Icon className="h-6 w-6 sm:h-8 sm:w-8" />
                      </span>
                      <span>
                        <span className="block font-display text-lg sm:text-xl font-bold text-brand-navy mb-1 sm:mb-2">
                          {t(title)}
                        </span>
                        <span className="block text-brand-navy/70 text-sm leading-relaxed">
                          {t(desc)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              {/* Step 2: Form */}
              {BRANCHES.filter(({ id }) => opened.includes(id)).map(({ id, Icon, title, enquiry }) => (
                <div key={id} hidden={branch !== id} inert={sending !== null && sending !== id}>
                  <button
                    type="button"
                    onClick={() => views.current?.returnTo(CHOICE)}
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm text-brand-navy/70 hover:text-brand-gold-ink transition-colors mb-6"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    {t("backToSelection")}
                  </button>

                  <div className="mb-8">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-gold-ink mb-3">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {t(title)}
                    </div>
                    <h2
                      ref={branch === id ? formHeadingRef : undefined}
                      tabIndex={-1}
                      className="text-2xl md:text-3xl font-bold text-brand-navy mb-2"
                    >
                      {t(enquiry)}
                    </h2>
                    <p className="text-brand-navy/70 text-sm">
                      {id === "vip" ? t("vipFormSubtitle") : t("formSubtitle")}
                    </p>
                  </div>

                  {id === "corporate" ? (
                    <CorporateForm onSending={reportSending.corporate} onSuccess={finish} onFailure={() => failed({ branch: id, step: 0 })} t={t} />
                  ) : id === "luxury" ? (
                    <LuxuryForm
                      step={step}
                      onNextStep={(from) => views.current?.open({ branch: id, step: from + 1 }, { branch: id, step: from })}
                      onBackTo={(to) => views.current?.returnTo({ branch: id, step: to })}
                      onSending={reportSending.luxury}
                      onSuccess={finish}
                      onFailure={(at) => failed({ branch: id, step: at })}
                      t={t}
                    />
                  ) : (
                    <>
                      <VipAirportForm onSending={reportSending.vip} onSuccess={finish} onFailure={() => failed({ branch: id, step: 0 })} />
                      <div className="mt-6">
                        <FormTrustElements
                          responseTime={t("responseTime")}
                          freeConsultation={t("freeConsultation")}
                          trustLicence={t("trustLicence")}
                          trustClients={t("trustClients")}
                          iataImageAlt={tCommon("iataAlt")}
                          variant="dark"
                        />
                      </div>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      </section>
    </>
  );
}
