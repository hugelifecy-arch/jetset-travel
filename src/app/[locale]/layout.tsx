import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import localFont from "next/font/local";
import { preload } from "react-dom";
import { NextIntlClientProvider } from "next-intl";
import HeaderClient from "@/components/layout/HeaderClient";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import MobileActionBar from "@/components/layout/MobileActionBar";
import CookieConsentBanner from "@/components/cookies/CookieConsentBanner";
import ExitIntentPopup from "@/components/layout/ExitIntentPopup";
import RecaptchaOnFormFocus from "@/components/forms/RecaptchaOnFormFocus";
import VisitStartTracker from "@/components/analytics/VisitStartTracker";
import { notFound } from "next/navigation";
import { CANONICAL_ORIGIN, OG_IMAGE, localizedAlternates } from "@/lib/seo";
import { LOCALES } from "@/lib/canonical";
import { pickClientMessages } from "@/lib/client-messages";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import VercelAnalytics from "@/components/analytics/VercelAnalytics";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import ContactClickTracker from "@/components/analytics/ContactClickTracker";
import YandexMetrica from "@/components/analytics/YandexMetrica";
import FacebookPixel from "@/components/analytics/FacebookPixel";
import MicrosoftClarity from "@/components/analytics/MicrosoftClarity";
import "../globals.css";


/* Upright faces are preloaded; italics are separate families that load only
   when italic text renders (quotes, legal pages, emphasis in articles). They
   were ~80 KB of preloaded font on every page, competing with the hero image
   on slow connections. globals.css routes em/i/cite/.italic to them. */
