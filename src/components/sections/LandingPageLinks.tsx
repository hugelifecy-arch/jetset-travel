import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getLandingPage, landingLocale, LANDING_SHARED } from "@/lib/landing-pages";

/**
 * Link cards to service landing pages (src/lib/landing-pages). Used on the
 * landing pages themselves ("Related services") and on the broader service
 * pages they belong to, so each landing page has inbound internal links.
 */
export default function LandingPageLinks({
  locale,
  slugs,
  title,
  intro,
  background = "light",
}: {
  locale: string;
  slugs: readonly string[];
  title?: string;
  intro?: string;
  background?: "white" | "light";
}) {
  const lang = landingLocale(locale);
  const shared = LANDING_SHARED[lang];
  const pages = slugs.map(getLandingPage);
  const cols =
    pages.length === 2
      ? "sm:grid-cols-2 max-w-4xl mx-auto"
      : pages.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section className={`py-16 sm:py-20 ${background === "light" ? "bg-brand-light" : "bg-white"}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-bold text-brand-navy sm:text-4xl">
            {title ?? shared.relatedTitle}
          </h2>
          {intro && <p className="mt-4 leading-relaxed text-brand-navy/75">{intro}</p>}
        </div>
        <ul className={`mt-10 grid list-none grid-cols-1 gap-5 p-0 ${cols}`}>
          {pages.map((page) => {
            const copy = page.copy[lang];
            return (
              <li key={page.slug}>
                <Link
                  href={`/${locale}/${page.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-brand-navy/10 bg-white p-6 shadow-card transition-all hover:border-brand-gold/30 hover:shadow-luxury"
                >
                  <h3 className="text-lg font-bold text-brand-navy">{copy.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-navy/75">{copy.cardText}</p>
                  <span className="mt-4 inline-flex items-center text-sm font-semibold text-brand-gold-ink">
                    {shared.relatedCta}
                    <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
