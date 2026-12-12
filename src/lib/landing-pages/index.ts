/** Registry of the service landing pages (see ./types.ts). */
import { whatsAppChatLink } from "../labour-vfr.ts";
import type { LandingLocale, LandingPageDef } from "./types.ts";
import { businessClassFlights } from "./business-class-flights-cyprus.ts";
import { privateJetCharter } from "./private-jet-charter-cyprus.ts";
import { groupFlightBookings } from "./group-flight-bookings-cyprus.ts";
import { corporateLimassol } from "./corporate-travel-management-limassol.ts";
import { luxuryHoneymoons } from "./luxury-honeymoons-cyprus.ts";
import { luxuryCruises } from "./luxury-cruises-from-cyprus.ts";
import { maldivesHolidays } from "./maldives-holidays-from-cyprus.ts";
import { seychellesHolidays } from "./seychelles-holidays-from-cyprus.ts";
import { switzerlandSki } from "./switzerland-luxury-ski-holidays.ts";
import { vipLarnaca } from "./vip-airport-services-larnaca.ts";
import { vipPaphos } from "./vip-airport-services-paphos.ts";

export type { LandingCopy, LandingLocale, LandingPageDef } from "./types.ts";
export { LANDING_PARENTS, LANDING_SHARED } from "./shared.ts";

export const LANDING_PAGES: readonly LandingPageDef[] = [
  businessClassFlights,
  privateJetCharter,
  groupFlightBookings,
  corporateLimassol,
  luxuryHoneymoons,
  luxuryCruises,
  maldivesHolidays,
  seychellesHolidays,
  switzerlandSki,
  vipLarnaca,
  vipPaphos,
];

const BY_SLUG = new Map(LANDING_PAGES.map((p) => [p.slug, p]));

export function landingLocale(locale: string): LandingLocale {
  return locale === "ru" ? "ru" : "en";
}

/** The landing page for a route slug. Throws for an unknown slug. */
export function getLandingPage(slug: string): LandingPageDef {
  const page = BY_SLUG.get(slug);
  if (!page) throw new Error(`Unknown landing page: ${slug}`);
  return page;
}

/** wa.me link with this page's prefilled message. */
export function landingWhatsAppHref(page: LandingPageDef, locale: string): string {
  return whatsAppChatLink(page.copy[landingLocale(locale)].whatsapp);
}
