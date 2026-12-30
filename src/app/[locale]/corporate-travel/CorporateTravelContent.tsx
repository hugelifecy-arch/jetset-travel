"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import {
  Zap,
  ShieldCheck,
  Clock,
  FileText,
  Phone,
  UserCheck,
  PlaneTakeoff,
  Check,
  ArrowRight,
  Users,
  Building2,
  Landmark,
  Plane,
  Scale,
  Laptop,
  HeartPulse,
  Package,
  Ship,
  Handshake,
} from "lucide-react";
import Accordion from "@/components/ui/Accordion";

// Cities + industries merged in from the retired /corporate-travel-cyprus
// page (1 Nov 2026), same keys and icons.
const cities = [
  {
    titleKey: "cityPaphosTitle",
    descKey: "cityPaphosDesc",
    tagKey: "cityPaphosTag",
    icon: Building2,
  },
  {
    titleKey: "cityLimassolTitle",
    descKey: "cityLimassolDesc",
    tagKey: "cityLimassolTag",
    icon: Landmark,
  },
  {
    titleKey: "cityNicosiaTitle",
    descKey: "cityNicosiaDesc",
    tagKey: "cityNicosiaTag",
    icon: Building2,
  },
  {
    titleKey: "cityLarnacaTitle",
    descKey: "cityLarnacaDesc",
    tagKey: "cityLarnacaTag",
    icon: Plane,
  },
] as const;

const industries = [
  { titleKey: "industryLaw", icon: Scale },
  { titleKey: "industryFinance", icon: Landmark },
  { titleKey: "industryTech", icon: Laptop },
  { titleKey: "industryHealthcare", icon: HeartPulse },
  { titleKey: "industryRealEstate", icon: Building2 },
  { titleKey: "industryImportExport", icon: Package },
  { titleKey: "industryShipping", icon: Ship },
  { titleKey: "industryProfessional", icon: Handshake },
] as const;

