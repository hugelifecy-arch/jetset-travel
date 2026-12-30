import { z } from "zod";
import { LIMITS } from "./enquiry-limits.ts";

export function createPrivateEnquirySchema(messages: {
  required: string;
  invalidEmail: string;
  invalidPhone: string;
  tooLong: (max: number) => string;
}) {
  const text = (max: number) => z.string().trim().max(max, messages.tooLong(max));
  return z.object({
    name: text(LIMITS.name).min(2, messages.required),
    organisation: text(LIMITS.company).optional(),
    email: text(LIMITS.email).email(messages.invalidEmail),
    phone: text(LIMITS.phone).optional(),
    contactMethod: z.enum(["phone", "email", "whatsapp"], { message: messages.required }),
    message: text(LIMITS.text).optional(),
  }).superRefine((data, ctx) => {
    if (data.contactMethod === "email" && !data.phone) return;
    if (!data.phone || !/^\+?[\d\s().-]+$/.test(data.phone) ||
      data.phone.replace(/\D/g, "").length < 7 || data.phone.replace(/\D/g, "").length > 15) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: messages.invalidPhone });
    }
  });
}
