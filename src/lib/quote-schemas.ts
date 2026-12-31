import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Server-side schemas for every form that POSTs to /api/quote.       */
/*  Kept out of the route file so tests/quote-schemas.test.js can      */
/*  exercise them without a Next server (relative imports only).       */
/* ------------------------------------------------------------------ */

import {
  TRIP_TYPES,
  VIP_AIRPORTS,
  VIP_SERVICES,
  FLIGHT_NUMBER_PATTERN,
  type TripType,
  type VipAirport,
  type VipService,
} from "./quote-constants.ts";
import { LIMITS } from "./enquiry-limits.ts";

export {
  TRIP_TYPES,
  VIP_AIRPORTS,
  VIP_SERVICES,
  FLIGHT_NUMBER_PATTERN,
  type TripType,
  type VipAirport,
  type VipService,
};

export const CorporateSchema = z.object({
  type: z.literal("corporate"),
  companyName: z.string().min(2).max(LIMITS.company),
  name: z.string().max(LIMITS.name).optional(),
  email: z.string().email().max(LIMITS.email),
  phone: z.string().min(5).max(LIMITS.phone),
  travellers: z.string().min(1).max(LIMITS.people),
  travelDates: z.string().min(1).max(LIMITS.dates),
  destinations: z.string().min(2).max(LIMITS.route),
  invoiceRequired: z.boolean(),
  notes: z.string().max(LIMITS.text).optional(),
});

export const LuxurySchema = z.object({
  type: z.literal("luxury"),
  name: z.string().min(2).max(LIMITS.name),
  email: z.string().email().max(LIMITS.email),
  phone: z.string().min(5).max(LIMITS.phone),
  destinations: z.string().min(2).max(LIMITS.route),
  dates: z.string().min(1).max(LIMITS.dates),
  groupSize: z.string().min(1).max(LIMITS.people),
  budget: z.string().min(1).max(50),
  specialRequirements: z.string().max(LIMITS.text).optional(),
  // Optional so luxury payloads sent before the 3-step wizard still validate.
  tripTypes: z.array(z.enum(TRIP_TYPES)).max(TRIP_TYPES.length).optional(),
});

export const VipSchema = z.object({
  type: z.literal("vip"),
  name: z.string().min(2).max(LIMITS.name),
  email: z.string().email().max(LIMITS.email),
  phone: z.string().min(5).max(LIMITS.phone),
  airport: z.enum(VIP_AIRPORTS),
  service: z.enum(VIP_SERVICES),
  date: z.string().min(1).max(LIMITS.dates),
  flightNumber: z.string().max(LIMITS.flights).regex(FLIGHT_NUMBER_PATTERN).optional(),
  passengers: z.string().min(1).max(LIMITS.people),
  notes: z.string().max(LIMITS.text).optional(),
});

export const LeadSchema = z.object({
  name: z.string().min(2).max(LIMITS.name),
  phone: z.string().min(5).max(LIMITS.phone),
  route: z.string().min(3).max(LIMITS.route),
});

/**
 * Order matters: z.union returns the first matching member. The typed
 * schemas come first and the untyped quick-lead schema stays last, so every
 * payload that validated before VIP was added resolves to the same member.
 */
export const QuoteSchema = z.union([CorporateSchema, LuxurySchema, VipSchema, LeadSchema]);

export type QuoteData = z.infer<typeof QuoteSchema>;

/* ------------------------------------------------------------------ */
/*  Staff-email labels (English: the office inbox reads English)       */
/* ------------------------------------------------------------------ */

export const TRIP_TYPE_LABELS: Record<TripType, string> = {
  cruise: "Cruise",
  villa: "Villa",
  "vip-airport": "VIP airport service",
  "private-jet": "Private jet",
  yacht: "Yacht charter",
  hotel: "Five-star hotel",
  other: "Something else",
};

export const VIP_AIRPORT_LABELS: Record<VipAirport, string> = {
  LCA: "Larnaca (LCA)",
  PFO: "Paphos (PFO)",
};

export const VIP_SERVICE_LABELS: Record<VipService, string> = {
  arrival: "Arrival",
  departure: "Departure",
  both: "Arrival and departure",
};

/** Unique trip types in the canonical order, as a readable list. */
export function formatTripTypes(tripTypes: readonly TripType[] | undefined): string {
  if (!tripTypes?.length) return "";
  const chosen = new Set(tripTypes);
  return TRIP_TYPES.filter((type) => chosen.has(type))
    .map((type) => TRIP_TYPE_LABELS[type])
    .join(", ");
}

/** Label used in the notification subject ("New VIP Quote Request — …"). */
export function quoteTypeLabel(data: QuoteData): "Corporate" | "Luxury" | "VIP" | "Quick" {
  if (!("type" in data)) return "Quick";
  if (data.type === "corporate") return "Corporate";
  if (data.type === "vip") return "VIP";
  return "Luxury";
}
