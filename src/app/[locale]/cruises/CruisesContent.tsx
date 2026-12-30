"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  Globe,
  Package,
  MessageSquare,
  BadgeCheck,
  Tag,
  ArrowRight,
  ArrowLeft,
  Calendar,
  MapPin,
  Ship,
  Users,
  Heart,
  Compass,
  Waves,
  Briefcase,
  Anchor,
  Phone,
} from "lucide-react";
import Accordion from "@/components/ui/Accordion";
import CruiseEnquiryForm from "./CruiseEnquiryForm";

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const tier1Lines = [
  { name: "Royal Caribbean", logo: "/images/cruise-logos/royal-caribbean.png" },
  { name: "MSC Cruises", logo: "/images/cruise-logos/msc-cruises.png" },
  { name: "Norwegian Cruise Line", logo: "/images/cruise-logos/norwegian.png" },
  { name: "Carnival Cruise Line", logo: "/images/cruise-logos/carnival.png" },
  { name: "Princess Cruises", logo: "/images/cruise-logos/princess.png" },
  { name: "Celebrity Cruises", logo: "/images/cruise-logos/celebrity.png" },
];

const tier2Lines = [
  { name: "Costa Cruises", logo: "/images/cruise-logos/costa.png" },
  { name: "Holland America Line", logo: "/images/cruise-logos/holland-america.png" },
  { name: "Disney Cruise Line", logo: "/images/cruise-logos/disney.png" },
  { name: "Explora Journeys", logo: "/images/cruise-logos/explora-journeys.png" },
];

const tier3Lines = [
  { name: "Cunard", logo: "/images/cruise-logos/cunard.png" },
  { name: "Oceania", logo: "/images/cruise-logos/oceania.png" },
  { name: "Azamara", logo: "/images/cruise-logos/azamara.png" },
  { name: "Windstar", logo: "/images/cruise-logos/windstar.png" },
  { name: "Silversea", logo: "/images/cruise-logos/silversea.png" },
  { name: "Seabourn", logo: "/images/cruise-logos/seabourn.png" },
  { name: "Celestyal", logo: "/images/cruise-logos/celestyal.png" },
  { name: "Virgin Voyages", logo: "/images/cruise-logos/virgin-voyages.png" },
  { name: "P&O Cruises", logo: "/images/cruise-logos/po-cruises.png" },
  { name: "Ponant", logo: "/images/cruise-logos/ponant.png" },
];

/** Choices in the enquiry form. */
const ENQUIRY_LINES = [...tier1Lines, ...tier2Lines].map((line) => line.name);

const destinations = [
  "caribbean", "med", "alaska", "northern", "asia",
  "australia", "southAmerica", "middleEast", "worldCruises",
] as const;

const destinationImages: Record<(typeof destinations)[number], string> = {
  caribbean: "/images/destinations/nassau-cruise-port.jpg",
  med: "/images/destinations/portofino-harbour.jpg",
  alaska: "/images/destinations/alaska-tracy-arm-fjord.jpg",
  northern: "/images/destinations/geiranger-fjord-cruise-ship.jpg",
  asia: "/images/destinations/hong-kong-island-harbour.jpg",
  australia: "/images/destinations/sydney-harbour-opera-house.jpg",
  southAmerica: "/images/destinations/rio-sugarloaf-botafogo-bay.jpg",
  middleEast: "/images/destinations/muscat-mutrah-bay.jpg",
  worldCruises: "/images/destinations/ocean-voyage-cruise-ship.jpg",
};