export default function CorporateTravelContent() {
  const locale = useLocale();
  const t = useTranslations("corporatePage");

  const pillars = [
    {
      icon: Zap,
      title: t("speedTitle"),
      description: t("speedDesc"),
    },
    {
      icon: ShieldCheck,
      title: t("complianceTitle"),
      description: t("complianceDesc"),
    },
    {
      icon: Clock,
      title: t("reliabilityTitle"),
      description: t("reliabilityDesc"),
    },
  ];

  const steps = [
    {
      number: "01",
      title: t("step1Title"),
      description: t("step1Desc"),
    },
    {
      number: "02",
      title: t("step2Title"),
      description: t("step2Desc"),
    },
    {
      number: "03",
      title: t("step3Title"),
      description: t("step3Desc"),
    },
    {
      number: "04",
      title: t("step4Title"),
      description: t("step4Desc"),
    },
  ];

  const coverageLeft = [
    t("cover1"),
    t("cover2"),
    t("cover3"),
    t("cover4"),
    t("cover5"),
    t("cover6"),
  ];

  const coverageRight = [
    t("cover7"),
    t("cover8"),
    t("cover9"),
    t("cover10"),
    t("cover11"),
    t("cover12"),
  ];

  const faqs = [
    {
      question: t("faq1Q"),
      answer: t("faq1A"),
    },
    {
      question: t("faq2Q"),
      answer: t("faq2A"),
    },
    {
      question: t("faq3Q"),
      answer: t("faq3A"),
    },
    {
      question: t("faq4Q"),
      answer: t("faq4A"),
    },
    {
      question: t("faq5Q"),
      answer: t("faq5A"),
    },
    {
      question: t("faq6Q"),
      answer: t("faq6A"),
    },
    {
      question: t("faq7Q"),
      answer: t("faq7A"),
    },
    {
      question: t("faq8Q"),
      answer: t("faq8A"),
    },
    {
      question: t("faq9Q"),
      answer: t("faq9A"),
    },
    {
      question: t("faq10Q"),
      answer: t("faq10A"),
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative bg-brand-navy text-white min-h-[380px] flex items-center overflow-hidden">
        <Image
          src="/images/services/corporate-airport-terminal-travellers.jpg"
          alt={t("heroImageAlt")}
          fill
          priority
          className="object-cover object-[88%_center]"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative w-full py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-brand-gold font-semibold text-sm uppercase tracking-wider mb-4">
                {t("heroLabel")}
              </p>
              <h1 className="text-4xl max-[359px]:text-3xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                {t("heroTitle")}
              </h1>
              <p className="text-lg text-white/70 mb-8 max-w-2xl">
                {t("heroSubtitle")}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href={`/${locale}/contact`}
                  className="inline-flex items-center justify-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors"
                >
                  {t("requestQuote")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <a
                  href={`https://wa.me/35799478073?text=${locale === "ru" ? encodeURIComponent("Здравствуйте, я хотел бы обсудить корпоративные тревел-услуги.") : encodeURIComponent("Hi, I'd like to discuss corporate travel services.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-white/20 px-8 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <Phone className="mr-2 h-4 w-4" />
                  {t("callUsNow")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Phase 7 — contextual link into the Schengen 2026 hub from the
          highest-authority B2B page. Sits above the fold of the long
          page body so it counts as an in-body link, not a sidebar tile. */}
      <section className="py-6 bg-brand-light border-b border-brand-navy/10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm sm:text-base text-brand-navy/80 leading-relaxed">
            <span className="inline-block text-xs uppercase tracking-wider font-semibold text-brand-gold-ink bg-brand-gold/10 px-2.5 py-1 rounded-full mr-2 align-middle">
              {locale === "ru" ? "Шенген: статус" : "Schengen update"}
            </span>
            {locale === "ru" ? (
              <>
                Кипр рассчитывает войти в Шенген в 2027 году — при условии
                решения Совета ЕС; это может изменить паспортный контроль и
                корпоративные тревел-политики. Полный гид —{" "}
                <Link
                  href={`/${locale}/schengen-cyprus-2026`}
                  className="font-semibold text-brand-navy underline decoration-brand-gold underline-offset-2 hover:text-brand-gold"
                >
                  гид «Кипр в Шенгене?»
                </Link>
                .
              </>
            ) : (
              <>
                Cyprus expects to join Schengen in 2027, subject to an EU
                Council decision, which may affect passport checks and
                corporate travel policies. Full briefing in our{" "}
                <Link
                  href={`/${locale}/schengen-cyprus-2026`}
                  className="font-semibold text-brand-navy underline decoration-brand-gold underline-offset-2 hover:text-brand-gold"
                >
                  &ldquo;Is Cyprus in Schengen?&rdquo; guide
                </Link>
                .
              </>
            )}
          </p>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("whyTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("whySubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="text-center p-8 rounded-2xl border border-brand-navy/10 hover:shadow-luxury transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand-gold/10 text-brand-gold mb-6">
                  <pillar.icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-brand-navy mb-3">
                  {pillar.title}
                </h3>
                <p className="text-brand-navy/70 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("howTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("howSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step) => (
              <div key={step.number} className="relative">
                <span className="text-5xl font-bold text-brand-gold-ink font-display">
                  {step.number}
                </span>
                <h3 className="text-lg font-bold text-brand-navy mt-2 mb-2">
                  {step.title}
                </h3>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What We Cover */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("coverTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("coverSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-4 max-w-3xl mx-auto">
            <ul className="space-y-4">
              {coverageLeft.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
                  <span className="text-brand-navy/80">{item}</span>
                </li>
              ))}
            </ul>
            <ul className="space-y-4">
              {coverageRight.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-brand-gold flex-shrink-0 mt-0.5" />
                  <span className="text-brand-navy/80">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Cities We Serve Across Cyprus */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("citiesTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("citiesSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {cities.map((city) => (
              <div
                key={city.titleKey}
                className="p-6 rounded-2xl border border-brand-navy/10 bg-white hover:shadow-luxury transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-gold mb-4">
                  <city.icon className="h-6 w-6" />
                </div>
                <span className="inline-block text-xs font-semibold text-brand-gold-ink uppercase tracking-wider mb-2">
                  {t(city.tagKey)}
                </span>
                <h3 className="text-lg font-bold text-brand-navy mb-2">
                  {t(city.titleKey)}
                </h3>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {t(city.descKey)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries We Serve (white: sits between the light Cities and
          Seasonal sections to keep the background alternation) */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("industriesTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("industriesSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {industries.map((industry) => (
              <div
                key={industry.titleKey}
                className="flex flex-col items-center p-6 max-[359px]:px-2 rounded-2xl border border-brand-navy/10 bg-white hover:shadow-luxury hover:border-brand-gold/30 transition-all"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-gold mb-4">
                  <industry.icon className="h-6 w-6" />
                </div>
                <h3 className="text-sm max-[359px]:text-xs font-bold text-brand-navy text-center">
                  {t(industry.titleKey)}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seasonal staff flights for hospitality employers (Labour/VFR campaign) */}
      <section className="py-16 bg-brand-light" aria-labelledby="corp-seasonal">
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="inline-flex h-14 w-14 flex-none items-center justify-center rounded-xl bg-brand-gold/10 text-brand-gold-ink">
            <Users className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 id="corp-seasonal" className="text-2xl md:text-3xl font-bold text-brand-navy">
              {t("seasonalTitle")}
            </h2>
            <p className="mt-2 text-brand-navy/75 leading-relaxed">{t("seasonalText")}</p>
          </div>
          <Link
            href={`/${locale}/seasonal-staff-travel-cyprus`}
            className="inline-flex min-h-11 items-center rounded-full bg-brand-gold px-6 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-gold/90"
          >
            {t("seasonalCta")}
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("faqTitle")}
            </h2>
          </div>
          <div className="max-w-3xl mx-auto">
            <Accordion items={faqs} />
          </div>
        </div>
      </section>

      {/* Quote CTA — target of /<locale>/corporate-travel#contact links in blog posts */}
      <section id="contact" className="py-20 bg-brand-navy text-white scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-gold/10 text-brand-gold mb-6">
            <PlaneTakeoff className="h-8 w-8" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {t("ctaTitle")}
          </h2>
          <p className="text-white/70 max-w-2xl mx-auto mb-8">
            {t("ctaSubtitle")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors"
            >
              <FileText className="mr-2 h-4 w-4" />
              {t("ctaQuote")}
            </Link>
            <a
              href={`https://wa.me/35799478073?text=${locale === "ru" ? encodeURIComponent("Здравствуйте, я хотел бы открыть корпоративный тревел-аккаунт.") : encodeURIComponent("Hi, I'd like to set up a corporate travel account.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full border border-white/20 px-8 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <UserCheck className="mr-2 h-4 w-4" />
              {t("ctaAccount")}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
