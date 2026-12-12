import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import LandingPage, { landingPageMetadata } from "@/components/sections/LandingPage";

/* Copy: src/lib/landing-pages/corporate-travel-management-limassol.ts */
const SLUG = "corporate-travel-management-limassol";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return landingPageMetadata(SLUG, locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LandingPage slug={SLUG} locale={locale} />;
}
