import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildPageMetadata, reviewAggregateFor } from "@/lib/seo";
import { pageLastModified } from "@/lib/page-dates";
import Image from "next/image";
import Link from "next/link";
import {
  Palmtree,
  Mountain,
  Building2,
  Heart,
  Star,
  ArrowRight,
  CheckCircle2,
  Gem,
  Plane,
  Hotel,
} from "lucide-react";
import ServicesCrossLinks from "@/components/sections/ServicesCrossLinks";
import LandingPageLinks from "@/components/sections/LandingPageLinks";
import RelatedArticles from "@/components/sections/RelatedArticles";
import ServiceSchema from "@/components/seo/ServiceSchema";
import FAQSection from "@/components/sections/FAQSection";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return buildPageMetadata({
    locale,
    routePath: "/luxury-travel",
    title:
      locale === "ru"
        ? "Люкс Турагентство Пафос | Премиум — JetSet Кипр"
        : "Luxury Travel Paphos | Premium Holidays — JetSet",
    description:
      locale === "ru"
        ? "Планирование люкс-путешествий из Пафоса, Кипр. Эксклюзивные отели, частные трансферы, индивидуальные маршруты. Бесплатная консультация."
        : "Luxury travel planning from Paphos, Cyprus. Curated premium holidays, private transfers, suite-level hotels, and bespoke multi-city journeys. Get a free consultation.",
    keywords:
      locale === "ru"
        ? ["люкс отдых Кипр", "премиальный отдых Пафос", "элитные туры Кипр", "VIP путешествия", "медовый месяц Кипр", "люкс отдых Кипр Пафос"]
        : ["luxury travel Cyprus", "premium holidays Paphos", "bespoke travel planning", "luxury holidays Cyprus", "honeymoon Cyprus", "luxury holidays from Paphos", "luxury travel Paphos"],
  });
}