const dmSans = localFont({
  src: [
    {
      path: "../../fonts/dm-sans-latin-wght-normal.woff2",
      style: "normal",
    },
  ],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmSansItalic = localFont({
  src: [
    {
      path: "../../fonts/dm-sans-latin-wght-italic.woff2",
      style: "italic",
    },
  ],
  variable: "--font-dm-sans-italic",
  display: "swap",
  preload: false,
});

const playfair = localFont({
  src: [
    {
      path: "../../fonts/playfair-display-latin-wght-normal.woff2",
      style: "normal",
    },
  ],
  variable: "--font-playfair",
  display: "swap",
});

const playfairItalic = localFont({
  src: [
    {
      path: "../../fonts/playfair-display-latin-wght-italic.woff2",
      style: "italic",
    },
  ],
  variable: "--font-playfair-italic",
  display: "swap",
  preload: false,
});

/* Cyrillic coverage for /ru is NOT built here. The latin-subset files above
   contain no Cyrillic glyphs, and next/font appends a metric-adjusted
   `local(Arial)` fallback to each of them; Arial has Cyrillic, so any Cyrillic
   face listed after these swallowed Russian text on every device that ships
   Arial. The Inter / Playfair Display Cyrillic subsets are plain @font-face
   rules in globals.css (unicode-range, font-display: optional) served from
   /public/fonts, and the two upright files are preloaded for /ru only (below).
   Guarded by tests/fonts-cyrillic.test.js. */

const CYRILLIC_FONT_PRELOADS = [
  "/fonts/inter-cyrillic-wght-normal.woff2",
  "/fonts/playfair-display-cyrillic-wght-normal.woff2",
];

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ru" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const isRussian = locale === "ru";

  return {
    verification: {
      yandex: "c693997a9fde5229",
    },
    alternates: localizedAlternates(locale),
    title: {
      template: "%s | JetSet Travel Cyprus",
      default: isRussian
        ? "JetSet Travel Cyprus — Премиум Туристические Услуги"
        : "JetSet Travel Cyprus — Premium Travel Services",
    },
    description: isRussian
      ? "Аккредитованное IATA туристическое агентство в Пафосе, Кипр. Корпоративные путешествия, элитный отдых, визовые услуги и бронирование отелей."
      : "IATA-accredited travel agency in Paphos, Cyprus offering corporate travel management, luxury holidays, visa services, and hotel reservations.",
    openGraph: {
      type: "website",
      locale: isRussian ? "ru_RU" : "en_CY",
      alternateLocale: isRussian ? "en_CY" : "ru_RU",
      siteName: "JetSet Travel Cyprus",
      url: `${CANONICAL_ORIGIN}/${locale}`,
      title: isRussian
        ? "JetSet Travel Cyprus — Премиум Туристические Услуги"
        : "JetSet Travel Cyprus — Premium Travel Services",
      description: isRussian
        ? "Аккредитованное IATA туристическое агентство в Пафосе, Кипр. Корпоративные путешествия, элитный отдых, визовые услуги и бронирование отелей."
        : "IATA-accredited travel agency in Paphos, Cyprus offering corporate travel management, luxury holidays, visa services, and hotel reservations.",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: "JetSet Travel Cyprus",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: isRussian
        ? "JetSet Travel Cyprus — Премиум Туристические Услуги"
        : "JetSet Travel Cyprus — Premium Travel Services",
      description: isRussian
        ? "Аккредитованное IATA туристическое агентство в Пафосе, Кипр. Корпоративные путешествия, элитный отдых, визовые услуги и бронирование отелей."
        : "IATA-accredited travel agency in Paphos, Cyprus offering corporate travel management, luxury holidays, visa services, and hotel reservations.",
      images: [OG_IMAGE],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Unknown first segments (/ads.txt, /xmlrpc.php, /apple-touch-icon-precomposed.png)
  // reach this layout as `locale`. Reject them before the dynamic import below,
  // which otherwise throws MODULE_NOT_FOUND and returns HTTP 500.
  if (!(LOCALES as readonly string[]).includes(locale)) notFound();
  setRequestLocale(locale);
  const messages = (await import(`../../messages/${locale}.json`)).default;
  // Only the namespaces client components consume are serialized into the
  // page payload; server components read the full catalog via next-intl's
  // request config. Guarded by tests/client-messages.test.js.
  const clientMessages = pickClientMessages(messages);

  // Russian pages: fetch the upright Cyrillic faces with the HTML so they are
  // ready for first paint. Italics load on demand. react-dom's preload() emits
  // one <link rel="preload"> each (a literal <link> in <head> was duplicated).
  if (locale === "ru") {
    for (const href of CYRILLIC_FONT_PRELOADS) {
      preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
    }
  }

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* Before first paint: flag visitors who already chose cookie settings
            so the server-rendered consent banner stays hidden for them (see
            CookieConsentBanner). Reads only whether the cookie exists. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(/(?:^|; )cookie_consent=/.test(document.cookie))document.documentElement.setAttribute("data-consent","")}catch(e){}',
          }}
        />
        {/* Analytics connection hints live inside the consent-gated analytics
            components (GoogleAnalytics, YandexMetrica, FacebookPixel,
            MicrosoftClarity) so we don't open connections to trackers before
            the visitor grants consent. */}
        {/* Maps */}
        <link rel="dns-prefetch" href="https://maps.google.com" />
        <link rel="dns-prefetch" href="https://www.google.com" />
        {/* Messaging */}
        <link rel="preconnect" href="https://wa.me" />
        <link rel="dns-prefetch" href="https://wa.me" />
        {/* AI search / LLM discovery — point crawlers at the
            machine-readable summary and AI usage policy from any page. */}
        <link
          rel="alternate"
          type="text/markdown"
          title="JetSet Travel Cyprus — LLM-friendly summary"
          href="/llms.txt"
        />
        <link
          rel="alternate"
          type="text/markdown"
          title="JetSet Travel Cyprus — full AI knowledge file"
          href="/llms-full.txt"
        />
        <link rel="ai-policy" href="/ai.txt" />
      </head>
      <body
        className={`${dmSans.variable} ${dmSansItalic.variable} ${playfair.variable} ${playfairItalic.variable} antialiased`}
      >
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <a
            href="#main-content"
            className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-[100] focus-visible:rounded-md focus-visible:bg-brand-navy focus-visible:px-4 focus-visible:py-2 focus-visible:text-white focus-visible:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E86C1]"
          >
            {locale === "ru" ? "Перейти к основному содержанию" : "Skip to main content"}
          </a>
          <HeaderClient />
          <Breadcrumbs />
          <main id="main-content" className="min-h-screen">{children}</main>
          <Footer />
          <WhatsAppButton />
          <MobileActionBar />
          <BreadcrumbSchema />
          <CookieConsentBanner />
          <ExitIntentPopup />
          <VercelAnalytics />
          <GoogleAnalytics />
          <ContactClickTracker />
          <VisitStartTracker />
          <YandexMetrica />
          <FacebookPixel />
          <MicrosoftClarity />
          {/* reCAPTCHA loads on first form focus (or at submit), not on every page. */}
          <RecaptchaOnFormFocus />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
