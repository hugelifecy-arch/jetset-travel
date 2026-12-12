import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Armchair,
  Briefcase,
  CalendarRange,
  Car,
  CheckCircle,
  Clock,
  FileText,
  Heart,
  Hotel,
  Info,
  Luggage,
  MapPin,
  Mountain,
  Phone,
  Plane,
  Route,
  ShieldCheck,
  Ship,
  Star,
  Sun,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { buildPageMetadata, CANONICAL_ORIGIN } from "@/lib/seo";
import { pageLastModified } from "@/lib/page-dates";
import {
  getLandingPage,
  landingLocale,
  landingWhatsAppHref,
  LANDING_PARENTS,
  LANDING_SHARED,
} from "@/lib/landing-pages";
import type { LandingIcon } from "@/lib/landing-pages/types";
import ServiceSchema from "@/components/seo/ServiceSchema";
import FAQSection from "@/components/sections/FAQSection";
import RelatedArticles from "@/components/sections/RelatedArticles";
import ServicesCrossLinks from "@/components/sections/ServicesCrossLinks";
import LandingPageLinks from "@/components/sections/LandingPageLinks";
import WhatsAppCtaLink from "@/components/ui/WhatsAppCtaLink";

/*
 * Shared template for the service landing pages (Dec 2026). The copy lives
 * in src/lib/landing-pages/<slug>.ts; each route under src/app/[locale]/ is
 * a thin page.tsx that names its slug.
 */

const ICONS: Record<LandingIcon, LucideIcon> = {
  plane: Plane,
  seat: Armchair,
  route: Route,
  luggage: Luggage,
  users: Users,
  file: FileText,
  clock: Clock,
  shield: ShieldCheck,
  star: Star,
  hotel: Hotel,
  ship: Ship,
  car: Car,
  map: MapPin,
  calendar: CalendarRange,
  heart: Heart,
  sun: Sun,
  mountain: Mountain,
  briefcase: Briefcase,
  phone: Phone,
  check: CheckCircle,
};

/** Metadata for a landing page route: `generateMetadata` calls this. */
export function landingPageMetadata(slug: string, locale: string): Metadata {
  const copy = getLandingPage(slug).copy[landingLocale(locale)];
  return buildPageMetadata({
    locale,
    routePath: `/${slug}`,
    title: copy.metaTitle,
    description: copy.metaDescription,
    keywords: [...copy.keywords],
  });
}

export default function LandingPage({ slug, locale }: { slug: string; locale: string }) {
  const page = getLandingPage(slug);
  const lang = landingLocale(locale);
  const copy = page.copy[lang];
  const shared = LANDING_SHARED[lang];
  const parent = LANDING_PARENTS[page.parent];
  const whatsappHref = landingWhatsAppHref(page, locale);
  const region = slug.replace(/-/g, "_");
  const id = (part: string) => `lp-${part}`;

  return (
    <>
      {/* Hero */}
      <section className="bg-brand-navy py-16 text-white sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-gold">
              {copy.heroLabel}
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{copy.heroTitle}</h1>
            <p className="mt-6 text-lg leading-relaxed text-white/85" data-speakable>
              {copy.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <WhatsAppCtaLink href={whatsappHref} newTabHint={shared.newTabHint} trackRegion={`${region}_hero`}>
                {shared.ctaWhatsApp}
              </WhatsAppCtaLink>
              <Link
                href={`/${locale}/quote`}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                {shared.ctaQuote}
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-6 text-sm text-white/70">{shared.heroNote}</p>
          </div>
        </div>
      </section>

      {/* In short */}
      <section className="bg-white py-14 sm:py-16" aria-labelledby={id("summary")}>
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-brand-navy/10 border-l-4 border-l-brand-gold bg-brand-light/60 p-6 sm:p-8">
            <h2 id={id("summary")} className="font-display text-2xl font-bold text-brand-navy">
              {shared.summaryTitle}
            </h2>
            <p className="mt-3 leading-relaxed text-brand-navy/80" data-speakable>
              {copy.summary}
            </p>
            <p className="mt-4 text-sm text-brand-navy/70">
              {shared.parentLead}{" "}
              <Link
                href={`/${locale}${parent.path[lang]}`}
                className="font-semibold text-brand-gold-ink underline-offset-2 hover:underline"
              >
                {parent.label[lang]}
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* What we arrange */}
      <section className="bg-white pb-16 sm:pb-20" aria-labelledby={id("services")}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id={id("services")}
            className="mx-auto max-w-3xl text-center font-display text-3xl font-bold text-brand-navy sm:text-4xl"
          >
            {copy.servicesTitle}
          </h2>
          <ul className="mt-12 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {copy.services.map((service, i) => {
              const Icon = ICONS[page.icons[i] ?? "check"];
              return (
                <li key={service.title} className="rounded-2xl border border-brand-navy/10 p-6 shadow-card">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/10 text-brand-gold-ink">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-brand-navy">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-navy/75">{service.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Good to know */}
      <section className="bg-brand-light py-16 sm:py-20" aria-labelledby={id("facts")}>
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 id={id("facts")} className="font-display text-3xl font-bold text-brand-navy sm:text-4xl">
            {copy.factsTitle}
          </h2>
          <ul className="mt-8 list-none space-y-3 p-0">
            {copy.facts.map((fact) => (
              <li key={fact} className="flex gap-3 rounded-xl bg-white p-4 shadow-card">
                <Info className="mt-0.5 h-5 w-5 flex-none text-brand-gold-ink" aria-hidden="true" />
                <span className="leading-relaxed text-brand-navy/85">{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-brand-navy py-16 text-white sm:py-20" aria-labelledby={id("steps")}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id={id("steps")} className="text-center font-display text-3xl font-bold sm:text-4xl">
            {shared.stepsTitle}
          </h2>
          <ol className="mt-12 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {shared.steps.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-white/15 bg-white/5 p-6">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-gold font-semibold text-brand-navy"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FAQSection
        title={`${copy.name}: ${shared.faqSuffix}`}
        items={copy.faqs.map((f) => ({ question: f.q, answer: f.a }))}
      />

      <LandingPageLinks locale={locale} slugs={page.related} />
      <RelatedArticles locale={locale} tags={[...page.blogTags]} />
      <ServicesCrossLinks locale={locale} include={[...page.crossLinks]} />

      {/* Closing CTA */}
      <section className="bg-brand-navy py-16 text-white sm:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{copy.ctaTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/80">{copy.ctaText}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <WhatsAppCtaLink href={whatsappHref} newTabHint={shared.newTabHint} trackRegion={`${region}_closing`}>
              {shared.ctaWhatsApp}
            </WhatsAppCtaLink>
            <Link
              href={`/${locale}/quote`}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              {shared.ctaQuote}
            </Link>
          </div>
        </div>
      </section>

      <ServiceSchema
        locale={locale}
        name={copy.name}
        description={copy.schemaDescription}
        url={`${CANONICAL_ORIGIN}/${locale}/${slug}`}
        serviceType={copy.serviceType}
        dateModified={pageLastModified(`/${slug}`, locale)}
      />
    </>
  );
}
