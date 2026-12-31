"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { FieldError, fieldAria } from "@/components/forms/FieldError";
import HoneypotField from "@/components/forms/HoneypotField";
import SubmitError from "@/components/forms/SubmitError";
import { revealFirstInvalid } from "@/lib/focus-reveal";
import { getRecaptchaToken } from "@/lib/recaptcha";
import { useFormMessages } from "@/components/forms/useFormMessages";
import { trackLead } from "@/lib/analytics/fbpixel";
import { trackFormError, trackFormSuccess } from "@/lib/analytics/gtag";
import FormTrustElements from "@/components/forms/FormTrustElements";
import {
  inputClasses,
  labelClasses,
  helpClasses,
  type QuoteTFunction,
} from "./shared";
import { enquiryAttribution } from "@/lib/attribution";
import { postEnquiry, type SendFailure } from "@/lib/send-enquiry";
import { useEnquiryStart } from "@/lib/analytics/useEnquiryStart";
import { createLazyResolver } from "@/components/forms/lazyResolver";
import type { CorporateFormData } from "./validation";

export default function CorporateForm({
  onSending,
  onSuccess,
  onFailure,
  t,
}: {
  onSending?: (sending: boolean) => void;
  onSuccess: () => Promise<void>;
  /** Not sent: bring this form back into view. */
  onFailure: () => void;
  t: QuoteTFunction;
}) {
  const markEnquiryStart = useEnquiryStart("corporate_quote");
  const tCommon = useTranslations("common");
  const [failure, setFailure] = useState<SendFailure | null>(null);
  const formLoadedAt = useRef(Date.now());
  const honeypotRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const formMessages = useFormMessages();
  // zod (in ./validation) is fetched on first focus/submit, not with the page.
  const validation = useMemo(
    () =>
      createLazyResolver<CorporateFormData>(() =>
        import("./validation").then((m) => m.corporateResolver(formMessages)),
      ),
    [formMessages],
  );

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CorporateFormData>({
    resolver: validation.resolver,
    shouldFocusError: false,
    defaultValues: { invoiceRequired: false },
  });
  useEffect(() => onSending?.(isSubmitting), [isSubmitting, onSending]);
  // Single source of truth for the VAT switch: the form value. The previous
  // version flipped aria-checked by hand, so clicking the label toggled the
  // checkbox without updating the switch (audit F-15).
  const invoiceRequired = useWatch({ control, name: "invoiceRequired" });

  const onSubmit = async (data: CorporateFormData) => {
    setFailure(null);
    const recaptchaToken = await getRecaptchaToken("quote");
    const problem = await postEnquiry("/api/quote", {
      type: "corporate",
      ...data,
      website: honeypotRef.current?.value || "",
      _formLoadedAt: formLoadedAt.current,
      _recaptchaToken: recaptchaToken,
      locale: document.documentElement.lang,
      _attribution: enquiryAttribution(),
    });
    if (problem) {
      trackFormError("corporate_quote", problem);
      onFailure();
      setFailure(problem);
      return;
    }
    trackFormSuccess("corporate_quote");
    trackLead({ content_name: "Corporate Quote", content_category: "corporate" });
    await onSuccess();
  };

  return (
    <form
      ref={formRef}
      onFocus={() => {
        markEnquiryStart();
        validation.preload();
      }}
      onSubmit={handleSubmit(onSubmit, (invalid) => {
        onFailure(); // the visitor may have gone back meanwhile
        revealFirstInvalid(formRef.current, invalid);
      })}
      noValidate
      className="space-y-5"
    >
      <HoneypotField ref={honeypotRef} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="companyName" className={labelClasses}>
            {t("companyName")} *
          </label>
          <input
            id="companyName"
            type="text"
            autoComplete="organization"
            aria-required="true"
            {...register("companyName")}
            {...fieldAria("companyName", errors.companyName)}
            className={inputClasses}
            placeholder={t("companyPlaceholder")}
          />
          <FieldError id="companyName" error={errors.companyName} />
        </div>
        <div>
          <label htmlFor="corp-name" className={labelClasses}>
            {t("contactName")}
          </label>
          <input
            id="corp-name"
            type="text"
            autoComplete="name"
            {...register("name")}
            {...fieldAria("corp-name", errors.name)}
            className={inputClasses}
          />
          <FieldError id="corp-name" error={errors.name} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="corp-email" className={labelClasses}>
            {t("businessEmail")} *
          </label>
          <input
            id="corp-email"
            type="email"
            autoComplete="email"
            aria-required="true"
            {...register("email")}
            {...fieldAria("corp-email", errors.email)}
            className={inputClasses}
            placeholder={t("businessEmailPlaceholder")}
          />
          <FieldError id="corp-email" error={errors.email} />
        </div>
        <div>
          <label htmlFor="corp-phone" className={labelClasses}>
            {t("phone")} *
          </label>
          <input
            id="corp-phone"
            type="tel"
            autoComplete="tel"
            aria-required="true"
            {...register("phone")}
            {...fieldAria("corp-phone", errors.phone)}
            className={inputClasses}
            placeholder={t("phonePlaceholder")}
          />
          <FieldError id="corp-phone" error={errors.phone} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="travellers" className={labelClasses}>
            {t("travellers")} *
          </label>
          <input
            id="travellers"
            type="text"
            aria-required="true"
            {...register("travellers")}
            {...fieldAria("travellers", errors.travellers)}
            className={inputClasses}
            placeholder={t("travellersPlaceholder")}
          />
          <FieldError id="travellers" error={errors.travellers} />
        </div>
        <div>
          <label htmlFor="travelDates" className={labelClasses}>
            {t("travelDates")} *
          </label>
          <input
            id="travelDates"
            type="text"
            aria-required="true"
            {...register("travelDates")}
            {...fieldAria("travelDates", errors.travelDates)}
            className={inputClasses}
            placeholder={t("datesPlaceholder")}
          />
          <FieldError id="travelDates" error={errors.travelDates} />
        </div>
      </div>

      <div>
        <label htmlFor="corp-destinations" className={labelClasses}>
          {t("destinations")} *
        </label>
        <textarea
          id="corp-destinations"
          rows={3}
          aria-required="true"
          {...register("destinations")}
          {...fieldAria("corp-destinations", errors.destinations, "corp-destinations-help")}
          className={inputClasses}
          placeholder={t("destPlaceholder")}
        />
        <p id="corp-destinations-help" className={helpClasses}>{t("itineraryHelp")}</p>
        <FieldError id="corp-destinations" error={errors.destinations} />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(invoiceRequired)}
          aria-labelledby="invoiceRequired-label"
          onClick={() =>
            setValue("invoiceRequired", !invoiceRequired, { shouldDirty: true })
          }
          className="group relative inline-flex h-6 w-11 items-center rounded-full bg-brand-navy/20 transition-colors aria-[checked=true]:bg-brand-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
        >
          <span className="inline-block h-4 w-4 rounded-full bg-white transition-transform translate-x-1 group-aria-[checked=true]:translate-x-6" />
        </button>
        <input
          id="invoiceRequired"
          type="checkbox"
          tabIndex={-1}
          aria-hidden="true"
          {...register("invoiceRequired")}
          className="sr-only"
        />
        <label
          id="invoiceRequired-label"
          htmlFor="invoiceRequired"
          className="text-sm text-brand-navy cursor-pointer"
        >
          {t("vatInvoice")}
        </label>
      </div>

      <div>
        <label htmlFor="corp-notes" className={labelClasses}>
          {t("additionalNotes")}
        </label>
        <textarea
          id="corp-notes"
          rows={4}
          {...register("notes")}
          {...fieldAria("corp-notes", errors.notes, "corp-notes-help")}
          className={inputClasses}
          placeholder={t("notesPlaceholder")}
        />
        <p id="corp-notes-help" className={helpClasses}>
          {t.rich("notesHelp", {
            email: (text) => <a href="mailto:info@jetset.com.cy" className="underline">{text}</a>,
          })}
        </p>
        <FieldError id="corp-notes" error={errors.notes} />
      </div>

      <SubmitError failure={failure} form={formRef} />

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <span>{t("submitting")}</span>
        ) : (
          <>
            <span>{t("submitCorporate")}</span>
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </button>

      <div className="mt-4">
        <FormTrustElements
          responseTime={t("responseTime")}
          freeConsultation={t("freeConsultation")}
          trustLicence={t("trustLicence")}
          trustClients={t("trustClients")}
          iataImageAlt={tCommon("iataAlt")}
          variant="dark"
        />
      </div>
    </form>
  );
}
