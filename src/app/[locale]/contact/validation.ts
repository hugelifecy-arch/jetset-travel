import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { z } from "zod";
import { LIMITS } from "../../../lib/enquiry-limits.ts";

/* Contact form schema. Imported at runtime only through createLazyResolver
   (dynamic import), so zod is not part of the /contact route chunk that
   Next.js prefetches from the home page's hero and header links. */

type Translate = (key: string) => string;

type TooLong = (max: number) => string;

function createContactSchema(t: Translate, tooLong: TooLong) {
  const text = (max: number) => z.string().max(max, tooLong(max));
  return z.object({
    name: text(LIMITS.name).min(2, t("nameMinLength")),
    email: text(LIMITS.email).email(t("invalidEmail")),
    phone: text(LIMITS.phone).min(8, t("phoneRequired")),
    companyName: text(LIMITS.company).optional(),
    travelType: z.string().optional(),
    // null when no radio button was chosen (react-hook-form), so not .optional().
    contactMethod: z.string().nullish(),
    message: text(LIMITS.text).optional(),
  });
}

export type ContactFormData = z.infer<ReturnType<typeof createContactSchema>>;

export const contactResolver = (t: Translate, tooLong: TooLong): Resolver<ContactFormData> =>
  zodResolver(createContactSchema(t, tooLong));
