import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

/**
 * The title in the visitor's language; not-found.tsx can only carry a fixed
 * one. An unknown page is no copy of the home page, so no canonical address.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "notFound" });
  return { title: t("title"), alternates: {} };
}

/**
 * Unmatched paths under a valid locale (/en/<anything-unknown>) previously
 * fell through to the root not-found boundary, which rendered an unstyled,
 * English-only fragment with no <html>/<body>, header or footer (audit F-06).
 * Routing them here renders the localized [locale]/not-found.tsx inside the
 * normal site layout, still with HTTP 404.
 */
export default function UnknownLocalizedRoute() {
  notFound();
}
