/** Strings and parent links shared by every service landing page. */
import type { LandingLocale, LandingParent } from "./types.ts";

export const LANDING_PARENTS: Record<
  LandingParent,
  { path: Record<LandingLocale, string>; label: Record<LandingLocale, string> }
> = {
  flights: {
    path: { en: "/flight-tickets-cyprus", ru: "/aviabilety-kipr" },
    label: { en: "Flight tickets from Cyprus", ru: "Авиабилеты с Кипра" },
  },
  vip: {
    path: { en: "/vip-services", ru: "/vip-services" },
    label: { en: "VIP travel services", ru: "VIP-услуги" },
  },
  corporate: {
    path: { en: "/corporate-travel", ru: "/corporate-travel" },
    label: { en: "Corporate travel management", ru: "Корпоративные поездки" },
  },
  luxury: {
    path: { en: "/luxury-travel", ru: "/luxury-travel" },
    label: { en: "Luxury travel", ru: "Элитный отдых" },
  },
  cruises: {
    path: { en: "/cruises", ru: "/cruises" },
    label: { en: "Cruises", ru: "Круизы" },
  },
};

export interface LandingShared {
  summaryTitle: string;
  heroNote: string;
  ctaWhatsApp: string;
  ctaQuote: string;
  newTabHint: string;
  stepsTitle: string;
  steps: ReadonlyArray<{ title: string; text: string }>;
  parentLead: string;
  relatedTitle: string;
  relatedCta: string;
  faqSuffix: string;
}

export const LANDING_SHARED: Record<LandingLocale, LandingShared> = {
  en: {
    summaryTitle: "In short",
    heroNote:
      "IATA accredited (14200130) · Cyprus Tourism Licence 7775 · Office in Paphos since 2006 · English, Russian and Greek",
    ctaWhatsApp: "Ask on WhatsApp",
    ctaQuote: "Request a quote",
    newTabHint: "(opens WhatsApp in a new tab)",
    stepsTitle: "How it works",
    steps: [
      { title: "Tell us the plan", text: "Dates, route or destination, the number of travellers and anything that matters to you." },
      { title: "We check the options", text: "We confirm what is available for your dates and send the options with their conditions." },
      { title: "You decide, we book", text: "Nothing is booked until you approve it. We confirm the price before you pay." },
      { title: "One team throughout", text: "Our Paphos office stays your contact before, during and after the trip." },
    ],
    parentLead: "Part of our service:",
    relatedTitle: "Related services",
    relatedCta: "See the service",
    faqSuffix: "frequently asked questions",
  },
  ru: {
    summaryTitle: "Коротко",
    heroNote:
      "Аккредитация IATA (14200130) · Лицензия Кипра 7775 · Офис в Пафосе с 2006 года · Русский, английский и греческий",
    ctaWhatsApp: "Написать в WhatsApp",
    ctaQuote: "Запросить предложение",
    newTabHint: "(WhatsApp откроется в новой вкладке)",
    stepsTitle: "Как это работает",
    steps: [
      { title: "Расскажите о планах", text: "Даты, маршрут или направление, число путешественников и всё, что для вас важно." },
      { title: "Мы проверяем варианты", text: "Уточняем, что доступно на ваши даты, и присылаем варианты с условиями." },
      { title: "Вы решаете, мы бронируем", text: "Ничего не бронируется без вашего согласия. Цену подтверждаем до оплаты." },
      { title: "Одна команда на всю поездку", text: "Наш офис в Пафосе остаётся на связи до, во время и после поездки." },
    ],
    parentLead: "Раздел услуги:",
    relatedTitle: "Похожие услуги",
    relatedCta: "Подробнее",
    faqSuffix: "частые вопросы",
  },
};
