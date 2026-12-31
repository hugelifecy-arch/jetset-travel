import { z } from "zod";
import { LIMITS } from "../../lib/enquiry-limits.ts";

/**
 * Validation messages surface in the UI via react-hook-form, so they must be
 * localized. Schemas are built per-render from the `forms` message namespace
 * (see useFormMessages) instead of hardcoding English strings here.
 */
export interface FormMessages {
  /** e.g. "This field is required" */
  required: string;
  /** e.g. "Please enter a valid email address" */
  invalidEmail: string;
  /** e.g. "Please shorten this to 2,000 characters." */
  tooLong: (max: number) => string;
}

const textRules = (m: FormMessages) => (max: number) => z.string().max(max, m.tooLong(max));

export const buildCtaLeadFormSchema = (m: FormMessages) => {
  const text = textRules(m);
  return z.object({
    name: text(LIMITS.name).min(2, m.required),
    email: text(LIMITS.email).email(m.invalidEmail),
    phone: text(LIMITS.phone).optional(),
    travelType: z.string().optional(),
    travelers: z.string().optional(),
    urgency: z.string().optional(),
    budget: z.string().optional(),
    dates: text(LIMITS.dates).optional(),
    message: text(LIMITS.text).optional(),
  });
};

export type CTALeadFormValues = z.infer<ReturnType<typeof buildCtaLeadFormSchema>>;

export const buildExitIntentSchema = (m: FormMessages) => {
  const text = textRules(m);
  return z.object({
    name: text(LIMITS.name).min(2, m.required),
    email: text(LIMITS.email).email(m.invalidEmail),
    travelType: z.enum(["Corporate", "Leisure", "Visa"]).optional(),
  });
};

export type ExitIntentFormValues = z.infer<ReturnType<typeof buildExitIntentSchema>>;
