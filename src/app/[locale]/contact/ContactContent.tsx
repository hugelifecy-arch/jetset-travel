"use client";

import { useForm } from "react-hook-form";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { FieldError, fieldAria } from "@/components/forms/FieldError";
import HoneypotField from "@/components/forms/HoneypotField";
import SubmitError from "@/components/forms/SubmitError";
import { useFormMessages } from "@/components/forms/useFormMessages";
import { useKeepTicked } from "@/components/forms/useKeepTicked";
import { getRecaptchaToken } from "@/lib/recaptcha";
import { trackContact, trackLead } from "@/lib/analytics/fbpixel";
import { trackFormError, trackFormSuccess } from "@/lib/analytics/gtag";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Send,
  CheckCircle,
  Calendar,
} from "lucide-react";
import FormTrustElements from "@/components/forms/FormTrustElements";
import { enquiryAttribution } from "@/lib/attribution";
import { focusAndReveal, revealFirstInvalid } from "@/lib/focus-reveal";
import { postEnquiry, type SendFailure } from "@/lib/send-enquiry";
import { useEnquiryStart } from "@/lib/analytics/useEnquiryStart";
import { createLazyResolver } from "@/components/forms/lazyResolver";
import OfficeMap, { MAP_LINK_URL } from "./OfficeMap";
import type { ContactFormData } from "./validation";

/** Set NEXT_PUBLIC_SCHEDULING_URL (e.g. a live Calendly link) to show the
 *  "schedule a call" block; unset hides it rather than linking to a 404. */
const SCHEDULING_URL = process.env.NEXT_PUBLIC_SCHEDULING_URL?.trim() || "";

const inputClass =
  "w-full rounded-xl border border-brand-navy/20 px-4 py-3 text-sm text-brand-navy placeholder:text-brand-navy/70 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold outline-none transition-colors";

