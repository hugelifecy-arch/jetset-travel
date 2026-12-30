"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { Check, Send } from "lucide-react";
import { FieldError, fieldAria } from "@/components/forms/FieldError";
import HoneypotField from "@/components/forms/HoneypotField";
import SubmitError from "@/components/forms/SubmitError";
import { createLazyResolver } from "@/components/forms/lazyResolver";
import { useFormMessages } from "@/components/forms/useFormMessages";
import { trackFormError, trackFormSuccess } from "@/lib/analytics/gtag";
import { useEnquiryStart } from "@/lib/analytics/useEnquiryStart";
import { enquiryAttribution } from "@/lib/attribution";
import { focusAndReveal, revealFirstInvalid } from "@/lib/focus-reveal";
import { getRecaptchaToken } from "@/lib/recaptcha";
import { postEnquiry, type SendFailure } from "@/lib/send-enquiry";
import { whatsAppHref } from "@/lib/whatsapp-message";
import type { CruiseFormData } from "./validation";

const labelClass = "block text-sm font-semibold text-brand-navy mb-1.5";
const inputClass =
  "w-full rounded-xl border border-brand-navy/20 px-4 py-3 text-sm text-brand-navy placeholder:text-brand-navy/70 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold outline-none transition-colors";
const selectClass = `${inputClass} bg-white`;

