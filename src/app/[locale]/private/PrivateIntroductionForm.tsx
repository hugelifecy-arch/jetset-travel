"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useLocale } from "next-intl";
import { FieldError, fieldAria } from "@/components/forms/FieldError";
import HoneypotField from "@/components/forms/HoneypotField";
import SubmitError from "@/components/forms/SubmitError";
import { useFormMessages } from "@/components/forms/useFormMessages";
import { useKeepTicked } from "@/components/forms/useKeepTicked";
import { getRecaptchaToken } from "@/lib/recaptcha";
import { trackFormError, trackFormSuccess } from "@/lib/analytics/gtag";
import { enquiryAttribution } from "@/lib/attribution";
import { focusAndReveal, revealFirstInvalid } from "@/lib/focus-reveal";
import { postEnquiry, type SendFailure } from "@/lib/send-enquiry";
import { useEnquiryStart } from "@/lib/analytics/useEnquiryStart";
import { createLazyResolver } from "@/components/forms/lazyResolver";
import type { PrivateFormData } from "./validation";

/*
 * Deliberately stripped-down enquiry form for the Private & Family Office
 * Travel page: name, organisation (optional), email, phone (optional),
 * preferred contact method, message (optional). Per the page spec there is
 * no budget field, no travel-date field and no trip-type dropdown.
 *
 * The page's own texts arrive as props from the server so this client
 * component ships no extra message namespace in the RSC payload.
 */

export interface PrivateFormLabels {
  name: string;
  organisation: string;
  email: string;
  phone: string;
  method: string;
  methodPhone: string;
  methodEmail: string;
  methodWhatsApp: string;
  message: string;
  optional: string;
  submit: string;
  submitting: string;
  success: string;
  invalidPhone: string;
}

const inputClass =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors focus:border-brand-gold focus:ring-1 focus:ring-brand-gold";
const errorClass = "mt-1.5 text-sm text-red-400";

export default function PrivateIntroductionForm({
  labels,
}: {
  labels: PrivateFormLabels;
}) {
  const markEnquiryStart = useEnquiryStart("private_enquiry");
  const locale = useLocale();
  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState<SendFailure | null>(null);
  const formLoadedAt = useRef(Date.now());
  const honeypotRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (submitted) focusAndReveal(sentRef.current);
  }, [submitted]);

  const formMessages = useFormMessages();
  // zod (in ./validation) is fetched on first focus/submit, not with the page.
  const validation = useMemo(
    () =>
      createLazyResolver<PrivateFormData>(() =>
        import("./validation").then((m) =>
          m.privateEnquiryResolver({ ...formMessages, invalidPhone: labels.invalidPhone }),
        ),
      ),
    [formMessages, labels.invalidPhone],
  );

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PrivateFormData>({
    resolver: validation.resolver,
    shouldFocusError: false,
  });
  const formId = useId();
  useKeepTicked(formId, ["contactMethod"], setValue as (name: "contactMethod", value: string) => void);

  const method = useWatch({ control, name: "contactMethod" });
  const needsPhone = method === "phone" || method === "whatsapp";

  const onSubmit = async (data: PrivateFormData) => {
    setFailure(null);
    const recaptchaToken = await getRecaptchaToken("private_enquiry");
    const problem = await postEnquiry("/api/private-enquiry", {
      ...data,
      website: honeypotRef.current?.value || "",
      _formLoadedAt: formLoadedAt.current,
      _recaptchaToken: recaptchaToken,
      locale: document.documentElement.lang,
      _attribution: enquiryAttribution(),
    });
    if (problem) {
      trackFormError("private_enquiry", problem);
      setFailure(problem);
      return;
    }
    trackFormSuccess("private_enquiry");
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <p
        ref={sentRef}
        role="status"
        tabIndex={-1}
        className="max-w-xl text-lg leading-relaxed text-white/80 outline-none"
      >
        {labels.success}
      </p>
    );
  }

  const contactMethods = [
    { value: "phone", label: labels.methodPhone },
    { value: "email", label: labels.methodEmail },
    { value: "whatsapp", label: labels.methodWhatsApp },
  ] as const;

  return (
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
      className="space-y-6"
      noValidate
    >
      <HoneypotField ref={honeypotRef} />

      <div>
        <label
          htmlFor="private-name"
          className="mb-2 block text-sm font-medium text-white/80"
        >
          {labels.name}
        </label>
        <input
          id="private-name"
          type="text"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "private-name-error" : undefined}
          {...register("name")}
          className={inputClass}
        />
        {errors.name && (
          <p
            id="private-name-error"
            role="alert"
            className="mt-1.5 text-sm text-red-400"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="private-organisation"
          className="mb-2 block text-sm font-medium text-white/80"
        >
          {labels.organisation}{" "}
          <span className="font-normal text-white/50">
            ({labels.optional})
          </span>
        </label>
        <input
          id="private-organisation"
          type="text"
          autoComplete="organization"
          {...register("organisation")}
          {...fieldAria("private-organisation", errors.organisation)}
          className={inputClass}
        />
        <FieldError id="private-organisation" error={errors.organisation} className={errorClass} />
      </div>

      <div>
        <label
          htmlFor="private-email"
          className="mb-2 block text-sm font-medium text-white/80"
        >
          {labels.email}
        </label>
        <input
          id="private-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "private-email-error" : undefined}
          {...register("email")}
          className={inputClass}
        />
        {errors.email && (
          <p
            id="private-email-error"
            role="alert"
            className="mt-1.5 text-sm text-red-400"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="private-phone"
          className="mb-2 block text-sm font-medium text-white/80"
        >
          {labels.phone}{" "}
          {!needsPhone && <span className="font-normal text-white/50">({labels.optional})</span>}
        </label>
        <input
          id="private-phone"
          type="tel"
          autoComplete="tel"
          aria-required={needsPhone}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "private-phone-error" : undefined}
          {...register("phone")}
          className={inputClass}
        />
        {errors.phone && <p id="private-phone-error" role="alert" className="mt-1.5 text-sm text-red-400">{errors.phone.message}</p>}
      </div>

      <fieldset>
        <legend className="mb-2 block text-sm font-medium text-white/80">
          {labels.method}
        </legend>
        <div className="flex flex-wrap gap-6">
          {contactMethods.map((method) => (
            <label
              key={method.value}
              className="inline-flex cursor-pointer items-center gap-2"
            >
              <input
                type="radio"
                value={method.value}
                aria-describedby={
                  errors.contactMethod ? "private-method-error" : undefined
                }
                {...register("contactMethod", {
                  // With another choice the phone may no longer be needed.
                  onChange: () => {
                    if (errors.phone) void trigger("phone");
                  },
                })}
                className="h-4 w-4 accent-brand-gold focus:ring-brand-gold"
              />
              <span className="text-sm text-white/80">{method.label}</span>
            </label>
          ))}
        </div>
        {errors.contactMethod && (
          <p
            id="private-method-error"
            role="alert"
            className="mt-1.5 text-sm text-red-400"
          >
            {errors.contactMethod.message}
          </p>
        )}
      </fieldset>

      <div>
        <label
          htmlFor="private-message"
          className="mb-2 block text-sm font-medium text-white/80"
        >
          {labels.message}{" "}
          <span className="font-normal text-white/50">
            ({labels.optional})
          </span>
        </label>
        <textarea
          id="private-message"
          rows={4}
          {...register("message")}
          {...fieldAria("private-message", errors.message)}
          className={inputClass}
        />
        <FieldError id="private-message" error={errors.message} className={errorClass} />
      </div>

      <SubmitError failure={failure} form={formRef} onDark />

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}
