import { z } from "zod";
import { LIMITS } from "./enquiry-limits.ts";

/** Cruise enquiry; the form and /api/cruise-enquiry use the same rules. */
export function createCruiseSchema(m: {
  required: string;
  invalidEmail: string;
  tooLong: (max: number) => string;
}) {
  const text = (max: number) => z.string().trim().max(max, m.tooLong(max));
  return z.object({
    name: text(LIMITS.name).min(2, m.required),
    email: text(LIMITS.email).email(m.invalidEmail),
    phone: text(LIMITS.phone).optional(),
    country: text(LIMITS.country).optional(),
    destination: text(120).optional(),
    cruiseLine: text(120).optional(),
    dates: text(LIMITS.dates).optional(),
    duration: text(50).optional(),
    adults: text(20).optional(),
    children: text(20).optional(),
    cabin: text(80).optional(),
    budget: text(50).optional(),
    occasion: text(120).optional(),
    requirements: text(LIMITS.text).optional(),
  });
}

export const cruiseSchema = createCruiseSchema({
  required: "Required", invalidEmail: "Invalid email", tooLong: () => "Too long",
});
