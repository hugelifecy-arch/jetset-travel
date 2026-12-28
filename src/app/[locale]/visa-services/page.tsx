import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { pageLastModified } from "@/lib/page-dates";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";
import {
  FileCheck,
  Clock,
  Download,
  MessageCircle,
  ArrowRight,
  ShieldAlert,
  Phone,
  ClipboardList,
  Search,
  Send,
  BarChart3,
  Globe,
  ChevronDown,
} from "lucide-react";
import ServicesCrossLinks from "@/components/sections/ServicesCrossLinks";
import RelatedArticles from "@/components/sections/RelatedArticles";
import FeaturedBlogPost from "@/components/sections/FeaturedBlogPost";
import ServiceSchema from "@/components/seo/ServiceSchema";
import JsonLd from "@/components/seo/JsonLd";
import CTABanner from "@/components/sections/CTABanner";
import Accordion from "@/components/ui/Accordion";

// Document lists per country; tests/visa-document-lists.test.js guards the
// order, the points and their rules in both languages.
const COUNTRY_LISTS = [
  {
    key: "uk",
    points: ["passport", "residence", "work", "money", "plan", "sponsor", "translation", "children"],
    href: "https://www.gov.uk/standard-visitor",
  },
  {
    key: "us",
    points: ["passport", "ds160", "fee", "photo", "residence", "ties", "children"],
    href: "https://cy.usembassy.gov/tourism-and-business-visas/",
  },
] as const;

function DocumentList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <FileCheck className="h-4 w-4 text-brand-gold flex-shrink-0 mt-1" />
          <span className="text-brand-navy/80 text-sm">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return buildPageMetadata({
    locale,
    routePath: "/visa-services",
    title:
      locale === "ru"
        ? "Визовые Услуги Кипр | Шенген Пафос — JetSet Travel"
        : "Visa Services Cyprus | Schengen Visa Paphos — JetSet",
    description:
      locale === "ru"
        ? "Визовые услуги в Пафосе. Шенген, Великобритания, деловые визы — подготовка документов и координация с посольствами. JetSet Travel с 2006 года."
        : "Visa services in Paphos, Cyprus. Schengen, UK, US visa assistance, document preparation & embassy coordination. Expert help from JetSet Travel since 2006.",
    keywords:
      locale === "ru"
        ? ["визовые услуги Кипр", "шенгенская виза Пафос", "оформление визы Кипр", "деловая виза", "визовый центр Пафос", "виза на Кипр для россиян 2026", "как оформить визу на Кипр из России 2026"]
        : ["visa services Cyprus", "Schengen visa Paphos", "visa assistance Cyprus", "business visa Cyprus", "UK visa Cyprus", "visa support for business trips to Cyprus", "visa services Cyprus Paphos"],
  });
}

