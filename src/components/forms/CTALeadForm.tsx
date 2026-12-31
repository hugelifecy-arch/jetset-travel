"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import type { CTALeadFormValues } from "@/components/forms/schemas";
import { createLazyResolver } from "@/components/forms/lazyResolver";
import { useFormMessages } from "@/components/forms/useFormMessages";
import { Input, Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";
import { FieldError, fieldAria } from "@/components/forms/FieldError";
import HoneypotField from "@/components/forms/HoneypotField";
import SubmitError from "@/components/forms/SubmitError";
import { getRecaptchaToken } from "@/lib/recaptcha";
import FormTrustElements from "@/components/forms/FormTrustElements";
import {
  trackFormError,
  trackFormSubmit,
  trackFormSuccess,
} from "@/lib/analytics/gtag";
import { enquiryAttribution } from "@/lib/attribution";
import { focusAndReveal, revealFirstInvalid } from "@/lib/focus-reveal";
import { postEnquiry, type SendFailure } from "@/lib/send-enquiry";
import { useEnquiryStart } from "@/lib/analytics/useEnquiryStart";

export default function CTALeadForm() {
  const markEnquiryStart = useEnquiryStart("cta_lead_form");
  const t = useTranslations("cta");
  const tCommon = useTranslations("common");
  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState<SendFailure | null>(null);
  const formLoadedAt = useRef(Date.now());
  const honeypotRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (submitted) focusAndReveal(sentRef.current);
  }, [submitted]);

  const formMessages = useFormMessages();
  // zod is fetched on first focus/submit, not with the page.
  const validation = useMemo(
    () =>
      createLazyResolver<CTALeadFormValues>(() =>
        import("@/components/forms/validation").then((m) =>
          m.ctaLeadFormResolver(formMessages),
        ),
      ),
    [formMessages],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CTALeadFormValues>({
    resolver: validation.resolver,
    shouldFocusError: false,
  });

  const onSubmit = async (data: CTALeadFormValues) => {
    setFailure(null);
    trackFormSubmit("cta_lead_form");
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
      trackFormError("cta_lead_form", problem);
      setFailure(problem);
      return;
    }
    trackFormSuccess("cta_lead_form", {
      travel_type: data.travelType,
      travelers: data.travelers,
      urgency: data.urgency,
      budget: data.budget,
    });
    setSubmitted(true);
    reset();
  };

  if (submitted) {
    return (
      <div
        ref={sentRef}
        role="status"
        tabIndex={-1}
        className="mx-auto max-w-3xl rounded-2xl bg-white/10 px-8 py-12 text-center outline-none backdrop-blur-sm"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
          <svg
            className="h-8 w-8 text-green-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p className="text-lg font-semibold text-green-400">{t("success")}</p>
      </div>
    );
  }

  const inputClass =
    "bg-white border-white/20 text-brand-navy placeholder:text-brand-navy/70 focus:border-brand-gold focus:ring-brand-gold";

  // Visible labels for every field; placeholders are only hints.
  const labelClass = "block text-sm font-medium text-white/90";
  const errorClass = "text-sm text-red-300";

  const selectClass =
    "w-full rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-brand-navy outline-none transition-colors focus:border-brand-gold focus:ring-1 focus:ring-brand-gold";

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit(onSubmit, (invalid) => revealFirstInvalid(formRef.current, invalid))}
      onFocus={() => {
        markEnquiryStart();
        validation.preload();
      }}
      className="mx-auto max-w-3xl rounded-2xl bg-white/5 p-4 backdrop-blur-sm sm:p-6 md:p-8"
    >
      <HoneypotField ref={honeypotRef} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Full Name */}
        <div className="space-y-1 text-left">
          <label htmlFor="cta-name" className={labelClass}>
            {t("fullName")}
          </label>
          <Input
            id="cta-name"
            {...register("name")}
            autoComplete="name"
            className={inputClass}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "cta-name-error" : undefined}
          />
          {errors.name && (
            <span id="cta-name-error" role="alert" className="text-sm text-red-300">{errors.name.message}</span>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1 text-left">
          <label htmlFor="cta-email" className={labelClass}>
            {t("email")}
          </label>
          <Input
            id="cta-email"
            type="email"
            {...register("email")}
            autoComplete="email"
            className={inputClass}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "cta-email-error" : undefined}
          />
          {errors.email && (
            <span id="cta-email-error" role="alert" className="text-sm text-red-300">
              {errors.email.message}
            </span>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-1 text-left">
          <label htmlFor="cta-phone" className={labelClass}>
            {t("phoneLabel")}
          </label>
          <Input
            id="cta-phone"
            type="tel"
            {...register("phone")}
            {...fieldAria("cta-phone", errors.phone)}
            autoComplete="tel"
            placeholder={t("phonePlaceholder")}
            className={inputClass}
          />
          <FieldError id="cta-phone" error={errors.phone} className={errorClass} />
        </div>

        {/* Travel Type */}
        <div className="space-y-1 text-left">
          <label htmlFor="cta-travel-type" className={labelClass}>
            {t("travelType")}
          </label>
          <select
            id="cta-travel-type"
            {...register("travelType")}
            className={cn(selectClass)}
          >
            <option value="">{t("selectTravelType")}</option>
            <option value="corporate">
              {t("travelTypeOptions.corporate")}
            </option>
            <option value="luxury">{t("travelTypeOptions.luxury")}</option>
            <option value="visa">{t("travelTypeOptions.visa")}</option>
            <option value="hotel">{t("travelTypeOptions.hotel")}</option>
            <option value="other">{t("travelTypeOptions.other")}</option>
          </select>
        </div>

        {/* Travelers */}
        <div className="space-y-1 text-left">
          <label htmlFor="cta-travelers" className={labelClass}>
            {t("travelers")}
          </label>
          <select
            id="cta-travelers"
            {...register("travelers")}
            className={cn(selectClass)}
          >
            <option value="">{t("selectTravelers")}</option>
            <option value="1">{t("travelersOptions.one")}</option>
            <option value="2">{t("travelersOptions.two")}</option>
            <option value="3-5">{t("travelersOptions.small")}</option>
            <option value="6-10">{t("travelersOptions.medium")}</option>
            <option value="10+">{t("travelersOptions.large")}</option>
          </select>
        </div>

        {/* Urgency */}
        <div className="space-y-1 text-left">
          <label htmlFor="cta-urgency" className={labelClass}>
            {t("urgency")}
          </label>
          <select
            id="cta-urgency"
            {...register("urgency")}
            className={cn(selectClass)}
          >
            <option value="">{t("selectUrgency")}</option>
            <option value="asap">{t("urgencyOptions.asap")}</option>
            <option value="this_week">{t("urgencyOptions.thisWeek")}</option>
            <option value="this_month">{t("urgencyOptions.thisMonth")}</option>
            <option value="flexible">{t("urgencyOptions.flexible")}</option>
          </select>
        </div>

        {/* Budget Band */}
        <div className="space-y-1 text-left">
          <label htmlFor="cta-budget" className={labelClass}>
            {t("budget")}
          </label>
          <select
            id="cta-budget"
            {...register("budget")}
            className={cn(selectClass)}
          >
            <option value="">{t("selectBudget")}</option>
            <option value="under_1k">{t("budgetOptions.under1k")}</option>
            <option value="1k_5k">{t("budgetOptions.band1k5k")}</option>
            <option value="5k_15k">{t("budgetOptions.band5k15k")}</option>
            <option value="15k_plus">{t("budgetOptions.over15k")}</option>
            <option value="not_sure">{t("budgetOptions.notSure")}</option>
          </select>
        </div>

        {/* Approximate Dates */}
        <div className="space-y-1 text-left sm:col-span-2">
          <label htmlFor="cta-dates" className={labelClass}>
            {t("datesLabel")}
          </label>
          <Input
            id="cta-dates"
            {...register("dates")}
            {...fieldAria("cta-dates", errors.dates)}
            placeholder={t("datesPlaceholder")}
            className={inputClass}
          />
          <FieldError id="cta-dates" error={errors.dates} className={errorClass} />
        </div>

        {/* Message */}
        <div className="space-y-1 text-left sm:col-span-2">
          <label htmlFor="cta-message" className={labelClass}>
            {t("messageLabel")}
          </label>
          <Textarea
            id="cta-message"
            {...register("message")}
            {...fieldAria("cta-message", errors.message)}
            rows={3}
            placeholder={t("messagePlaceholder")}
            className={inputClass}
          />
          <FieldError id="cta-message" error={errors.message} className={errorClass} />
        </div>
      </div>

      {/* SLA line */}
      <p className="mt-4 text-left text-sm text-white/70">
        <span aria-hidden="true">⏱</span>{" "}
        <span className="font-medium">{t("slaHeadline")}</span>{" "}
        <span className="text-white/60">{t("slaDetail")}</span>
      </p>

      <div className="mt-4 empty:hidden">
        <SubmitError failure={failure} form={formRef} onDark />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-brand-gold px-8 py-4 text-base font-semibold text-brand-navy shadow-luxury transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? (
          <>
            <svg
              className="mr-2 h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <span>{t("submitting")}</span>
          </>
        ) : (
          t("submit")
        )}
      </button>

      <div className="mt-5">
        <FormTrustElements
          responseTime={t("responseTime")}
          freeConsultation={t("freeConsultation")}
          trustLicence={t("trustLicence")}
          trustClients={t("trustClients")}
          iataImageAlt={tCommon("iataAlt")}
          variant="light"
        />
      </div>
    </form>
  );
}
