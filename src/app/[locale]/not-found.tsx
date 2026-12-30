import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, MessageCircle } from "lucide-react";

// Fixed text on purpose: reading the visitor's language for the title here
// makes unknown blog addresses answer 500, because this file is also built
// into the static pages. [...rest]/page.tsx sets the translated title.
export const metadata: Metadata = {
  title: "Page not found / Страница не найдена",
  alternates: {},
};

export default async function NotFound() {
  // Resolve the locale via next-intl's request scope (seeded by the [locale]
  // layout's setRequestLocale) instead of sniffing request headers. This
  // matters beyond correctness: the not-found boundary is embedded in every
  // page's prerendered payload, so a headers() call here used to opt the
  // ENTIRE [locale] tree out of static generation.
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "notFound" });
  const nav = await getTranslations({ locale, namespace: "nav" });

  const whatsappText =
    locale === "ru"
      ? encodeURIComponent("Здравствуйте JetSet, мне нужна помощь с...")
      : encodeURIComponent("Hi JetSet, I'd like help with...");

  // What people look for most comes first.
  const links = [
    { href: `/${locale}/visa-services`, title: nav("visas") },
    { href: `/${locale}/corporate-travel`, title: nav("corporate") },
    { href: `/${locale}/luxury-travel`, title: nav("luxury") },
    { href: `/${locale}/labour-vfr-flights-cyprus`, title: nav("labourVfr") },
    { href: `/${locale}/cruises`, title: nav("cruises") },
    { href: `/${locale}/services`, title: nav("allServices") },
    { href: `/${locale}/blog`, title: nav("blog") },
    { href: `/${locale}/contact`, title: nav("contact") },
  ];

  return (
    <section className="bg-brand-navy py-10 text-white sm:py-16">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold leading-tight md:text-4xl">{t("title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-white/85">{t("description")}</p>
        <a
          href={`https://wa.me/35799478073?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#25D366] px-7 py-3 text-sm font-semibold text-brand-dark transition-colors hover:bg-[#20BD5A]"
        >
          <MessageCircle className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("whatsappButton")}
        </a>
        <ul className="mt-8 grid list-none grid-cols-1 gap-3 p-0 text-left sm:grid-cols-2">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex min-h-12 items-center justify-between rounded-xl border border-white/20 bg-white/5 px-4 py-3 font-semibold transition-colors hover:bg-white/10"
              >
                {link.title}
                <ArrowRight className="h-4 w-4 flex-none text-brand-gold" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