export default function ContactContent() {
  const markEnquiryStart = useEnquiryStart("contact_form");
  const locale = useLocale();
  const t = useTranslations("contactPage");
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

  const { tooLong } = useFormMessages();
  // zod (in ./validation) is fetched on first focus/submit, not with the page.
  const validation = useMemo(
    () =>
      createLazyResolver<ContactFormData>(() =>
        import("./validation").then((m) => m.contactResolver(t, tooLong)),
      ),
    [t, tooLong],
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    // No default values: they would replace what was typed before the page was ready.
    resolver: validation.resolver,
    shouldFocusError: false,
  });
  const formId = useId();
  useKeepTicked(formId, ["contactMethod"], setValue as (name: "contactMethod", value: string) => void);

  const onSubmit = async (data: ContactFormData) => {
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
      trackFormError("contact_form", problem);
      setFailure(problem);
      return;
    }
    trackFormSuccess("contact_form", { travel_type: data.travelType });
    trackContact();
    trackLead({ content_name: "Contact Form", content_category: "contact" });
    setSubmitted(true);
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-brand-navy text-white py-16 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-brand-gold font-semibold text-sm uppercase tracking-wider mb-4">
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

      {/* Two-column: Info Card + Form */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
            {/* Left: Navy Info Card */}
            <div className="bg-brand-navy text-white rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-8">
                  JetSet Travel Cyprus
                </h2>
                <ul className="space-y-6">
                  <li className="flex items-start gap-4">
                    <MapPin className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">{t("officeAddress")}</p>
                      <p className="text-white/70 text-sm leading-relaxed">
                        26A Agapinoros, 8049 Paphos, Cyprus
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Phone className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">{t("telephone")}</p>
                      <a
                        href="tel:+35799478073"
                        className="block py-1 text-white/70 text-sm hover:text-brand-gold transition-colors"
                      >
                        +357 99 478 073
                      </a>
                      <a
                        href="tel:+35799310993"
                        className="block py-1 text-white/70 text-sm hover:text-brand-gold transition-colors"
                      >
                        +357 99 310 993
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Mail className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">{t("email")}</p>
                      <a
                        href="mailto:info@jetset.com.cy"
                        className="text-white/70 text-sm hover:text-brand-gold transition-colors"
                      >
                        info@jetset.com.cy
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Clock className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">{t("officeHours")}</p>
                      <p className="text-white/70 text-sm leading-relaxed">
                        {t("schedule")}
                        <br />
                        {t("scheduleWed")}
                        <br />
                        {t("scheduleSat")}
                        <br />
                        {t("scheduleSun")}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
              <a
                href={`https://wa.me/35799478073?text=${locale === "ru" ? encodeURIComponent("Здравствуйте, я хотел бы обсудить мои планы на поездку.") : encodeURIComponent("Hi, I'd like to discuss my travel plans.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 flex items-center justify-center gap-3 rounded-full bg-[#25D366] px-8 py-4 text-sm font-semibold text-brand-dark hover:bg-[#22c35e] transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
                {t("chatWhatsApp")}
              </a>
            </div>

            {/* Right: Contact Form */}
            <div>
              {submitted ? (
                <div
                  ref={sentRef}
                  role="status"
                  tabIndex={-1}
                  className="flex flex-col items-center justify-center h-full text-center py-16 outline-none"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-gold/10 text-brand-gold mb-6">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-brand-navy mb-3">
                    {t("successTitle")}
                  </h3>
                  <p className="text-brand-navy/70 max-w-sm">
                    {t("successMessage")}
                  </p>
                </div>
              ) : (
                <form
                  ref={formRef}
                  id={formId}
                  // Used only until the page's scripts have loaded.
                  method="post"
                  action={`/api/form-not-sent?lang=${locale}`}
                  onFocus={() => {
                    markEnquiryStart();
                    validation.preload();
                  }}
                  onSubmit={handleSubmit(onSubmit, (invalid) => revealFirstInvalid(formRef.current, invalid))}
                  noValidate
                  className="space-y-5"
                >
                  <HoneypotField ref={honeypotRef} />

                  <div>
                    <h2 className="text-2xl font-bold text-brand-navy mb-2">
                      {t("formTitle")}
                    </h2>
                    <p className="text-brand-navy/70 text-sm">
                      {t("formSubtitle")}
                    </p>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-semibold text-brand-navy mb-2"
                    >
                      {t("fullName")} *
                    </label>
                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      aria-required="true"
                      {...register("name")}
                      {...fieldAria("name", errors.name)}
                      className={inputClass}
                      placeholder={t("namePlaceholder")}
                    />
                    <FieldError id="name" error={errors.name} />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-brand-navy mb-2"
                    >
                      {t("emailAddress")} *
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      aria-required="true"
                      {...register("email")}
                      {...fieldAria("email", errors.email)}
                      className={inputClass}
                      placeholder={t("emailPlaceholder")}
                    />
                    <FieldError id="email" error={errors.email} />
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-brand-navy mb-2"
                    >
                      {t("phoneNumber")} *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      aria-required="true"
                      {...register("phone")}
                      {...fieldAria("phone", errors.phone)}
                      className={inputClass}
                      placeholder={t("phonePlaceholder")}
                    />
                    <FieldError id="phone" error={errors.phone} />
                  </div>

                  {/* Company Name */}
                  <div>
                    <label
                      htmlFor="companyName"
                      className="block text-sm font-semibold text-brand-navy mb-2"
                    >
                      {t("companyName")}
                    </label>
                    <input
                      id="companyName"
                      type="text"
                      autoComplete="organization"
                      {...register("companyName")}
                      {...fieldAria("companyName", errors.companyName)}
                      className={inputClass}
                      placeholder={t("companyPlaceholder")}
                    />
                    <FieldError id="companyName" error={errors.companyName} />
                  </div>

                  {/* Travel Type */}
                  <div>
                    <label
                      htmlFor="travelType"
                      className="block text-sm font-semibold text-brand-navy mb-2"
                    >
                      {t("travelType")}
                    </label>
                    <select
                      id="travelType"
                      {...register("travelType")}
                      className={inputClass}
                    >
                      <option value="">{t("selectTravelType")}</option>
                      <option value="corporate">{t("travelTypeCorporate")}</option>
                      <option value="luxury">{t("travelTypeLuxury")}</option>
                      <option value="visa">{t("travelTypeVisa")}</option>
                      <option value="hotel">{t("travelTypeHotel")}</option>
                      <option value="other">{t("travelTypeOther")}</option>
                    </select>
                  </div>

                  {/* Preferred Contact Method */}
                  <fieldset>
                    <legend className="block text-sm font-semibold text-brand-navy mb-2">
                      {t("contactMethod")}
                    </legend>
                    <div className="flex flex-wrap gap-4">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value="whatsapp"
                          {...register("contactMethod")}
                          className="h-4 w-4 border-brand-navy/30 text-brand-gold focus:ring-brand-gold"
                        />
                        <span className="text-sm text-brand-navy">{t("contactWhatsApp")}</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value="phone"
                          {...register("contactMethod")}
                          className="h-4 w-4 border-brand-navy/30 text-brand-gold focus:ring-brand-gold"
                        />
                        <span className="text-sm text-brand-navy">{t("contactPhone")}</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value="email"
                          {...register("contactMethod")}
                          className="h-4 w-4 border-brand-navy/30 text-brand-gold focus:ring-brand-gold"
                        />
                        <span className="text-sm text-brand-navy">{t("contactEmailOption")}</span>
                      </label>
                    </div>
                  </fieldset>

                  {/* Message / Trip Details */}
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-semibold text-brand-navy mb-2"
                    >
                      {t("tripDetails")}
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      {...register("message")}
                      {...fieldAria("message", errors.message)}
                      className={inputClass}
                      placeholder={t("tripDetailsPlaceholder")}
                    />
                    <FieldError id="message" error={errors.message} />
                  </div>

                  <SubmitError failure={failure} form={formRef} />

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span>{t("bookingConsultation")}</span>
                    ) : (
                      <>
                        <span>{t("bookConsultation")}</span>
                        <Send className="ml-2 h-4 w-4" />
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

                  {/* How It Works */}
                  <div className="border-t border-brand-navy/10 pt-5 mt-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-navy/70 mb-3">
                      {t("howItWorks")}
                    </p>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 text-sm text-brand-navy/70">
                      <span className="flex items-center gap-1.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-gold/15 text-[11px] font-bold text-brand-gold-ink">1</span>
                        {t("howStep1")}
                      </span>
                      <span className="hidden sm:inline text-brand-navy/70">&rarr;</span>
                      <span className="flex items-center gap-1.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-gold/15 text-[11px] font-bold text-brand-gold-ink">2</span>
                        {t("howStep2")}
                      </span>
                      <span className="hidden sm:inline text-brand-navy/70">&rarr;</span>
                      <span className="flex items-center gap-1.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-gold/15 text-[11px] font-bold text-brand-gold-ink">3</span>
                        {t("howStep3")}
                      </span>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Scheduling section — rendered only when a real booking URL is
          configured. The hard-coded placeholder (calendly.com/jetset-travel/15min)
          returned HTTP 404 in production (audit 2026-10-21, F-03). */}
      {SCHEDULING_URL && (
      <section className="bg-brand-light py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Calendar className="mx-auto h-10 w-10 text-brand-gold mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-3">
              {t("calendlyTitle")}
            </h2>
            <p className="text-brand-navy/70 mb-8">
              {t("calendlySubtitle")}
            </p>
            <a
              href={SCHEDULING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy px-8 py-4 text-sm font-semibold text-white hover:bg-brand-navy/90 transition-colors"
            >
              <Calendar className="h-5 w-5" />
              {t("calendlyButton")}
            </a>
          </div>
        </div>
      </section>
      )}

      {/* Google Maps */}
      <section className="bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("findUs")}
            </h2>
            <p className="text-brand-navy/70">
              {t("findUsSubtitle")}
            </p>
          </div>
          {/* Click-to-load: no request to Google before the visitor asks. */}
          <OfficeMap />

          {/* Contact details below map */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-brand-navy">{t("officeAddress")}</p>
                <p className="text-sm text-brand-navy/70">{t("mapAddress")}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-brand-navy">{t("telephone")}</p>
                <p className="text-sm text-brand-navy/70">{t("mapPhone")}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-brand-navy">{t("email")}</p>
                <a href="mailto:info@jetset.com.cy" className="text-sm text-brand-navy/70 hover:text-brand-gold transition-colors">
                  {t("mapEmail")}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-brand-navy">{t("officeHours")}</p>
                <p className="text-sm text-brand-navy/70 leading-relaxed">
                  {t("mapHoursLine1")}<br />
                  {t("mapHoursLine2")}<br />
                  {t("mapHoursLine3")}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <a
              href={MAP_LINK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-brand-navy px-6 py-3 text-sm font-semibold text-white hover:bg-brand-navy/90 transition-colors"
            >
              <MapPin className="h-4 w-4" />
              {t("getDirections")}
            </a>
          </div>
        </div>
      </section>

      {/* IATA + Tourism Strip */}
      <section className="py-12 bg-white border-t border-brand-navy/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 relative">
                <Image
                  src="/images/iata-logo.png"
                  alt={tCommon("iataAlt")}
                  fill
                  className="object-contain"
                  loading="lazy"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-brand-navy">
                  {t("iataAccredited")}
                </p>
                <p className="text-xs text-brand-navy/70">
                  {t("iataOrg")}
                </p>
              </div>
            </div>
            <div className="hidden sm:block w-px h-10 bg-brand-navy/10" />
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 relative">
                <Image
                  src="/images/tourism-logo.png"
                  alt={tCommon("ctoAlt")}
                  fill
                  className="object-contain"
                  loading="lazy"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-brand-navy">
                  {t("ctoLicensed")}
                </p>
                <p className="text-xs text-brand-navy/70">
                  {t("ctoOrg")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
