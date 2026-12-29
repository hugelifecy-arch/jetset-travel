import type { Metadata } from "next";
import {
  CANONICAL_ORIGIN,
  getCanonicalUrl,
  getHreflangAlternates,
  type Locale,
} from "./canonical.ts";

export { CANONICAL_ORIGIN };
export const VERCEL_HOST = "jetset-travel.vercel.app";
// v4 (25 Oct 2026): the owner-supplied logo (navy JetSet, gold TRAVEL), traced
// to vector, stacked (JetSet over TRAVEL, thin rules dropped) on white so it
// fills the centre 630x630 square. WhatsApp desktop crops that square and
// shrinks it to ~96px; the one-line logo (4:1) left the letters ~10px tall.
// New file name so apps that cache preview images by URL fetch the new one.
export const OG_IMAGE = `${CANONICAL_ORIGIN}/images/jetset-og-image-v4.jpg`;

/**
 * Locale-prefixed paths that render with `robots: noindex` (translation-pending
 * stubs). The pages read this set to decide their robots meta, and sitemap.ts
 * excludes them, so a noindexed URL can never be submitted in sitemap.xml.
 * Remove an entry once the real translated text ships.
 */
export const NOINDEX_LOCALE_PATHS: ReadonlySet<string> = new Set([
  "/ru/privacy",
  "/ru/terms",
]);

/**
 * Business-wide aggregate review rating, sourced from the Google Business
 * Profile total. Single source of truth for the rating shown to visitors as
 * plain text (the Google reviews section and the luxury travel page). Update
 * here only — the numbers must agree across all pages and must never be
 * invented.
 *
 * Deliberately NOT published as structured data: Google excludes ratings a
 * business publishes about itself from review stars and forbids aggregating
 * ratings from other websites. tests/seo-no-self-serving-rating.test.js
 * guards this.
 */
export const REVIEW_AGGREGATE = {
  ratingValue: "4.9",
  reviewCount: "66",
  /** The day both figures were read on the profile; shown next to them. */
  checkedOn: "2026-10-22",
} as const;

/**
 * The rating as each language writes it: "4.9" / "4,9", and the date in words.
 * The date keeps day and month, and the Russian year and "г.", on one line.
 */
export function reviewAggregateFor(locale: string) {
  const ru = locale === "ru";
  return {
    rating: ru
      ? REVIEW_AGGREGATE.ratingValue.replace(".", ",")
      : REVIEW_AGGREGATE.ratingValue,
    count: REVIEW_AGGREGATE.reviewCount,
    date: new Intl.DateTimeFormat(ru ? "ru-RU" : "en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    })
      .format(new Date(REVIEW_AGGREGATE.checkedOn))
      .replace(/^(\d+) /, "$1\u00a0")
      .replace(/ г\.$/, "\u00a0г."),
  };
}

/**
 * Build the Metadata `alternates` object for a page.
 *
 * `routePath` is the path AFTER the locale segment (e.g. "/about", "/blog/foo").
 * Pass "" or "/" for the locale root.
 *
 * If the EN and RU variants live at DIFFERENT localised slugs (e.g.
 * /en/paphos-travel-agency vs /ru/turisticheskoe-agentstvo-pafos), pass
 * `languagePaths` to provide both — otherwise the same `routePath` is used
 * for both locales.
 *
 * Every URL emitted carries NO trailing slash so it matches the sitemap <loc>
 * byte-for-byte (Phase 3 canonical form locked in by GSC Performance data).
 */
export function localizedAlternates(
  locale: string,
  routePath = "",
  languagePaths?: { en: string; ru: string },
): Metadata["alternates"] {
  const loc = (locale === "ru" ? "ru" : "en") as Locale;
  const enPath = languagePaths?.en ?? routePath;
  const ruPath = languagePaths?.ru ?? routePath;

  const canonical = getCanonicalUrl(loc === "en" ? enPath : ruPath, loc);
  const enUrl = getCanonicalUrl(enPath, "en");
  const ruUrl = getCanonicalUrl(ruPath, "ru");
  // A noindexed locale version (translation-pending stub) is not a valid
  // hreflang target: Google and Bing ignore or flag hreflang that points at
  // noindex. Leave it out until the real translation ships.
  const enListed = !NOINDEX_LOCALE_PATHS.has(new URL(enUrl).pathname);
  const ruListed = !NOINDEX_LOCALE_PATHS.has(new URL(ruUrl).pathname);

  return {
    canonical,
    languages: {
      // Phase 5: explicit en-GB / ru-RU regional codes alongside language-only
      // ones so UK and Russian SERPs get an unambiguous targeting signal.
      ...(enListed && { en: enUrl, "en-GB": enUrl }),
      ...(ruListed && { ru: ruUrl, "ru-RU": ruUrl }),
      "x-default": enUrl,
    },
  };
}

/**
 * Convenience: get the hreflang map for the canonical locale-prefixed path
 * (e.g. "/en/corporate-travel"). Delegates to the LOCALE_ALTERNATES
 * source of truth so sitemap and pages can't drift.
 */
export { getHreflangAlternates };

export function buildPageMetadata({
  locale,
  routePath = "",
  title,
  description,
  keywords,
  languagePaths,
}: {
  locale: string;
  routePath?: string;
  title: string;
  description: string;
  keywords?: string[];
  languagePaths?: { en: string; ru: string };
}): Metadata {
  const isRussian = locale === "ru";
  const loc = (isRussian ? "ru" : "en") as Locale;
  const selfPath =
    languagePaths ? (isRussian ? languagePaths.ru : languagePaths.en) : routePath;
  const canonicalUrl = getCanonicalUrl(selfPath, loc);

  return {
    title: { absolute: title },
    description,
    ...(keywords && { keywords }),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: localizedAlternates(locale, routePath, languagePaths),
    openGraph: {
      type: "website",
      siteName: "JetSet Travel Cyprus",
      title,
      description,
      url: canonicalUrl,
      locale: isRussian ? "ru_RU" : "en_CY",
      alternateLocale: isRussian ? "en_CY" : "ru_RU",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: isRussian
            ? "JetSet Travel Cyprus — Туристическое агентство в Пафосе, Кипр"
            : "JetSet Travel Cyprus — Travel Agency in Paphos, Cyprus",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}
