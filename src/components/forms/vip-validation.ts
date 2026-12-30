import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { z } from "zod";
import type { FormMessages } from "./schemas";
import { LIMITS } from "../../lib/enquiry-limits.ts";
import { FLIGHT_NUMBER_PATTERN, VIP_AIRPORTS, VIP_SERVICES } from "../../lib/quote-constants.ts";

/* VIP airport request schema. Loaded only through createLazyResolver
   (dynamic import) so zod stays out of the /quote and /vip-services route
   chunks that Next.js prefetches; VipAirportForm imports the type only. */

type Messages = FormMessages & { flightNumberInvalid: string };

const buildVipSchema = (m: Messages) => {
  const text = (max: number) => z.string().trim().max(max, m.tooLong(max));
  return z.object({
    name: text(LIMITS.name).min(2, m.required),
    email: text(LIMITS.email).email(m.invalidEmail),
    phone: text(LIMITS.phone).min(5, m.required),
    airport: z.enum(VIP_AIRPORTS, { message: m.required }),
    service: z.enum(VIP_SERVICES, { message: m.required }),
    date: text(LIMITS.dates).min(1, m.required),
    flightNumber: text(LIMITS.flights).regex(FLIGHT_NUMBER_PATTERN, m.flightNumberInvalid).optional(),
    passengers: text(LIMITS.people).min(1, m.required),
    notes: text(LIMITS.text).optional(),
  });
};

export type VipFormData = z.infer<ReturnType<typeof buildVipSchema>>;

export const vipResolver = (m: Messages): Resolver<VipFormData> =>
  zodResolver(buildVipSchema(m));
