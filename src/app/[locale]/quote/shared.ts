import type { useTranslations } from "next-intl";

export const inputClasses =
  "w-full rounded-xl border border-brand-navy/20 px-4 py-3 text-sm text-brand-navy placeholder:text-brand-navy/70 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold outline-none transition-colors";
export const labelClasses = "block text-sm font-semibold text-brand-navy mb-2";
export const helpClasses = "mt-1.5 text-xs text-brand-navy/70";
export const errorClasses = "mt-1.5 text-sm text-red-700";

export type QuoteTFunction = ReturnType<typeof useTranslations<"quotePage">>;
