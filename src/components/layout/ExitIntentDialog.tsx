"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ExitIntentFormValues } from "@/components/forms/schemas";
import { createLazyResolver } from "@/components/forms/lazyResolver";
import { useFormMessages } from "@/components/forms/useFormMessages";
import HoneypotField from "@/components/forms/HoneypotField";
import SubmitError from "@/components/forms/SubmitError";
import { getRecaptchaToken } from "@/lib/recaptcha";
import { trackFormError, trackFormSuccess } from "@/lib/analytics/gtag";
import { cn } from "@/lib/utils/cn";
import { enquiryAttribution } from "@/lib/attribution";
import { focusAndReveal, revealFirstInvalid } from "@/lib/focus-reveal";
import { postEnquiry, type SendFailure } from "@/lib/send-enquiry";
import { useEnquiryStart } from "@/lib/analytics/useEnquiryStart";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([tabindex="-1"]), select, textarea, [tabindex]:not([tabindex="-1"])';

/* ------------------------------------------------------------------ */
/*  Dialog: loaded on demand by ExitIntentPopup when the exit intent   */
/*  fires, so react-hook-form stays out of every page's initial        */
/*  JavaScript; zod follows only when the form is used.                */
/* ------------------------------------------------------------------ */

export default function ExitIntentDialog({
  onDismiss,
  onSubmitted,
}: {
  /** Visitor closed the dialog (button, backdrop or Escape). */
  onDismiss: () => void;
  /** Enquiry accepted by the server; the thank-you stays until it is closed. */
  onSubmitted: () => void;
}) {
  const markEnquiryStart = useEnquiryStart("exit_intent_form");
  const t = useTranslations("exitIntent");

  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState<SendFailure | null>(null);

  // Timing check: the form "loads" when the dialog opens.
  const formLoadedAt = useRef(0);
  useEffect(() => { formLoadedAt.current = Date.now(); }, []);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (submitted) focusAndReveal(sentRef.current);
  }, [submitted]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const formMessages = useFormMessages();
  // zod is fetched on first focus/validation, not with the dialog.
  const validation = useMemo(
    () =>
      createLazyResolver<ExitIntentFormValues>(() =>
        import("@/components/forms/validation").then((m) =>
          m.exitIntentResolver(formMessages),
        ),
      ),
    [formMessages],
  );

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ExitIntentFormValues>({
    resolver: validation.resolver,
    shouldFocusError: false,
    defaultValues: {},
  });

  const selectedTravelType = useWatch({ control, name: "travelType" });

  /* ---- Close handler ---- */
  const close = useCallback(() => {
    onDismiss();
  }, [onDismiss]);

  /* ---- Close on Escape ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  /* ---- Focus management: move focus into the dialog while it is open,
          return it to the previously focused element when it closes ---- */
  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => {
      dialogRef.current
        ?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
        ?.focus();
    });
    return () => {
      cancelAnimationFrame(frame);
      previousFocusRef.current?.focus?.();
    };
  }, []);

  /* ---- Trap Tab inside the dialog while open ---- */
  const handleTrapKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      // The focus can also be on a message, which is not in this list.
      const side = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
      const active = document.activeElement;
      if (!active || focusables.some((item) => active.compareDocumentPosition(item) & side)) return;
      e.preventDefault();
      focusables[e.shiftKey ? focusables.length - 1 : 0]?.focus();
    },
    [],
  );

  /* ---- Form submit ---- */
  const onSubmit = async (data: ExitIntentFormValues) => {
    setFailure(null);
    const recaptchaToken = await getRecaptchaToken("contact");
    const problem = await postEnquiry("/api/contact", {
      ...data,
      website: honeypotRef.current?.value || "",
      _formLoadedAt: formLoadedAt.current,
      _recaptchaToken: recaptchaToken,
      locale: document.documentElement.lang,
      _attribution: enquiryAttribution(),
    });
    if (problem) {
      trackFormError("exit_intent_form", problem);
      setFailure(problem);
      return;
    }
    trackFormSuccess("exit_intent_form", { travel_type: data.travelType });
    setSubmitted(true);
    onSubmitted();
  };

  /* ---- Render ---- */
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={t("heading")}
      onKeyDown={handleTrapKeyDown}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-brand-dark/60 backdrop-blur-sm"
        onClick={close}
      />

      {/* Modal */}
      <div
        ref={dialogRef}
        className="relative mx-4 flex max-h-[calc(100vh-2rem)] w-full max-w-md flex-col rounded-2xl bg-white shadow-luxury"
      >
        {/* Close button (44×44 px target) */}
        <button
          type="button"
          onClick={close}
          className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-navy/70 transition-colors hover:bg-brand-light hover:text-brand-navy"
          aria-label={t("close")}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M15 5L5 15M5 5l10 10"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Scrolls on a low window, so that the close button stays in reach. */}
        <div className="overflow-y-auto p-6 sm:p-8">
          {submitted ? (
            /* ---- Thank-you state ---- */
            <div ref={sentRef} role="status" tabIndex={-1} className="py-8 text-center outline-none">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <p className="font-display text-lg font-semibold text-brand-navy">
                {t("thankYou")}
              </p>
            </div>
          ) : (
            /* ---- Form state ---- */
            <>
              <h2 className="pr-10 font-display text-2xl font-bold text-brand-navy">
                {t("heading")}
              </h2>
              <p className="mt-1 text-sm text-brand-navy/70">
                {t("subheading")}
              </p>

              <form
                ref={formRef}
                onFocus={() => {
                  markEnquiryStart();
                  validation.preload();
                }}
                onSubmit={handleSubmit(onSubmit, (invalid) => revealFirstInvalid(formRef.current, invalid))}
                noValidate
                className="mt-5 space-y-3"
              >
                <HoneypotField ref={honeypotRef} />

                {/* Name */}
                <div className="space-y-1">
                  <label
                    htmlFor="exit-intent-name"
                    className="block text-xs font-medium text-brand-navy"
                  >
                    {t("nameLabel")}
                  </label>
                  <Input
                    id="exit-intent-name"
                    {...register("name")}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "exit-intent-name-error" : undefined}
                  />
                  {errors.name && (
                    <span
                      id="exit-intent-name-error"
                      role="alert"
                      className="text-xs text-red-700"
                    >
                      {errors.name.message}
                    </span>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label
                    htmlFor="exit-intent-email"
                    className="block text-xs font-medium text-brand-navy"
                  >
                    {t("emailLabel")}
                  </label>
                  <Input
                    id="exit-intent-email"
                    {...register("email")}
                    type="email"
                    autoComplete="email"
                    placeholder={t("emailPlaceholder")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "exit-intent-email-error" : undefined}
                  />
                  {errors.email && (
                    <span
                      id="exit-intent-email-error"
                      role="alert"
                      className="text-xs text-red-700"
                    >
                      {errors.email.message}
                    </span>
                  )}
                </div>

                {/* Travel type pills */}
                <div className="space-y-1">
                  <p
                    id="exit-intent-travel-type"
                    className="text-xs font-medium text-brand-navy"
                  >
                    {t("travelTypeLabel")}
                  </p>
                  <div
                    role="group"
                    aria-labelledby="exit-intent-travel-type"
                    className="flex gap-2"
                  >
                    {(["Corporate", "Leisure", "Visa"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={selectedTravelType === type}
                        onClick={() =>
                          setValue(
                            "travelType",
                            selectedTravelType === type ? undefined : type,
                            { shouldValidate: true },
                          )
                        }
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                          selectedTravelType === type
                            ? "border-brand-gold bg-brand-gold/10 text-brand-navy"
                            : "border-brand-navy/20 text-brand-navy/70 hover:border-brand-gold hover:text-brand-navy",
                        )}
                      >
                        {t(
                          `travelType${type}` as
                            | "travelTypeCorporate"
                            | "travelTypeLeisure"
                            | "travelTypeVisa",
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <SubmitError failure={failure} form={formRef} />

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? t("submitting") : t("submit")}
                </Button>
              </form>

              <p className="mt-3 text-center text-xs text-brand-navy/70">
                {t("disclaimer")}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