// Checked 23 Oct 2026 against the lines' own announcements and trade press
// (Cruise Industry News, Seatrade, Cruise Hive). Celebrity Xcel and Windstar
// Star Seeker were removed: both debuted in late 2025, not 2026.
const newShips = [
  { line: "Royal Caribbean", ship: "Legend of the Seas", pax: "7,600", cls: "Icon Class", when: "July 2026", detail: "Joint-largest cruise ship in the world, with her Icon Class sisters. 28 restaurants, Category 6 waterpark, Crown's Edge.", sails: "Barcelona, Rome, Fort Lauderdale" },
  { line: "Norwegian", ship: "Norwegian Luna", pax: "3,571", cls: "Prima Plus Class", when: "March 2026", detail: "The Haven suite complex, Aqua Slidecoaster and The Drop 10-storey slide.", sails: "Bahamas & Caribbean from Miami" },
  { line: "MSC", ship: "MSC World Asia", pax: "6,764", cls: "World Class", when: "December 2026", detail: "Fourth World Class ship, with Asian-inspired design. Mediterranean from Barcelona until November 2027, then the Caribbean.", sails: "Mediterranean, then Caribbean" },
  { line: "Viking", ship: "Viking Libra", pax: "998", cls: "Hydrogen-powered", when: "Late 2026", detail: "Viking describes it as the first hydrogen-powered cruise ship able to operate with zero emissions.", sails: "Mediterranean, Northern Europe" },
  { line: "Disney", ship: "Disney Adventure", pax: "6,700", cls: "Homeporting Singapore", when: "March 2026", detail: "Largest Disney ship. 7 themed areas.", sails: "Year-round Asia" },
  { line: "Regent", ship: "Seven Seas Prestige", pax: "822", cls: "First Prestige Class", when: "December 2026", detail: "Regent's largest ship: about 40% bigger than its predecessors with only about 10% more guests. All-inclusive ultra-luxury.", sails: "Caribbean, Panama Canal, Europe" },
  { line: "Explora Journeys", ship: "Explora III", pax: "~925", cls: "First LNG-powered Explora ship", when: "August 2026", detail: "Northern Europe, Iceland, Greenland and North America in its first season.", sails: "Northern Europe, Iceland, Greenland, North America" },
  { line: "Four Seasons", ship: "Four Seasons I", pax: "190", cls: "Ultra-luxury yacht", when: "March 2026", detail: "95 suites and about one crew member per guest.", sails: "Mediterranean & Greek Islands (summer), Caribbean (winter)" },
];

const cruiseTypes = [
  { key: "family", icon: Users },
  { key: "luxuryCruise", icon: Ship },
  { key: "romance", icon: Heart },
  { key: "adventure", icon: Compass },
  { key: "river", icon: Waves },
  { key: "groupCruise", icon: Briefcase },
  { key: "worldCruiseType", icon: Anchor },
] as const;

/* ------------------------------------------------------------------ */
/*  Animated Counter                                                   */
/* ------------------------------------------------------------------ */

