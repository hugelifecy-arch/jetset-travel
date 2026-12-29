"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Clock, Users, Star, Award } from "lucide-react";

export default function TrustCredentialsBar({
  googleRating,
}: {
  /** The rating as the page's language writes it (reviewAggregateFor). */
  googleRating: string;
}) {
  const t = useTranslations("credentialsBar");
  const tCommon = useTranslations("common");

  return (
    <section className="bg-brand-light/60 border-y border-brand-navy/5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-10 lg:gap-x-14">
          {/* IATA Badge */}
          <div className="flex items-center gap-3">
            <Image
              src="/images/iata-logo.png"
              alt={tCommon("iataAlt")}
              width={72}
              height={72}
              className="h-16 w-16 rounded-lg object-contain sm:h-[72px] sm:w-[72px]"
            />
            <span className="text-sm font-medium text-brand-navy/80">
              {t("iataAccredited")}
            </span>
          </div>

          {/* Cyprus Tourism Badge */}
          <div className="flex items-center gap-3">
            <Image
              src="/images/tourism-logo.png"
              alt={tCommon("ctoAlt")}
              width={72}
              height={72}
              className="h-16 w-16 rounded-lg object-contain sm:h-[72px] sm:w-[72px]"
            />
            <span className="text-sm font-medium text-brand-navy/80">
              {t("cyprusTourism")}
            </span>
          </div>

          {/* Divider - hidden on mobile */}
          <div className="hidden lg:block h-10 w-px bg-brand-navy/10" aria-hidden="true" />

          {/* 20+ Years Experience */}
          <div className="flex items-center gap-2.5">
            <Award className="h-6 w-6 flex-none text-brand-gold" />
            <span className="text-sm font-medium text-brand-navy/80">
              {t("experience")}
            </span>
          </div>

          {/* 520+ Clients */}
          <div className="flex items-center gap-2.5">
            <Users className="h-6 w-6 flex-none text-brand-gold" />
            <span className="text-sm font-medium text-brand-navy/80">
              {t("clients")}
            </span>
          </div>

          {/* 24/7 Support */}
          <div className="flex items-center gap-2.5">
            <Clock className="h-6 w-6 flex-none text-brand-gold" />
            <span className="text-sm font-medium text-brand-navy/80">
              {t("support")}
            </span>
          </div>

          {/* Rating on Google: leads to the section with the number of
              reviews, the date and the link to the profile. */}
          <a
            href="#google-rating"
            className="group flex min-h-11 items-center gap-2.5"
          >
            <Star className="h-6 w-6 flex-none text-brand-gold" />
            <span className="text-sm font-medium text-brand-navy/80 underline decoration-brand-gold/60 underline-offset-4 group-hover:text-brand-navy">
              {t("googleRating", { rating: googleRating })}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