export default async function VisaServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "visaPage" });

  const visaCards = [
    {
      flag: "🇬🇧",
      country: t("uk"),
      processing: t("ukTime"),
    },
    {
      flag: "🇺🇸",
      country: t("us"),
      processing: t("usTime"),
    },
    {
      flag: "🇨🇦",
      country: t("canada"),
      processing: t("canadaTime"),
    },
    {
      flag: "🇦🇪",
      country: t("uae"),
      processing: t("uaeTime"),
    },
    {
      flag: "🇦🇺",
      country: t("australia"),
      processing: t("australiaTime"),
    },
    {
      flag: "🇨🇳",
      country: t("china"),
      processing: t("chinaTime"),
    },
    {
      flag: "🇯🇵",
      country: t("japan"),
      processing: t("japanTime"),
    },
    {
      flag: "🇪🇺",
      country: t("schengen"),
      processing: t("schengenTime"),
    },
  ];

  const visaTypes = [
    {
      icon: Globe,
      title: t("ukVisaTitle"),
      description: t("ukVisaDesc"),
    },
    {
      icon: Globe,
      title: t("usVisaTitle"),
      description: t("usVisaDesc"),
    },
    {
      icon: Globe,
      title: t("uaeVisaTitle"),
      description: t("uaeVisaDesc"),
    },
    {
      icon: Globe,
      title: t("schengenVisaTitle"),
      description: t("schengenVisaDesc"),
    },
  ];

  const steps = [
    {
      number: "01",
      icon: Phone,
      title: t("step1Title"),
      description: t("step1Desc"),
    },
    {
      number: "02",
      icon: ClipboardList,
      title: t("step2Title"),
      description: t("step2Desc"),
    },
    {
      number: "03",
      icon: Search,
      title: t("step3Title"),
      description: t("step3Desc"),
    },
    {
      number: "04",
      icon: Send,
      title: t("step4Title"),
      description: t("step4Desc"),
    },
    {
      number: "05",
      icon: BarChart3,
      title: t("step5Title"),
      description: t("step5Desc"),
    },
  ];

  const documents = [
    t("doc1"),
    t("doc2"),
    t("doc3"),
    t("doc4"),
    t("doc5"),
    t("doc6"),
    t("doc7"),
    t("doc8"),
    t("doc9"),
    t("doc10"),
  ];

  // faq1 is the Schengen question; it is listed last, like the Schengen
  // entries in visaTypes and visaCards above.
  const faqs = [
    { q: t("faq6Q"), a: t("faq6A") },
    { q: t("faq7Q"), a: t("faq7A") },
    { q: t("faq2Q"), a: t("faq2A") },
    { q: t("faq3Q"), a: t("faq3A") },
    { q: t("faq4Q"), a: t("faq4A") },
    { q: t("faq5Q"), a: t("faq5A") },
    { q: t("faq1Q"), a: t("faq1A") },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <>
      {/* Hero */}
      <section className="relative bg-brand-navy text-white min-h-[320px] sm:min-h-[380px] flex items-center overflow-hidden">
        <Image
          src="/images/services/visa-passport-documents.jpg"
          alt={t("heroImageAlt")}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative w-full py-16 sm:py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-brand-gold font-semibold text-sm uppercase tracking-wider mb-4">
                {t("heroLabel")}
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4 sm:mb-6">
                {t("heroTitle")}
              </h1>
              <p className="text-base sm:text-lg text-white/70 mb-6 sm:mb-8 max-w-2xl">
                {t("heroSubtitle")}
              </p>
              <div className="flex flex-wrap gap-4">
                <a
                  href="#visa-cta"
                  className="inline-flex items-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors"
                >
                  {t("getAssistance")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
                <a
                  href="#visa-types"
                  className="inline-flex items-center rounded-full border border-white/30 px-8 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <ChevronDown className="mr-2 h-4 w-4" />
                  {t("visaTypesTitle")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <p className="text-brand-navy/80 text-lg leading-relaxed mb-6">
              {t("introP1")}
            </p>
            <p className="text-brand-navy/80 text-lg leading-relaxed">
              {t("introP2")}
            </p>
          </div>
        </div>
      </section>

      {/* Visa Types We Assist With */}
      <section id="visa-types" className="py-20 bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("visaTypesTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("visaTypesSubtitle")}
            </p>
          </div>
          <div className="space-y-6">
            {visaTypes.map((visa) => (
              <div
                key={visa.title}
                className="bg-white p-6 md:p-8 rounded-2xl border border-brand-navy/10 hover:shadow-luxury transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-gold flex-shrink-0">
                    <visa.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-brand-navy mb-3">
                      {visa.title}
                    </h3>
                    <p className="text-brand-navy/70 leading-relaxed">
                      {visa.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Phase 7 — in-body contextual link from a high-authority page
              (visa-services has 41 internal inbound links) into the
              Schengen 2026 cluster. Sits under the Schengen card, the last
              in the list; tests/seo-link-graph.test.js requires the link. */}
          <div className="mt-6 p-5 rounded-xl border border-brand-gold/30 bg-brand-gold/5">
            <p className="text-brand-navy text-base leading-relaxed">
              <strong className="font-semibold">
                {locale === "ru" ? "Кипр и Шенген: " : "Cyprus and Schengen: "}
              </strong>
              {locale === "ru" ? (
                <>
                  Кипр пока не входит в Шенген; вступление ожидается в 2027
                  году. Что это значит для виз и сроков подачи — в нашем{" "}
                  <Link
                    href={`/${locale}/schengen-cyprus-2026`}
                    className="font-semibold text-brand-navy underline decoration-brand-gold underline-offset-2 hover:text-brand-gold"
                  >
                    гиде «Кипр в Шенгене?»
                  </Link>
                  .
                </>
              ) : (
                <>
                  Cyprus is not in Schengen yet; it now expects to join in
                  2027. What that means for visas and timelines is in our{" "}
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
        </div>
      </section>

      {/* Destination Visa Cards */}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {visaCards.map((visa) => (
              <div
                key={visa.country}
                className="p-6 rounded-2xl border border-brand-navy/10 hover:shadow-luxury transition-shadow"
              >
                {/* Difficulty badges removed: requirements depend on the
                    traveller's nationality, so a single Easy/Hard label was
                    misleading (e.g. EU citizens need only an ETA for the UK). */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{visa.flag}</span>
                  <h3 className="text-lg font-bold text-brand-navy">
                    {visa.country}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-sm text-brand-navy/70">
                  <Clock className="h-4 w-4 text-brand-gold" />
                  <span>
                    {t("processing")}: {visa.processing}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5-Step Process */}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8">
            {steps.map((step) => (
              <div key={step.number} className="relative">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-gold mb-4">
                  <step.icon className="h-6 w-6" />
                </div>
                <span className="block text-xs font-bold text-brand-gold-ink uppercase tracking-wider mb-1">
                  {t("step")} {step.number}
                </span>
                <h3 className="text-lg font-bold text-brand-navy mb-2">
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

      {/* Document Checklist */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="bg-brand-light rounded-2xl p-8 md:p-12 border border-brand-navy/10">
            <div className="flex items-start gap-4 mb-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-gold flex-shrink-0">
                <Download className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-2">
                  {t("checklistTitle")}
                </h2>
                <p className="text-brand-navy/70">
                  {t("checklistSubtitle")}
                </p>
              </div>
            </div>
            {COUNTRY_LISTS.map(({ key, points, href }) => (
              <div key={key} className="mb-8 border-t border-brand-navy/10 pt-6">
                <h3 className="text-lg font-bold text-brand-navy mb-1">
                  {t(`checklists.${key}.title`)}
                </h3>
                <p className="text-brand-navy/70 text-sm mb-4">
                  {t(`checklists.${key}.intro`)}
                </p>
                <DocumentList
                  items={points.map((point) => t(`checklists.${key}.points.${point}`))}
                />
                <p className="mt-4 text-brand-navy/80 text-sm leading-relaxed">
                  {t(`checklists.${key}.note`)}
                </p>
                <p className="mt-2 text-brand-navy/70 text-sm">
                  {t("checklistSource")}{" "}
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-navy underline hover:text-brand-gold-ink"
                  >
                    {t(`checklists.${key}.source`)}
                  </a>
                </p>
              </div>
            ))}
            <div className="mb-8 border-t border-brand-navy/10 pt-6">
              <h3 className="text-lg font-bold text-brand-navy mb-4">
                {t("checklistOtherTitle")}
              </h3>
              <DocumentList items={documents} />
            </div>
            <div className="space-y-3 border-t border-brand-navy/10 pt-6 text-brand-navy/80 text-sm leading-relaxed">
              <p>{t("checklistNote")}</p>
              <p>{t("checklistPrivacy")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("faqTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("faqSubtitle")}
            </p>
          </div>
          <Accordion
            items={faqs.map((faq) => ({
              question: faq.q,
              answer: faq.a,
            }))}
          />
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-12 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3 p-6 rounded-xl bg-brand-light border border-brand-navy/10">
            <ShieldAlert className="h-5 w-5 text-brand-navy/70 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-brand-navy/70 leading-relaxed">
                <strong className="text-brand-navy">
                  {t("disclaimerLabel")}
                </strong>{" "}
                {t("disclaimer")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA with Lead Form */}
      <div id="visa-cta">
        <CTABanner />
      </div>

      {/* Related Services */}
      <FeaturedBlogPost
        locale={locale}
        enSlug="digital-nomads-cyprus-guide"
        ruSlug="digital-nomady-kipr-gid"
      />
      <RelatedArticles locale={locale} tags={["visa", "виза", "uk", "великобритания", "eta", "digital-nomad", "цифровые кочевники", "schengen"]} />
      <ServicesCrossLinks locale={locale} include={["corporate", "luxury"]} />

      {/* WhatsApp CTA */}
      <section className="py-20 bg-brand-navy text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {t("ctaTitle")}
          </h2>
          <p className="text-white/70 max-w-2xl mx-auto mb-8">
            {t("ctaSubtitle")}
          </p>
          <a
            href={`https://wa.me/35799478073?text=${locale === "ru" ? encodeURIComponent("Здравствуйте, мне нужна помощь с оформлением визы.") : encodeURIComponent("Hi, I need help with a visa application.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-full bg-[#25D366] px-8 py-3.5 text-sm font-semibold text-brand-dark hover:bg-[#20bd5a] transition-colors"
          >
            <MessageCircle className="mr-2 h-5 w-5" />
            {t("ctaWhatsApp")}
          </a>
        </div>
      </section>

      {/* JSON-LD: Service Schema */}
      <ServiceSchema
        locale={locale}
        name={locale === "ru" ? "Визовые услуги" : "Visa Services"}
        description={
          locale === "ru"
            ? "Профессиональные визовые услуги в Пафосе, Кипр. Подготовка документов, координация с посольствами, сопровождение для деловых и туристических виз по всему миру."
            : "Expert visa assistance from Paphos, Cyprus. Document preparation, application guidance, embassy coordination, and status tracking for business and tourist visas worldwide."
        }
        url={`https://www.jetset-travel.com/${locale}/visa-services`}
        serviceType="Visa Services"
        dateModified={pageLastModified("/visa-services", locale)}
      />

      {/* JSON-LD: FAQPage Schema */}
      <JsonLd data={faqSchema} />
    </>
  );
}
