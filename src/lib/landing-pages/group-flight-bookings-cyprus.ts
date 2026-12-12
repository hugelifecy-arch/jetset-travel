import type { LandingPageDef } from "./types.ts";

export const groupFlightBookings: LandingPageDef = {
  slug: "group-flight-bookings-cyprus",
  parent: "flights",
  icons: ["users", "file", "calendar", "luggage", "route", "phone"],
  related: ["corporate-travel-management-limassol", "business-class-flights-cyprus", "private-jet-charter-cyprus"],
  crossLinks: ["corporate", "seasonalStaff", "flights"],
  blogTags: ["corporate", "group", "flights"],
  copy: {
    en: {
      metaTitle: "Group Flight Bookings Cyprus | 10+ Passengers — JetSet",
      metaDescription:
        "Group flights from Larnaca and Paphos for 10 or more travellers: group fares requested from airlines, names added later, one invoice. IATA agency in Paphos.",
      keywords: [
        "group flight bookings Cyprus",
        "group flights from Cyprus",
        "group airfare Larnaca",
        "group tickets Paphos",
        "conference group flights Cyprus",
      ],
      name: "Group Flight Bookings",
      cardText: "Group fares for 10 or more travellers, with names added later and one invoice.",
      heroLabel: "Groups of 10 or more",
      heroTitle: "Group Flight Bookings from Cyprus",
      heroSubtitle:
        "Conferences, incentive trips, weddings, sports teams and school trips: we ask the airlines for group fares from Larnaca and Paphos, hold the seats, and manage names, deadlines and changes for you.",
      summary:
        "JetSet Travel books flights for groups travelling together to or from Cyprus. Airlines usually treat ten or more passengers on the same flights as a group, with a separate group fare, a deposit and deadlines for names and final payment. As an IATA-accredited agency we request group offers from the airlines, compare them, hold the seats and keep track of the deadlines. The organiser gets one contact and one invoice.",
      servicesTitle: "What we handle for a group",
      services: [
        {
          title: "Group fare requests",
          text: "We ask the airlines that fly your route for group offers and compare them with ordinary fares, which are sometimes the better choice for smaller groups.",
        },
        {
          title: "Clear contract terms",
          text: "Each group offer comes with its own deposit, name deadline and cancellation terms. We set them out in plain language before you commit.",
        },
        {
          title: "Deadlines tracked",
          text: "We keep the calendar: when the deposit is due, when names must be in, and when the tickets must be issued.",
        },
        {
          title: "Baggage and equipment",
          text: "Sports gear, instruments or exhibition material are agreed with the airline in advance, not at the check-in desk.",
        },
        {
          title: "Different starting points",
          text: "When guests fly in from several cities, we coordinate arrivals so that transfers and the first event work for everyone.",
        },
        {
          title: "One contact on the day",
          text: "If a flight is delayed or a traveller drops out, the organiser deals with our office.",
        },
      ],
      factsTitle: "Good to know",
      facts: [
        "Most airlines define a group as ten or more passengers on the same flights; some set a different minimum.",
        "With a group fare you can usually hold seats first and give the passenger names later, by the airline's deadline.",
        "Group terms differ by airline: how many seats can be released without charge, and when the deposit becomes non-refundable.",
        "For very large groups, or dates when scheduled flights are full, we can ask our charter partners for a dedicated aircraft.",
      ],
      faqs: [
        {
          q: "How many people count as a group for flights?",
          a: "Usually ten or more passengers travelling together on the same flights, although the minimum varies by airline. For fewer travellers we book ordinary fares and keep everyone on the same flights where seats allow.",
        },
        {
          q: "Do we need all passenger names to book?",
          a: "Not at the start. A group booking normally holds the seats against a deposit, and the names are given later by the airline's deadline. Names must match the passports exactly.",
        },
        {
          q: "Are group fares always cheaper?",
          a: "Not always. A group fare gives a fixed price, held seats and flexible names, which matters more than price for most organisers. We compare it with ordinary fares and tell you which is better for your group.",
        },
        {
          q: "What happens if the group gets smaller?",
          a: "It depends on the airline's group terms: most allow a number of seats to be released without charge up to a certain date. We explain those terms before you pay the deposit.",
        },
        {
          q: "Can you arrange hotels and transfers for the group too?",
          a: "Yes. We book hotels, airport transfers and meeting arrangements together with the flights, and invoice them together if you wish.",
        },
      ],
      ctaTitle: "Organising a group trip?",
      ctaText: "Send us the route, dates and approximate number of travellers and we will request group offers.",
      whatsapp: "Hi JetSet, I'd like a quote for group flights. Route, dates and number of travellers: ",
      schemaDescription:
        "Group flight bookings to and from Cyprus for ten or more passengers: group fare requests, seat holds, name and payment deadlines managed, with hotels and transfers on request, by an IATA-accredited travel agency in Paphos.",
      serviceType: "Group flight booking",
    },
    ru: {
      metaTitle: "Групповые авиабилеты с Кипра | От 10 человек — JetSet",
      metaDescription:
        "Групповые перелёты из Ларнаки и Пафоса от 10 человек: запрашиваем групповые тарифы у авиакомпаний, имена вносим позже, один счёт. Агентство IATA в Пафосе.",
      keywords: [
        "групповые авиабилеты Кипр",
        "групповое бронирование авиабилетов Кипр",
        "групповой тариф Ларнака",
        "билеты для группы Пафос",
        "перелёт на конференцию Кипр",
      ],
      name: "Групповые авиабилеты",
      cardText: "Групповые тарифы от 10 человек: имена вносятся позже, один счёт.",
      heroLabel: "Группы от 10 человек",
      heroTitle: "Групповое бронирование авиабилетов с Кипра",
      heroSubtitle:
        "Конференции, инсентив-поездки, свадьбы, спортивные команды и школьные группы: запрашиваем у авиакомпаний групповые тарифы из Ларнаки и Пафоса, удерживаем места и ведём списки, сроки и изменения.",
      summary:
        "JetSet Travel бронирует перелёты для групп, которые летят вместе на Кипр или с Кипра. Авиакомпании обычно считают группой десять и более пассажиров на одних рейсах: для них действуют отдельный групповой тариф, депозит и сроки подачи имён и полной оплаты. Как агентство с аккредитацией IATA мы запрашиваем групповые предложения у авиакомпаний, сравниваем их, удерживаем места и следим за сроками. У организатора один контакт и один счёт.",
      servicesTitle: "Что мы берём на себя",
      services: [
        {
          title: "Запросы групповых тарифов",
          text: "Запрашиваем предложения у авиакомпаний на вашем маршруте и сравниваем их с обычными тарифами — для небольших групп они иногда выгоднее.",
        },
        {
          title: "Понятные условия договора",
          text: "У каждого группового предложения свой депозит, срок подачи имён и условия отмены. Объясняем их простым языком до того, как вы возьмёте обязательства.",
        },
        {
          title: "Контроль сроков",
          text: "Ведём календарь: когда вносить депозит, когда подавать имена и когда выписывать билеты.",
        },
        {
          title: "Багаж и оборудование",
          text: "Спортивный инвентарь, музыкальные инструменты или выставочные материалы согласуем с авиакомпанией заранее, а не на стойке регистрации.",
        },
        {
          title: "Разные города вылета",
          text: "Если гости летят из нескольких городов, согласуем время прилёта, чтобы трансферы и первое мероприятие подошли всем.",
        },
        {
          title: "Один контакт в день вылета",
          text: "Если рейс задержан или участник не может лететь, организатор обращается в наш офис.",
        },
      ],
      factsTitle: "Полезно знать",
      facts: [
        "Большинство авиакомпаний считают группой десять и более пассажиров на одних рейсах; у некоторых минимум другой.",
        "По групповому тарифу обычно можно сначала удержать места, а имена пассажиров сообщить позже — к сроку авиакомпании.",
        "Условия у авиакомпаний разные: сколько мест можно снять без штрафа и когда депозит становится невозвратным.",
        "Для очень больших групп или дат, когда регулярные рейсы заполнены, можем запросить у чартерных партнёров отдельный самолёт.",
      ],
      faqs: [
        {
          q: "Со скольких человек начинается группа?",
          a: "Обычно с десяти пассажиров, летящих вместе одними рейсами, хотя минимум зависит от авиакомпании. Для меньшего числа людей бронируем обычные тарифы и по возможности сажаем всех на одни рейсы.",
        },
        {
          q: "Нужны ли сразу имена всех пассажиров?",
          a: "На старте нет. Групповое бронирование обычно удерживает места под депозит, а имена подаются позже, к сроку авиакомпании. Имена должны точно совпадать с паспортами.",
        },
        {
          q: "Групповой тариф всегда дешевле?",
          a: "Не всегда. Групповой тариф даёт фиксированную цену, удержанные места и гибкость по именам — организаторам это часто важнее цены. Мы сравниваем его с обычными тарифами и говорим, что лучше для вашей группы.",
        },
        {
          q: "Что будет, если группа уменьшится?",
          a: "Это зависит от условий авиакомпании: большинство разрешают снять часть мест без штрафа до определённой даты. Мы объясняем эти условия до оплаты депозита.",
        },
        {
          q: "Можете организовать ещё отели и трансферы?",
          a: "Да. Бронируем отели, трансферы из аэропорта и площадки для встреч вместе с перелётами и при желании выставляем общий счёт.",
        },
      ],
      ctaTitle: "Организуете групповую поездку?",
      ctaText: "Пришлите маршрут, даты и примерное число участников — мы запросим групповые предложения.",
      whatsapp: "Здравствуйте, JetSet! Прошу рассчитать групповой перелёт. Маршрут, даты и число участников: ",
      schemaDescription:
        "Групповое бронирование авиабилетов на Кипр и с Кипра от десяти пассажиров: запрос групповых тарифов, удержание мест, контроль сроков подачи имён и оплаты, отели и трансферы по запросу. Агентство с аккредитацией IATA в Пафосе.",
      serviceType: "Групповое бронирование авиабилетов",
    },
  },
};