function AnimatedCounter({ target, suffix = "" }: { target: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  const numericTarget = parseInt(target.replace(/[^0-9]/g, ""), 10) || 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 2000;
          const stepTime = 20;
          const steps = duration / stepTime;
          const increment = numericTarget / steps;
          let current = 0;
          const timer = setInterval(() => {
            current += increment;
            if (current >= numericTarget) {
              setCount(numericTarget);
              clearInterval(timer);
            } else {
              setCount(Math.floor(current));
            }
          }, stepTime);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [numericTarget]);

  return (
    <span ref={ref}>
      <span className="print:hidden">
        {count}
        {suffix}
      </span>
      <span aria-hidden="true" className="hidden print:inline">{target}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function CruisesContent({ locale }: { locale: string }) {
  const t = useTranslations("cruisesPage");
  const shipContainerRef = useRef<HTMLDivElement>(null);

  const scrollShips = useCallback((dir: "left" | "right") => {
    const container = shipContainerRef.current;
    if (!container) return;
    const cardWidth = 320;
    const maxScroll = container.scrollWidth - container.clientWidth;
    const newScroll = dir === "left"
      ? Math.max(0, container.scrollLeft - cardWidth)
      : Math.min(maxScroll, container.scrollLeft + cardWidth);
    container.scrollTo({ left: newScroll, behavior: "smooth" });
  }, []);

  const whyCards = [
    { key: "whyGlobal", icon: Globe },
    { key: "whyPackages", icon: Package },
    { key: "whyExpert", icon: MessageSquare },
    { key: "whyIata", icon: BadgeCheck },
    { key: "whyPrice", icon: Tag },
  ];

  return (
    <>
      {/* ============================================================ */}
      {/* SECTION 1: Hero                                               */}
      {/* ============================================================ */}
      <section className="relative bg-brand-navy text-white min-h-[380px] flex items-center overflow-hidden">
        <Image
          src="/images/services/cruise-ship-open-sea.jpg"
          alt={t("heroImageAlt")}
          fill
          priority
          className="object-cover object-[72%_center]"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative w-full py-24 lg:py-36">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-brand-gold font-semibold text-sm uppercase tracking-wider mb-6">
              {t("heroLabel")}
            </p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6">
              {t("heroTitle")}
            </h1>
            <p className="text-lg md:text-xl text-white/60 max-w-3xl mx-auto mb-10">
              {t("heroSubtitle")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <a
                href="#cruise-enquiry"
                className="inline-flex items-center rounded-full bg-brand-gold px-8 py-4 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors shadow-lg hover:shadow-xl"
              >
                {t("heroCta")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
              <a
                href="tel:+35799478073"
                className="inline-flex items-center rounded-full border border-white/20 px-8 py-4 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <Phone className="mr-2 h-4 w-4" />
                {t("heroCall")}
              </a>
            </div>
            {/* Stats ticker */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/70">
              <span>{t("statPassengers")}</span>
              <span className="hidden sm:inline" aria-hidden="true">|</span>
              <span>{t("statLines")}</span>
              <span className="hidden sm:inline" aria-hidden="true">|</span>
              <span>{t("statDestinations")}</span>
              <span className="hidden sm:inline" aria-hidden="true">|</span>
              <span>{t("statDepartures")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 2: Why Book with JetSet                               */}
      {/* ============================================================ */}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {whyCards.map((card) => (
              <div
                key={card.key}
                className="group p-6 rounded-2xl border border-brand-navy/10 hover:shadow-luxury hover:border-brand-gold/30 transition-all text-center"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand-gold/10 text-brand-gold mb-5 group-hover:bg-brand-gold group-hover:text-white transition-colors mx-auto">
                  <card.icon className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-bold text-brand-navy mb-2">
                  {t(`${card.key}Title`)}
                </h3>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {t(`${card.key}Desc`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 3: Cruise Lines                                       */}
      {/* ============================================================ */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("cruiseLinesTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("cruiseLinesSubtitle")}
            </p>
          </div>

          {/* Tier 1 — Large logos */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 mb-10">
            {tier1Lines.map((line) => (
              <a
                key={line.name}
                href="#cruise-enquiry"
                className="group flex items-center justify-center p-4 rounded-xl bg-white border border-brand-navy/10 hover:border-brand-gold/40 hover:shadow-luxury transition-all"
                title={`${t("enquireAbout")} ${line.name}`}
              >
                <div className="relative h-14 w-full">
                  <Image
                    src={line.logo}
                    alt={line.name}
                    fill
                    sizes="(max-width: 640px) 40vw, (max-width: 1024px) 28vw, 140px"
                    className="object-contain group-hover:scale-105 transition-all duration-300"
                    loading="lazy"
                  />
                </div>
              </a>
            ))}
          </div>

          {/* Tier 2 — Medium logos */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
            {tier2Lines.map((line) => (
              <a
                key={line.name}
                href="#cruise-enquiry"
                className="group flex items-center justify-center p-4 rounded-xl bg-white border border-brand-navy/10 hover:border-brand-gold/40 hover:shadow-card transition-all"
                title={`${t("enquireAbout")} ${line.name}`}
              >
                <div className="relative h-14 w-full">
                  <Image
                    src={line.logo}
                    alt={line.name}
                    fill
                    sizes="(max-width: 640px) 40vw, 200px"
                    className="object-contain group-hover:scale-105 transition-all duration-300"
                    loading="lazy"
                  />
                </div>
              </a>
            ))}
          </div>

          {/* Tier 3 — "We also book" grid */}
          <div>
            <p className="text-sm font-semibold text-brand-navy/70 uppercase tracking-wider mb-4 text-center">
              {t("alsoBook")}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {tier3Lines.map((line) => (
                <a
                  key={line.name}
                  href="#cruise-enquiry"
                  className="group flex items-center justify-center p-4 rounded-xl bg-white border border-brand-navy/5 hover:border-brand-gold/30 transition-all"
                  title={`${t("enquireAbout")} ${line.name}`}
                >
                  <div className="relative h-12 w-full">
                    <Image
                      src={line.logo}
                      alt={line.name}
                      fill
                      sizes="(max-width: 640px) 40vw, (max-width: 1024px) 28vw, 180px"
                      className="object-contain group-hover:scale-105 transition-all duration-300"
                      loading="lazy"
                    />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 4: Explore by Destination                             */}
      {/* ============================================================ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("destinationsTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("destinationsSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <a
                key={dest}
                href="#cruise-enquiry"
                className="group rounded-2xl overflow-hidden border border-brand-navy/10 hover:shadow-luxury transition-all"
              >
                <div className="aspect-[16/10] relative overflow-hidden">
                  <Image
                    src={destinationImages[dest]}
                    alt={t(`${dest}ImageAlt`)}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/60 to-transparent" />
                  <span className="absolute bottom-3 left-4 text-white text-lg font-display font-bold drop-shadow-lg">
                    {t(`${dest}Title`)}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-brand-navy mb-2">
                    {t(`${dest}Title`)}
                  </h3>
                  <p className="text-brand-navy/70 text-sm leading-relaxed mb-4">
                    {t(`${dest}Desc`)}
                  </p>
                  <div className="flex flex-col gap-1.5 text-xs text-brand-navy/70">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-brand-gold" />
                      {t("bestSeason")}: {t(`${dest}Season`)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-gold" />
                      {t(`${dest}Ports`)}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 5: New Ships 2026                                     */}
      {/* ============================================================ */}
      <section className="py-20 bg-brand-navy text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {t("newShipsTitle")}
            </h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              {t("newShipsSubtitle")}
            </p>
          </div>

          {/* Navigation arrows */}
          <div className="flex items-center justify-end gap-2 mb-6">
            <button
              onClick={() => scrollShips("left")}
              className="flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-white/20 hover:bg-white/10 transition-colors"
              aria-label="Scroll left"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scrollShips("right")}
              className="flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-white/20 hover:bg-white/10 transition-colors"
              aria-label="Scroll right"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          {/* Horizontal scrollable cards */}
          <div
            ref={shipContainerRef}
            tabIndex={0}
            role="region"
            aria-label={t("newShipsTitle")}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide"
            style={{ scrollbarWidth: "none" }}
          >
            {newShips.map((ship) => (
              <div
                key={ship.ship}
                className="flex-shrink-0 w-[300px] sm:w-[320px] snap-start rounded-2xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 transition-colors"
              >
                <p className="text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
                  {ship.line}
                </p>
                <h3 className="text-xl font-bold mb-1">{ship.ship}</h3>
                <p className="text-white/70 text-xs mb-4">
                  {ship.pax} {t("passengers")} &middot; {ship.cls}
                </p>
                <p className="text-white/70 text-sm leading-relaxed mb-4">
                  {ship.detail}
                </p>
                <div className="flex flex-col gap-1.5 text-xs text-white/70">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-brand-gold" />
                    {t("scheduledDebut")}: {ship.when}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-brand-gold" />
                    {ship.sails}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 6: Cruise Types / Experiences                         */}
      {/* ============================================================ */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("cruiseTypesTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("cruiseTypesSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cruiseTypes.map((type) => (
              <a
                key={type.key}
                href="#cruise-enquiry"
                className="group p-6 rounded-2xl border border-brand-navy/10 hover:shadow-luxury hover:border-brand-gold/30 transition-all"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-gold mb-5 group-hover:bg-brand-gold group-hover:text-white transition-colors">
                  <type.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-brand-navy mb-2">
                  {t(`${type.key}Title`)}
                </h3>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {t(`${type.key}Desc`)}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 7: How It Works                                       */}
      {/* ============================================================ */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("howItWorksTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("howItWorksSubtitle")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-gold text-brand-navy font-bold text-xl mb-6">
                  {step}
                </div>
                <h3 className="text-lg font-bold text-brand-navy mb-3">
                  {t(`step${step}Title`)}
                </h3>
                <p className="text-brand-navy/70 text-sm leading-relaxed">
                  {t(`step${step}Desc`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 8: Cruise Enquiry Form                                */}
      {/* ============================================================ */}
      <section id="cruise-enquiry" className="py-20 bg-white scroll-mt-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("formTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("formSubtitle")}
            </p>
          </div>

          <CruiseEnquiryForm destinations={destinations} cruiseLines={ENQUIRY_LINES} />
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 9: Industry Stats Bar                                 */}
      {/* ============================================================ */}
      <section className="py-16 bg-brand-navy text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="sr-only">{t("statsTitle")}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[1, 2, 3, 4].map((i) => {
              const val = t(`stat${i}Value`);
              const suffix = val.replace(/[0-9]/g, "");
              return (
                <div key={i}>
                  <p className="text-4xl md:text-5xl font-bold text-brand-gold mb-2">
                    <AnimatedCounter target={val} suffix={suffix} />
                  </p>
                  <p className="text-white/60 text-sm">{t(`stat${i}Label`)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 10: FAQ                                               */}
      {/* ============================================================ */}
      <section className="py-20 bg-brand-light">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              {t("faqTitle")}
            </h2>
            <p className="text-brand-navy/70 max-w-2xl mx-auto">
              {t("faqSubtitle")}
            </p>
          </div>
          <Accordion
            items={Array.from({ length: 13 }, (_, i) => ({
              question: t(`faq${i + 1}Q`),
              answer: t(`faq${i + 1}A`),
            }))}
          />
        </div>
      </section>

      {/* ============================================================ */}
      {/* Disclaimer + Final CTA                                        */}
      {/* ============================================================ */}
      <section className="py-4 bg-white border-t border-brand-navy/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-brand-navy/70 text-center leading-relaxed">
            {t("disclaimer")}
          </p>
        </div>
      </section>

      <section className="py-20 bg-brand-navy text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {t("ctaTitle")}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto mb-8">
            {t("ctaSubtitle")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#cruise-enquiry"
              className="inline-flex items-center rounded-full bg-brand-gold px-8 py-3.5 text-sm font-semibold text-brand-navy hover:bg-brand-gold/90 transition-colors"
            >
              {t("ctaQuote")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </a>
            <a
              href={`https://wa.me/35799478073?text=${locale === "ru" ? encodeURIComponent("Здравствуйте, меня интересует бронирование круиза.") : encodeURIComponent("Hi, I'm interested in booking a cruise.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full border border-white/20 px-8 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              {t("ctaWhatsApp")}
            </a>
          </div>
        </div>
      </section>

      {/* Schema.org FAQPage structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: Array.from({ length: 13 }, (_, i) => ({
              "@type": "Question",
              name: t(`faq${i + 1}Q`),
              acceptedAnswer: {
                "@type": "Answer",
                text: t(`faq${i + 1}A`),
              },
            })),
          }),
        }}
      />

    </>
  );
}
