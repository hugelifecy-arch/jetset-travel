import { z } from "zod";
import { LIMITS } from "./enquiry-limits.ts";

/** What /api/contact accepts from the contact page, the home page form and the exit window. */
export const contactSchema = z.object({
  name: z.string().min(2).max(LIMITS.name),
  email: z.string().email().max(LIMITS.email),
  phone: z.string().max(LIMITS.phone).optional(),
  companyName: z.string().max(LIMITS.company).optional(),
  message: z.string().max(LIMITS.text).optional(),
  travelType: z.string().max(50).optional(),
  travelers: z.string().max(50).optional(),
  urgency: z.string().max(50).optional(),
  budget: z.string().max(50).optional(),
  contactMethod: z.string().max(50).nullish(),
  dates: z.string().max(LIMITS.dates).optional(),
});
