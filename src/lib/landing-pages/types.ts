/**
 * Service landing pages (Dec 2026): eleven narrow pages, each for one
 * search intent, rendered by components/sections/LandingPage.tsx.
 *
 * Pure data, no Next or React imports, so tests/ can import it.
 *
 * Copy rules (same as the Labour/VFR pages): no prices, no guaranteed
 * fares or availability, nothing JetSet does not arrange itself. Private
 * jets and yachts are "through charter partners".
 */
export type LandingLocale = "en" | "ru";

/** Icons the template can render; mapped to lucide in LandingPage.tsx. */
export type LandingIcon =
  | "plane"
  | "seat"
  | "route"
  | "luggage"
  | "users"
  | "file"
  | "clock"
  | "shield"
  | "star"
  | "hotel"
  | "ship"
  | "car"
  | "map"
  | "calendar"
  | "heart"
  | "sun"
  | "mountain"
  | "briefcase"
  | "phone"
  | "check";

/** The broader service page a landing page belongs to. */
export type LandingParent = "flights" | "vip" | "corporate" | "luxury" | "cruises";

/** Keys of components/sections/ServicesCrossLinks.tsx. */
export type LandingCrossLink =
  | "corporate"
  | "luxury"
  | "hotels"
  | "visa"
  | "flights"
  | "cruises"
  | "paphos"
  | "seasonalStaff";

export interface LandingCopy {
  /** <title>, at most 65 characters. */
  metaTitle: string;
  /** Meta description, 110–160 characters. */
  metaDescription: string;
  keywords: string[];
  /** Short name: breadcrumb, link cards, FAQ heading. */
  name: string;
  /** One sentence for link cards on other pages. */
  cardText: string;
  heroLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  /** "In short" answer paragraph. */
  summary: string;
  servicesTitle: string;
  services: ReadonlyArray<{ title: string; text: string }>;
  factsTitle: string;
  facts: readonly string[];
  faqs: ReadonlyArray<{ q: string; a: string }>;
  ctaTitle: string;
  ctaText: string;
  /** Prefilled WhatsApp text for this page's buttons. */
  whatsapp: string;
  schemaDescription: string;
  serviceType: string;
}

export interface LandingPageDef {
  /** Route folder under src/app/[locale]/ — the same slug in both locales. */
  slug: string;
  parent: LandingParent;
  /** One icon per service card, in order. */
  icons: readonly LandingIcon[];
  /** Slugs of sibling landing pages to link to. */
  related: readonly string[];
  crossLinks: readonly LandingCrossLink[];
  /** Blog tags for the "Related reading" block. */
  blogTags: readonly string[];
  copy: Record<LandingLocale, LandingCopy>;
}
