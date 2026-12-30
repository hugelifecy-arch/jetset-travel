/**
 * How many characters the boxes of the enquiry forms take. The browser and the
 * server read this one list, so a text that a form accepts is never refused by
 * the server. The form says under the box what is too long; do not cut texts
 * with the maxlength attribute, it drops the end of a pasted text without a
 * word. Kept free of zod so that forms can import it (see forms/lazyResolver).
 */
export const LIMITS = {
  name: 80,
  company: 120,
  email: 120,
  /** Room for two numbers. */
  phone: 60,
  country: 80,
  dates: 300,
  /** Travellers, group size, passengers. */
  people: 300,
  /** Two flights with times. */
  flights: 40,
  /** Destinations or a whole itinerary. */
  route: 2000,
  /** Messages, notes and wishes. */
  text: 5000,
} as const;

/** Robots fill in forms at once: the server refuses anything sent sooner after the form appeared. */
export const MIN_FILL_MS = 3000;
