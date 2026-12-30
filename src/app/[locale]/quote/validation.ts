import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { z } from "zod";
import type { FormMessages } from "@/components/forms/schemas";
import { LIMITS } from "../../../lib/enquiry-limits.ts";
import { TRIP_TYPES } from "../../../lib/quote-constants.ts";

/* Schemas for the two quote forms. Imported at runtime only through
   createLazyResolver (dynamic import), so zod is not part of the /quote
   route chunk that Next.js prefetches from the home page. The forms import
   the data types with `import type` (erased at build time). */

type LuxuryMessages = FormMessages & { tripTypes: string };

const textRules = (m: FormMessages) => (max: number) => z.string().trim().max(max, m.tooLong(max));

/* Validation messages come from the `forms` namespace so they localize;
   errors render directly under their field, so the generic strings stay
   unambiguous. */
const buildCorporateSchema = (m: FormMessages) => {
  const text = textRules(m);
  return z.object({
    companyName: text(LIMITS.company).min(2, m.required),
    name: text(LIMITS.name).optional(),
    email: text(LIMITS.email).email(m.invalidEmail),
    phone: text(LIMITS.phone).min(5, m.required),
    travellers: text(LIMITS.people).min(1, m.required),
    travelDates: text(LIMITS.dates).min(1, m.required),
    destinations: text(LIMITS.route).min(2, m.required),
    invoiceRequired: z.boolean(),
    notes: text(LIMITS.text).optional(),
  });
};

export type CorporateFormData = z.infer<ReturnType<typeof buildCorporateSchema>>;

/* Luxury trip request (3-step wizard). tripTypes is step 1; the wizard
   validates one step's fields at a time with trigger(). */
const buildLuxurySchema = (m: LuxuryMessages) => {
  const text = textRules(m);
  return z.object({
    tripTypes: z.array(z.enum(TRIP_TYPES)).min(1, m.tripTypes).max(TRIP_TYPES.length),
    destinations: text(LIMITS.route).min(2, m.required),
    dates: text(LIMITS.dates).min(1, m.required),
    groupSize: text(LIMITS.people).min(1, m.required),
    budget: z.string().min(1, m.required),
    name: text(LIMITS.name).min(2, m.required),
    email: text(LIMITS.email).email(m.invalidEmail),
    phone: text(LIMITS.phone).min(5, m.required),
    specialRequirements: text(LIMITS.text).optional(),
  });
};

export type LuxuryFormData = z.infer<ReturnType<typeof buildLuxurySchema>>;

export const corporateResolver = (m: FormMessages): Resolver<CorporateFormData> =>
  zodResolver(buildCorporateSchema(m));

export const luxuryResolver = (m: LuxuryMessages): Resolver<LuxuryFormData> =>
  zodResolver(buildLuxurySchema(m));