export default async function LuxuryTravelPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "luxuryPage" });
  const tReviews = await getTranslations({ locale, namespace: "reviews" });

  const categories = [
    {
      icon: Palmtree,
      title: t("islandsTitle"),
      description: t("islandsDesc"),
    },
    {
      icon: Mountain,
      title: t("skiTitle"),
      description: t("skiDesc"),
    },
    {
      icon: Building2,
      title: t("cityTitle"),
      description: t("cityDesc"),
    },
    {
      icon: Heart,
      title: t("honeymoonTitle"),
      description: t("honeymoonDesc"),
    },
  ];

  const editorials = [
    {
      title: t("listenTitle"),
      description: t("listenDesc"),
      align: "left" as const,
      image: "/images/luxury/travel-consultation.jpg",
      imageAlt: t("listenImageAlt"),
    },
    {
      title: t("accessTitle"),
      description: t("accessDesc"),
      align: "right" as const,
      image: "/images/luxury/lounge-service-guest.jpg",
      imageAlt: t("accessImageAlt"),
    },
  ];

  const arrange = [
    "arrange1",
    "arrange2",
    "arrange3",
    "arrange4",
    "arrange5",
    "arrange6",
  ] as const;

  const destinations = [
    {
      name: t("maldivesName"),
      tagline: t("maldivesTagline"),
      description: t("maldivesDesc"),
      image: "/images/luxury/maldives.jpg",
      imageAlt: t("maldivesImageAlt"),
      slug: "maldives",
    },
    {
      name: t("santoriniName"),
      tagline: t("santoriniTagline"),
      description: t("santoriniDesc"),
      image: "/images/luxury/santorini.jpg",
      imageAlt: t("santoriniImageAlt"),
      slug: "santorini",
    },
    {
      name: t("dubaiName"),
      tagline: t("dubaiTagline"),
      description: t("dubaiDesc"),
      image: "/images/luxury/dubai.jpg",
      imageAlt: t("dubaiImageAlt"),
      slug: "dubai",
    },
    {
      name: t("swissAlpsName"),
      tagline: t("swissAlpsTagline"),
      description: t("swissAlpsDesc"),
      image: "/images/luxury/zermatt-matterhorn-village.jpg",
      imageAlt: t("swissAlpsImageAlt"),
      slug: "swiss-alps",
    },
    {
      name: t("seychellesName"),
      tagline: t("seychellesTagline"),
      description: t("seychellesDesc"),
      image: "/images/luxury/seychelles-la-digue-boulders.jpg",
      imageAlt: t("seychellesImageAlt"),
      slug: "seychelles",
    },
    {
      name: t("tuscanyName"),
      tagline: t("tuscanyTagline"),
      description: t("tuscanyDesc"),
      image: "/images/luxury/tuscany-misty-farmhouse.jpg",
      imageAlt: t("tuscanyImageAlt"),
      slug: "tuscany",
    },
  ];

  return (
    <>
      {/* Full-width Hero */}
      <section className="relative bg-brand-navy text-white min-h-[320px] sm:min-h-[400px] flex items-center overflow-hidden">
        <Image
          src="/images/services/luxury-cliffside-pool-dusk.jpg"
          alt={t("heroImageAlt")}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative w-full py-28 lg:py-36">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-brand-gold font-semibold text-sm uppercase tracking-wider mb-6">
              {t("heroLabel")}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold leading-tight mb-4 sm:mb-6">
              {t("heroTitle")}
            </h1>
            <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10">
              {t("heroSubtitle")}
            </p>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center rounded-full bg-brand-gold px-10 py-4 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors"
            >
              {t("planJourney")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* VIP services: a short, factual summary that people (and AI
          assistants) can quote. Only services the owner confirmed. */}
      <section className="py-16 bg-brand-light" aria-labelledby="vip-services">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 id="vip-services" className="text-3xl md:text-4xl font-bold text-brand-navy mb-4 text-center">
            {t("vipTitle")}
          </h2>
          <p className="text-brand-navy/80 leading-relaxed mb-6" data-speakable>
            {t("vipIntro")}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2 list-none p-0">
            {(["vipAirport", "vipJet", "vipYacht", "vipVillas", "vipResorts", "vipCruises"] as const).map((key) => (
              <li key={key} className="flex items-start gap-3 rounded-xl bg-white p-4 text-brand-navy/80 shadow-card">
                <ArrowRight className="mt-1 h-4 w-4 flex-none text-brand-gold-ink" aria-hidden="true" />
                <span>{t(key)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-brand-navy/80 leading-relaxed">{t("vipLanguages")}</p>
        </div>
      </section>

      {/* Experience Category Cards */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("categoriesTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("categoriesSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {categories.map((cat) => (
              <div
                key={cat.title}
                className="group p-6 sm:p-8 rounded-2xl border border-brand-navy/10 hover:shadow-luxury hover:border-brand-gold/30 transition-all"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand-gold/10 text-brand-gold mb-6 group-hover:bg-brand-gold group-hover:text-white transition-colors">
                  <cat.icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-brand-navy mb-3">
                  {cat.title}
                </h3>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Alternating Sections */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 md:space-y-20">
          {editorials.map((item, index) => (
            <div
              key={item.title}
              className={`flex flex-col md:flex-row items-center gap-8 md:gap-12 ${
                index % 2 !== 0 ? "md:flex-row-reverse" : ""
              }`}
            >
              <div className="flex-1">
                <div className="rounded-2xl overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    width={1200}
                    height={800}
                    loading="lazy"
                    className="aspect-[3/2] w-full object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-6">
                  {item.title}
                </h2>
                <p className="text-brand-navy/70 leading-relaxed text-lg">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* What We Can Arrange and Honeymoon & Celebration Travel: merged in
          from the former Cyprus luxury landing page (same markup). They sit
          between the light editorial and white destination sections so the
          backgrounds keep alternating. */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("arrangeTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("arrangeSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {arrange.map((key) => (
              <div
                key={key}
                className="flex items-start gap-4 p-6 rounded-2xl border border-brand-navy/10"
              >
                <CheckCircle2 className="h-6 w-6 text-brand-gold flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-semibold text-brand-navy mb-1">
                    {t(`${key}Title`)}
                  </h3>
                  <p className="text-brand-navy/70 text-sm leading-relaxed">
                    {t(`${key}Desc`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Honeymoon & Celebration Travel */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand-gold/10 text-brand-gold mb-6">
                <Heart className="h-7 w-7" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
                {t("celebrationTitle")}
              </h2>
              <p className="text-brand-navy/70 leading-relaxed mb-6">
                {t("celebrationP1")}
              </p>
              <p className="text-brand-navy/70 leading-relaxed mb-8">
                {t("celebrationP2")}
              </p>
              <Link
                href={`/${locale}/quote?type=luxury`}
                className="inline-flex items-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors"
              >
                {t("celebrationCta")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
            <div className="space-y-6">
              <div className="p-6 rounded-2xl border border-brand-navy/10 bg-white">
                <div className="flex items-center gap-3 mb-3">
                  <Gem className="h-5 w-5 text-brand-gold" />
                  <h3 className="text-lg font-bold text-brand-navy">
                    {t("celebrationFeature1Title")}
                  </h3>
                </div>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {t("celebrationFeature1Desc")}
                </p>
              </div>
              <div className="p-6 rounded-2xl border border-brand-navy/10 bg-white">
                <div className="flex items-center gap-3 mb-3">
                  <Plane className="h-5 w-5 text-brand-gold" />
                  <h3 className="text-lg font-bold text-brand-navy">
                    {t("celebrationFeature2Title")}
                  </h3>
                </div>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {t("celebrationFeature2Desc")}
                </p>
              </div>
              <div className="p-6 rounded-2xl border border-brand-navy/10 bg-white">
                <div className="flex items-center gap-3 mb-3">
                  <Hotel className="h-5 w-5 text-brand-gold" />
                  <h3 className="text-lg font-bold text-brand-navy">
                    {t("celebrationFeature3Title")}
                  </h3>
                </div>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {t("celebrationFeature3Desc")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Destination Cards */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("destTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("destSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {destinations.map((dest) => (
              <Link
                key={dest.name}
                href={`/${locale}/contact`}
                className="group rounded-2xl overflow-hidden border border-brand-navy/10 hover:shadow-luxury transition-shadow block"
              >
                <div className="relative overflow-hidden">
                  <Image
                    src={dest.image}
                    alt={dest.imageAlt}
                    width={1200}
                    height={750}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute bottom-3 right-3 bg-brand-navy/80 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                    {t("priceOnRequest")}
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-brand-gold-ink text-xs font-semibold uppercase tracking-wider mb-1">
                    {dest.tagline}
                  </p>
                  <h3 className="text-xl font-bold text-brand-navy mb-2">
                    {dest.name}
                  </h3>
                  <p className="text-brand-navy/70 text-sm leading-relaxed">
                    {dest.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Google rating — the verifiable aggregate only (REVIEW_AGGREGATE in
          lib/seo.ts); the earlier pull-quote could not be traced to a
          published review. */}
      <section className="py-16 bg-brand-navy text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-1" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, s) => (
              <Star key={s} className="h-5 w-5 fill-brand-gold text-brand-gold" />
            ))}
          </div>
          <p className="mt-4 font-display text-2xl md:text-3xl">
            {tReviews("aggregateLine", reviewAggregateFor(locale))}
          </p>
          <a
            href="https://www.google.com/search?q=JetSet+Travel+Agency+-+Paphos#lrd=0x14e706ec2d62587f:0x4161901d9b64e1b4,1"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block text-sm text-white/70 underline underline-offset-2 hover:text-white transition-colors"
          >
            {tReviews("viewAllReviews")}
          </a>
          <p className="mx-auto mt-6 max-w-2xl text-sm text-white/70">
            {tReviews("notice")}
          </p>
        </div>
      </section>

      {/* FAQ */}
      <FAQSection
        title={t("faqTitle")}
        items={[
          { question: t("faq1Q"), answer: t("faq1A") },
          { question: t("faq2Q"), answer: t("faq2A") },
          { question: t("faq3Q"), answer: t("faq3A") },
          { question: t("faq4Q"), answer: t("faq4A") },
          { question: t("faq5Q"), answer: t("faq5A") },
          { question: t("faq6Q"), answer: t("faq6A") },
          { question: t("faq7Q"), answer: t("faq7A") },
          { question: t("faq8Q"), answer: t("faq8A") },
          { question: t("faq9Q"), answer: t("faq9A") },
        ]}
      />

      {/* Cross-links */}
      <LandingPageLinks
        locale={locale}
        slugs={["luxury-honeymoons-cyprus", "maldives-holidays-from-cyprus", "seychelles-holidays-from-cyprus", "switzerland-luxury-ski-holidays"]}
        title={locale === "ru" ? "Что мы планируем чаще всего" : "Luxury trips we plan most often"}
        background="light"
      />
      <RelatedArticles locale={locale} tags={["luxury", "cyprus", "cruise"]} />
      <ServicesCrossLinks locale={locale} include={["hotels", "cruises", "corporate"]} />

      {/* Enquiry CTA */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
            {t("ctaTitle")}
          </h2>
          <p className="text-brand-navy/70 max-w-2xl mx-auto mb-8">
            {t("ctaSubtitle")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors"
            >
              {t("ctaEnquiry")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <a
              href={`https://wa.me/35799478073?text=${locale === "ru" ? encodeURIComponent("Здравствуйте, меня интересует премиальный отдых.") : encodeURIComponent("Hi, I'm interested in a luxury travel experience.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full border border-brand-navy/20 px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-navy/5 transition-colors"
            >
              {t("ctaWhatsApp")}
            </a>
          </div>
        </div>
      </section>

      <ServiceSchema
        locale={locale}
        name="Luxury Travel Planning"
        description="Curated luxury travel experiences from Cyprus. Suite-level hotels, private transfers, bespoke multi-city journeys, island getaways, and honeymoon planning."
        url={`https://www.jetset-travel.com/${locale}/luxury-travel`}
        serviceType="Luxury Travel Planning"
        dateModified={pageLastModified("/luxury-travel", locale)}
      />
    </>
  );
}