export default function CruiseEnquiryForm({
  destinations,
  cruiseLines,
}: {
  destinations: readonly string[];
  cruiseLines: readonly string[];
}) {
  const markEnquiryStart = useEnquiryStart("cruise_enquiry");
  const locale = useLocale();
  const t = useTranslations("cruisesPage");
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
  // zod (in ./validation) is fetched on first focus/submit, not with the page.
  const validation = useMemo(
    () =>
      createLazyResolver<CruiseFormData>(() =>
        import("./validation").then((m) => m.cruiseResolver(formMessages)),
      ),
    [formMessages],
  );
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CruiseFormData>({
    // No default values: they would replace what was typed before the page was ready.
    resolver: validation.resolver,
    shouldFocusError: false,
  });

  const onSubmit = async (data: CruiseFormData) => {
    setFailure(null);
    const recaptchaToken = await getRecaptchaToken("cruise_enquiry");
    const problem = await postEnquiry("/api/cruise-enquiry", {
      ...data,
      website: honeypotRef.current?.value || "",
      _formLoadedAt: formLoadedAt.current,
      _recaptchaToken: recaptchaToken,
      locale: document.documentElement.lang,
      _attribution: enquiryAttribution(),
    });
    if (problem) {
      trackFormError("cruise_enquiry", problem);
      setFailure(problem);
      return;
    }
    trackFormSuccess("cruise_enquiry");
    setSubmitted(true);
  };

  /** The box itself: name, id and the texts under it. */
  const box = (name: keyof CruiseFormData, id: string) => ({
    id,
    ...register(name),
    ...fieldAria(id, errors[name]),
  });

  const preferCall = (
    <p className="text-brand-navy/70 text-sm">
      {t.rich("formPreferCall", {
        phone: (text) => (
          <a href="tel:+35799478073" className="whitespace-nowrap font-semibold text-brand-navy underline">{text}</a>
        ),
        whatsapp: (text) => (
          <a
            href={whatsAppHref("/en/cruises", locale)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand-navy underline"
          >
            {text}
          </a>
        ),
      })}
    </p>
  );

  if (submitted) {
    return (
      <div
        ref={sentRef}
        role="status"
        tabIndex={-1}
        className="text-center px-4 py-12 bg-brand-light rounded-2xl outline-none"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-6">
          <Check className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="text-lg font-semibold text-brand-navy mb-2">{t("formSuccess")}</p>
        {preferCall}
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      // Used only until the page's scripts have loaded.
      method="post"
      action={`/api/form-not-sent?lang=${locale}`}
      onFocus={() => {
        markEnquiryStart();
        validation.preload();
      }}
      onSubmit={handleSubmit(onSubmit, (invalid) => revealFirstInvalid(formRef.current, invalid))}
      noValidate
      className="space-y-6"
    >
      <HoneypotField ref={honeypotRef} />

      {/* Personal details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cruise-name" className={labelClass}>{t("formName")} *</label>
          <input
            {...box("name", "cruise-name")}
            type="text"
            autoComplete="name"
            aria-required="true"
            placeholder={t("namePlaceholder")}
            className={inputClass}
          />
          <FieldError id="cruise-name" error={errors.name} />
        </div>
        <div>
          <label htmlFor="cruise-email" className={labelClass}>{t("formEmail")} *</label>
          <input
            {...box("email", "cruise-email")}
            type="email"
            autoComplete="email"
            aria-required="true"
            placeholder={t("emailPlaceholder")}
            className={inputClass}
          />
          <FieldError id="cruise-email" error={errors.email} />
        </div>
        <div>
          <label htmlFor="cruise-phone" className={labelClass}>{t("formPhone")}</label>
          <input
            {...box("phone", "cruise-phone")}
            type="tel"
            autoComplete="tel"
            placeholder={t("phonePlaceholder")}
            className={inputClass}
          />
          <FieldError id="cruise-phone" error={errors.phone} />
        </div>
        <div>
          <label htmlFor="cruise-country" className={labelClass}>{t("formCountry")}</label>
          <input
            {...box("country", "cruise-country")}
            type="text"
            autoComplete="country-name"
            placeholder={t("countryPlaceholder")}
            className={inputClass}
          />
          <FieldError id="cruise-country" error={errors.country} />
        </div>
      </div>

      {/* Cruise preferences */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cruise-destination" className={labelClass}>{t("formDestination")}</label>
          <select {...box("destination", "cruise-destination")} className={selectClass}>
            <option value="">{t("destNotSure")}</option>
            {destinations.map((d) => (
              <option key={d} value={d}>{t(`${d}Title`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cruise-line" className={labelClass}>{t("formCruiseLine")}</label>
          <select {...box("cruiseLine", "cruise-line")} className={selectClass}>
            <option value="">{t("lineNotSure")}</option>
            <option value="any">{t("lineAny")}</option>
            {cruiseLines.map((line) => (
              <option key={line} value={line}>{line}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cruise-dates" className={labelClass}>{t("formDates")}</label>
          <input
            {...box("dates", "cruise-dates")}
            type="text"
            placeholder={t("datesPlaceholder")}
            className={inputClass}
          />
          <FieldError id="cruise-dates" error={errors.dates} />
        </div>
        <div>
          <label htmlFor="cruise-duration" className={labelClass}>{t("formDuration")}</label>
          <select {...box("duration", "cruise-duration")} className={selectClass}>
            <option value="">{t("lineNotSure")}</option>
            <option value="3-5">{t("duration3_5")}</option>
            <option value="7">{t("duration7")}</option>
            <option value="10-14">{t("duration10_14")}</option>
            <option value="15+">{t("duration15plus")}</option>
            <option value="world">{t("durationWorld")}</option>
          </select>
        </div>
      </div>

      {/* Guests & cabin */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="cruise-adults" className={labelClass}>{t("formAdults")}</label>
          <input
            {...box("adults", "cruise-adults")}
            type="text"
            inputMode="numeric"
            defaultValue="2"
            className={inputClass}
          />
          <FieldError id="cruise-adults" error={errors.adults} />
        </div>
        <div>
          <label htmlFor="cruise-children" className={labelClass}>{t("formChildren")}</label>
          <input
            {...box("children", "cruise-children")}
            type="text"
            inputMode="numeric"
            defaultValue="0"
            className={inputClass}
          />
          <FieldError id="cruise-children" error={errors.children} />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="cruise-cabin" className={labelClass}>{t("formCabin")}</label>
          <select {...box("cabin", "cruise-cabin")} className={selectClass}>
            <option value="">{t("cabinNotSure")}</option>
            <option value="inside">{t("cabinInside")}</option>
            <option value="ocean-view">{t("cabinOceanView")}</option>
            <option value="balcony">{t("cabinBalcony")}</option>
            <option value="suite">{t("cabinSuite")}</option>
            <option value="haven">{t("cabinHaven")}</option>
          </select>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="cruise-budget" className={labelClass}>{t("formBudget")}</label>
          <select {...box("budget", "cruise-budget")} className={selectClass}>
            <option value="">{t("budgetFlexible")}</option>
            <option value="under-1k">{t("budgetUnder1k")}</option>
            <option value="1k-2500">{t("budget1k_2500")}</option>
            <option value="2500-5k">{t("budget2500_5k")}</option>
            <option value="5k-10k">{t("budget5k_10k")}</option>
            <option value="10k+">{t("budget10kPlus")}</option>
          </select>
        </div>
      </div>

      {/* Occasion & requirements */}
      <div>
        <label htmlFor="cruise-occasion" className={labelClass}>{t("formOccasion")}</label>
        <select {...box("occasion", "cruise-occasion")} className={selectClass}>
          <option value="">{t("occasionNone")}</option>
          <option value="honeymoon">{t("occasionHoneymoon")}</option>
          <option value="anniversary">{t("occasionAnniversary")}</option>
          <option value="birthday">{t("occasionBirthday")}</option>
          <option value="group">{t("occasionGroup")}</option>
          <option value="other">{t("occasionOther")}</option>
        </select>
      </div>
      <div>
        <label htmlFor="cruise-requirements" className={labelClass}>{t("formRequirements")}</label>
        <textarea
          {...box("requirements", "cruise-requirements")}
          rows={4}
          placeholder={t("requirementsPlaceholder")}
          className={inputClass}
        />
        <FieldError id="cruise-requirements" error={errors.requirements} />
      </div>

      {/* Submit */}
      <SubmitError failure={failure} form={formRef} />
      <div className="space-y-4 text-center">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center rounded-full bg-brand-gold px-10 py-4 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors disabled:opacity-60 shadow-lg"
        >
          {isSubmitting ? (
            <span>{t("formSubmitting")}</span>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" aria-hidden="true" />
              <span>{t("formSubmit")}</span>
            </>
          )}
        </button>
        {preferCall}
      </div>
    </form>
  );
}
