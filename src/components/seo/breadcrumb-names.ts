export const PATH_DISPLAY_NAMES: Record<string, Record<string, string>> = {
  en: {
    about: "About Us",
    contact: "Contact",
    "corporate-travel": "Corporate Travel",
    "hotel-reservations": "Hotel Reservations",
    "luxury-travel": "Luxury Travel",
    "vip-services": "VIP Services",
    cruises: "Cruises",
    quote: "Get a Quote",
    "visa-services": "Visa Services",
    services: "All Services",
    faq: "FAQ",
    blog: "Blog",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    private: "Private & Family Office Travel",
    "paphos-travel-agency": "Travel Agency in Paphos",
    "flight-tickets-cyprus": "Flight Tickets Cyprus",
    "schengen-cyprus-2026": "Is Cyprus in Schengen?",
    "labour-vfr-flights-cyprus": "Labour & VFR Flights",
    "seasonal-staff-travel-cyprus": "Seasonal Staff Flights",
    // Service landing pages: must equal `name` in src/lib/landing-pages
    // (tests/landing-pages.test.js checks it).
    "business-class-flights-cyprus": "Business Class Flights",
    "private-jet-charter-cyprus": "Private Jet Charter",
    "group-flight-bookings-cyprus": "Group Flight Bookings",
    "corporate-travel-management-limassol": "Corporate Travel in Limassol",
    "luxury-honeymoons-cyprus": "Luxury Honeymoons",
    "luxury-cruises-from-cyprus": "Luxury Cruises",
    "maldives-holidays-from-cyprus": "Maldives Holidays",
    "seychelles-holidays-from-cyprus": "Seychelles Holidays",
    "switzerland-luxury-ski-holidays": "Switzerland Ski Holidays",
    "vip-airport-services-larnaca": "VIP Airport Services Larnaca",
    "vip-airport-services-paphos": "VIP Airport Services Paphos",
  },
  ru: {
    about: "О нас",
    contact: "Контакты",
    "corporate-travel": "Корпоративные поездки",
    "hotel-reservations": "Бронирование отелей",
    "luxury-travel": "Элитный отдых",
    "vip-services": "VIP-услуги",
    cruises: "Круизы",
    quote: "Запросить предложение",
    "visa-services": "Визовые услуги",
    services: "Все услуги",
    faq: "Часто задаваемые вопросы",
    blog: "Блог",
    privacy: "Политика конфиденциальности",
    terms: "Условия использования",
    private: "Поездки для частных клиентов",
    "turisticheskoe-agentstvo-pafos": "Турагентство в Пафосе",
    "aviabilety-kipr": "Авиабилеты Кипр",
    // Pages below use the same Latin slug in both locales, so their Russian
    // labels are keyed by that slug. (The old "*-cyprus" landing pages were
    // merged into the main service pages on 1 Nov 2026 and now 301.)
    "schengen-cyprus-2026": "Кипр в Шенгене?",
    "labour-vfr-flights-cyprus": "Тарифы Labour и VFR",
    "seasonal-staff-travel-cyprus": "Перелёты сезонного персонала",
    // Service landing pages: must equal `name` in src/lib/landing-pages
    // (tests/landing-pages.test.js checks it).
    "business-class-flights-cyprus": "Перелёты бизнес-классом",
    "private-jet-charter-cyprus": "Аренда частного самолёта",
    "group-flight-bookings-cyprus": "Групповые авиабилеты",
    "corporate-travel-management-limassol": "Командировки для компаний Лимассола",
    "luxury-honeymoons-cyprus": "Свадебные путешествия",
    "luxury-cruises-from-cyprus": "Круизы класса люкс",
    "maldives-holidays-from-cyprus": "Отдых на Мальдивах",
    "seychelles-holidays-from-cyprus": "Отдых на Сейшелах",
    "switzerland-luxury-ski-holidays": "Горнолыжный отдых в Швейцарии",
    "vip-airport-services-larnaca": "VIP-обслуживание в аэропорту Ларнаки",
    "vip-airport-services-paphos": "VIP-обслуживание в аэропорту Пафоса",
  },
};

/**
 * Convert a URL slug to a human-readable title.
 * Used as a fallback when a slug is not found in PATH_DISPLAY_NAMES
 * (e.g. dynamic blog post slugs like "cyprus-travel-guide" → "Cyprus Travel Guide").
 */
export function slugToTitle(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getHomeName(locale: string): string {
  return locale === "ru" ? "Главная" : "Home";
}
