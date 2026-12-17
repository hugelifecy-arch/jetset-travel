import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { buildPageMetadata, CANONICAL_ORIGIN } from "@/lib/seo";
import { ArrowRight, FileText, Briefcase, Calendar, ShieldCheck, Plane, MapPin } from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";
import { pageLastModified } from "@/lib/page-dates";
import CTABanner from "@/components/sections/CTABanner";
import ServicesCrossLinks from "@/components/sections/ServicesCrossLinks";

/**
 * Cyprus + Schengen topic hub (Phase 7 — Step 56). Status facts re-verified 17 Dec 2026.
 *
 * Pillar page for the Schengen-accession cluster surfaced by GSC: the
 * +143% impressions surge on /en/blog/schengen-visa-guide-cyprus-residents,
 * the newly-ranking /en/blog/cyprus-schengen-2026-business-travel, and
 * their Russian counterparts. Before this hub these posts had ≤2 inbound
 * internal links each, so Google was sending real traffic to URLs the
 * site itself signalled as low-priority.
 *
 * Bidirectional linking pattern:
 *  hub ↔ /visa-services       (visa-services already carries the cluster
 *                              tags in its RelatedArticles block)
 *  hub ↔ /corporate-travel    (B2B angle on accession)
 *  hub →  4 cluster blog posts (EN + RU)
 *  hub ←  in-body contextual link from each high-authority service page
 *         (Step 57; added in the same commit)
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({
    locale,
    routePath: "/schengen-cyprus-2026",
    title:
      locale === "ru"
        ? "Когда Кипр войдёт в Шенген? Статус и сроки (2027)"
        : "When Will Cyprus Join Schengen? 2027 Timeline & Status",
    description:
      locale === "ru"
        ? "Кипр пока не в Шенгене: вступление ожидается в 2027 году, решение за Советом ЕС. Что это значит сейчас для правила 90/180, виз, EES и ETIAS."
        : "Cyprus is not in Schengen yet: it expects to join in 2027, pending a unanimous EU Council vote. What it means for the 90/180 rule, visas, EES and ETIAS.",
    keywords:
      locale === "ru"
        ? [
            "когда Кипр войдёт в Шенген",
            "когда Кипр войдет в Шенген",
            "когда Кипр вступит в Шенген",
            "Кипр Шенген 2027",
            "Кипр Шенген 2026",
            "вступление Кипра в Шенген",
            "шенген Кипр",
            "Cyprus Schengen 2026",
          ]
        : [
            "when will Cyprus join Schengen",
            "when does Cyprus join Schengen",
            "Cyprus Schengen 2027",
            "Cyprus Schengen 2026",
            "is Cyprus in Schengen",
            "Cyprus Schengen accession",
            "Cyprus joining Schengen",
          ],
  });
}

interface ClusterLink {
  href: string;
  title: string;
  description: string;
  badge?: string;
}

export default async function SchengenCyprus2026Hub({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isRu = locale === "ru";

  const hubUrl = `${CANONICAL_ORIGIN}/${locale}/schengen-cyprus-2026`;

  const clusterPosts: ClusterLink[] = isRu
    ? [
        {
          href: `/${locale}/blog/kipr-v-shengene-2026-delovye-poezdki`,
          title: "Шенген и командировки: что изменится для компаний Кипра",
          description:
            "Для компаний и тревел-менеджеров: подсчёт дней 90/180 для ротационного персонала, визы сотрудников из третьих стран и что поменять в тревел-политике уже сейчас.",
          badge: "Гид",
        },
        {
          href: `/${locale}/blog/shengenskaya-viza-dlya-zhitelej-kipra`,
          title: "Шенгенская виза для жителей Кипра: пошаговое руководство 2026",
          description:
            "Полный гид по оформлению Шенгенской визы для резидентов Кипра: документы, сроки, требования консульств.",
          badge: "Виза",
        },
      ]
    : [
        {
          href: `/${locale}/blog/cyprus-schengen-2026-business-travel`,
          title: "Cyprus Joining Schengen: What It Means for Business Travel",
          description:
            "For companies and travel managers: the 90/180-day count for rotating staff, visas for non-EU employees and the travel-policy steps to take now.",
          badge: "Business",
        },
        {
          href: `/${locale}/blog/schengen-visa-guide-cyprus-residents`,
          title: "Complete Schengen Visa Guide for Cyprus Residents",
          description:
            "Documents, processing times, where to apply in Nicosia and common refusal reasons for non-EU residents.",
          badge: "Visa",
        },
      ];

  const serviceLinks: ClusterLink[] = isRu
    ? [
        {
          href: `/${locale}/visa-services`,
          title: "Визовые услуги",
          description:
            "Шенген, UK, US — подготовка документов и сопровождение от IATA-аккредитованного агентства.",
        },
        {
          href: `/${locale}/corporate-travel`,
          title: "Корпоративные поездки",
          description:
            "Тревел-программы для B2B: подготовка политики командировок к вступлению Кипра в Шенген.",
        },
      ]
    : [
        {
          href: `/${locale}/visa-services`,
          title: "Visa Services",
          description:
            "Schengen, UK, and US visa support — document preparation from an IATA-accredited agency.",
        },
        {
          href: `/${locale}/corporate-travel`,
          title: "Corporate Travel",
          description:
            "B2B travel programmes — get your corporate travel policy ready for Cyprus joining Schengen.",
        },
      ];

  /* Verified 17 Dec 2026 against the sources listed under "Short answer".
     Update STATUS_DATE and these entries together when the status changes. */
  const milestones = isRu
    ? [
        {
          when: "2023",
          what: "Кипр начинает использовать Шенгенскую информационную систему (SIS) — один из технических шагов к вступлению.",
        },
        {
          when: "Октябрь 2025 – апрель 2026",
          what: "Система въезда/выезда ЕС (EES) запущена в октябре 2025 года и с 10 апреля 2026 года полностью работает в 29 европейских странах. Кипр её не использует: паспорта по-прежнему штампуются вручную.",
        },
        {
          when: "10 октября 2026",
          what: "Заместитель министра по вопросам миграции: Кипр рассчитывает полностью вступить в Шенген в течение 2027 года; оставшиеся шесть мер планируется завершить к началу ноября 2026.",
        },
        {
          when: "1 декабря 2026",
          what: "Еврокомиссия заключает, что Кипр принял все меры, необходимые для полноправного членства в Шенгене, и передаёт вопрос на решение Совета ЕС.",
        },
        {
          when: "3 декабря 2026",
          what: "Министры внутренних дел стран ЕС обсуждают вопрос о Кипре, не принимая решения. По словам заместителя министра по вопросам миграции, странам ЕС нужно время; МВД Германии заявляет, что два вопроса ещё предстоит решить.",
        },
        {
          when: "2027 (планируется)",
          what: "Запуск ETIAS — электронного разрешения на въезд для безвизовых путешественников в 30 европейских стран, включая Кипр (20 евро). Система пока не работает. 4 декабря 2026 года агентство ЕС eu-LISA сообщило, что работа ведётся с расчётом на запуск в 2027 году при выполнении необходимых условий. Точную дату ЕС объявит за несколько месяцев.",
        },
        {
          when: "Март 2027 (не ранее)",
          what: "Следующее заседание Совета ЕС по вопросам юстиции и внутренних дел — самый ранний срок для официального обсуждения решения. Совет принимает его единогласно, после консультации с Европейским парламентом. Оценка Еврокомиссии охватывает контроль на линии разграничения (Зелёной линии) и на пунктах пропуска британских баз; часть стран ЕС ещё изучает её.",
        },
        {
          when: "2027 (цель, не подтверждено)",
          what: "Полноправное членство в Шенгене: проверки на рейсах между Кипром и странами Шенгена отменяются с даты, указанной в решении Совета. В качестве цели называют 1 июля 2027 года; дата не подтверждена.",
        },
      ]
    : [
        {
          when: "2023",
          what: "Cyprus starts using the Schengen Information System (SIS), one of the technical steps towards accession.",
        },
        {
          when: "October 2025 – April 2026",
          what: "The EU Entry/Exit System (EES) starts in October 2025 and has been fully operational since 10 April 2026 in 29 European countries. Cyprus does not use it: passports are still stamped by hand.",
        },
        {
          when: "10 October 2026",
          what: "Deputy Migration Minister: Cyprus expects to join Schengen in full during 2027, after completing six remaining actions by early November 2026.",
        },
        {
          when: "1 December 2026",
          what: "The European Commission concludes that Cyprus has taken all the measures needed for full Schengen membership and passes the decision to the EU Council.",
        },
        {
          when: "3 December 2026",
          what: "EU home affairs ministers discuss Cyprus without taking a decision. The Deputy Migration Minister says member states need time; Germany's interior ministry says two points still need to be addressed.",
        },
        {
          when: "2027 (planned)",
          what: "ETIAS travel authorisation for visa-exempt visitors to 30 European countries, Cyprus included (EUR 20). It is not yet in operation. The EU's IT agency eu-LISA said on 4 December 2026 that work continues towards a start in 2027, subject to preconditions being met. The EU will announce the exact date several months in advance.",
        },
        {
          when: "March 2027 (earliest)",
          what: "The next Justice and Home Affairs Council, the earliest point for formal discussion of the decision. The Council must decide unanimously, after consulting the European Parliament. The Commission's assessment covers checks at the Green Line and at the British base area crossings; some member states are still reviewing it.",
        },
        {
          when: "2027 (target, not confirmed)",
          what: "Full Schengen membership: checks on flights between Cyprus and Schengen countries end from the date set in the Council decision. 1 July 2027 has been named as a target; it is not confirmed.",
        },
      ];

  const STATUS_DATE = isRu ? "17 декабря 2026" : "17 December 2026";
  const sources = [
    {
      href: "https://home-affairs.ec.europa.eu/news/commission-concludes-cyprus-ready-fully-integrate-schengen-area-2026-12-01_en",
      label: isRu ? "Еврокомиссия, 01.12.2026 — заключение о готовности Кипра" : "European Commission, 1 Dec 2026 — Cyprus is ready for Schengen",
    },
    {
      href: "https://cyprus-mail.com/2026/12/03/eu-states-need-time-before-schengen-decision-on-cyprus-ioannides-says",
      label: isRu ? "Cyprus Mail, 03.12.2026 — обсуждение в Совете ЕС" : "Cyprus Mail, 3 Dec 2026 — Council discussion",
    },
    {
      href: "https://cyprus-mail.com/2026/12/05/cyprus-and-schengen-where-things-stand-and-what-happens-next",
      label: isRu ? "Cyprus Mail, 05.12.2026 — что дальше" : "Cyprus Mail, 5 Dec 2026 — what happens next",
    },
    {
      href: "https://cyprus-mail.com/2026/12/15/poland-has-no-serious-concerns-about-cyprus-schengen-accession",
      label: isRu ? "Cyprus Mail, 15.12.2026 — следующее заседание Совета в марте" : "Cyprus Mail, 15 Dec 2026 — next Council meeting in March",
    },
    {
      href: "https://cyprus-mail.com/2026/10/10/cyprus-to-be-fully-integrated-into-schengen-area-by-next-year",
      label: isRu ? "Cyprus Mail, 10.10.2026 — заявление заместителя министра" : "Cyprus Mail, 10 Oct 2026 — Deputy Minister's statement",
    },
    {
      href: "https://home-affairs.ec.europa.eu/policies/schengen/smart-borders/entry-exit-system_en",
      label: isRu ? "Еврокомиссия: система EES" : "European Commission: the EES",
    },
    {
      href: "https://home-affairs.ec.europa.eu/policies/schengen/smart-borders/european-travel-information-authorisation-system_en",
      label: isRu ? "Еврокомиссия: ETIAS" : "European Commission: ETIAS",
    },
    {
      href: "https://www.eulisa.europa.eu/news-and-events/news/eu-lisa-briefs-eu-home-affairs-ministers-it-systems-and-upcoming-operational",
      label: isRu ? "eu-LISA, 04.12.2026 — сроки запуска ETIAS" : "eu-LISA, 4 Dec 2026 — ETIAS timing",
    },
    {
      href: "https://cyprusinuk.com/visa-information/",
      label: isRu ? "Высокая комиссия Кипра в Лондоне: въезд по шенгенской визе" : "Cyprus High Commission (UK): entry with a Schengen visa",
    },
  ];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${hubUrl}#collection`,
    name: isRu
      ? "Кипр и Шенген — статус и сроки вступления"
      : "Cyprus and Schengen — status and timeline",
    url: hubUrl,
    dateModified: pageLastModified("/schengen-cyprus-2026", locale),
    inLanguage: isRu ? "ru-RU" : "en-GB",
    isPartOf: { "@id": `${CANONICAL_ORIGIN}#website` },
    about: [
      { "@type": "Country", name: "Cyprus" },
      { "@type": "Thing", name: "Schengen Area" },
    ],
    hasPart: clusterPosts.map((p) => ({
      "@type": "WebPage",
      url: `${CANONICAL_ORIGIN}${p.href}`,
      name: p.title,
    })),
  };

  return (
    <>
      <JsonLd data={collectionSchema} />

      {/* Hero */}
      <section className="bg-brand-navy text-white py-20 lg:py-28">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-brand-gold font-semibold text-sm uppercase tracking-wider mb-4">
            {isRu ? "Статус на " + STATUS_DATE : "Status as of " + STATUS_DATE}
          </p>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            {isRu
              ? "Кипр в Шенгене? Статус в 2026 году"
              : "Is Cyprus in Schengen? Status in 2026"}
          </h1>
          <p className="text-lg text-white/70 max-w-2xl mx-auto">
            {isRu
              ? "Что действует сейчас и что изменится после вступления — для жителей, бизнес-путешественников и корпоративных тревел-менеджеров. От IATA-аккредитованного агентства."
              : "What applies today and what will change after accession — for residents, business travellers and corporate travel managers. From an IATA-accredited agency."}
          </p>
        </div>
      </section>

      {/* Short answer: the question people search for, answered first */}
      <section className="py-14 lg:py-16 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-brand-gold/40 bg-brand-gold/5 p-6 sm:p-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-navy">
              {isRu ? "Коротко: пока нет" : "Short answer: not yet"}
            </h2>
            <p className="mt-3 text-brand-navy/80 leading-relaxed">
              {isRu
                ? "Кипр — член ЕС, но пока не входит в Шенгенскую зону; вне её остаются только Кипр и Ирландия. 1 декабря 2026 года Еврокомиссия заключила, что Кипр выполнил условия для полноправного членства в Шенгене. Окончательное решение принимает Совет ЕС — единогласно и после консультации с Европейским парламентом. 3 декабря 2026 года министры обсудили вопрос, но решения не приняли; следующее заседание Совета по вопросам юстиции и внутренних дел состоится в марте 2027 года. В качестве целевой даты называют 1 июля 2027 года — её публично поддержала Греция, — но это не обязательство стран ЕС, и дата вступления не подтверждена."
                : "Cyprus is an EU member but not yet part of the Schengen Area; it and Ireland are the only EU countries outside it. On 1 December 2026 the European Commission concluded that Cyprus has met the conditions for full Schengen membership. The final decision lies with the EU Council, which must decide unanimously after consulting the European Parliament. Ministers discussed Cyprus on 3 December 2026 without taking a decision, and the Justice and Home Affairs Council next meets in March 2027. 1 July 2027 has emerged as a target date, publicly backed by Greece, but it is not a commitment by the member states and no accession date is confirmed."}
            </p>
            <h3 className="mt-6 font-semibold text-brand-navy">
              {isRu ? "Что это значит сегодня" : "What this means today"}
            </h3>
            <ul className="mt-3 space-y-2 list-disc pl-5 text-brand-navy/80 leading-relaxed">
              {(isRu
                ? [
                    "На рейсах между Кипром и странами Шенгена по-прежнему проходят паспортный контроль.",
                    "Дни на Кипре не засчитываются в шенгенский лимит 90 из 180 дней: краткосрочное пребывание на Кипре считается отдельно.",
                    "С действующей двукратной или многократной шенгенской визой можно въехать на Кипр без кипрской визы — до 90 дней в любые 180 дней (кроме граждан Турции и Азербайджана).",
                    "Система EES на Кипре не используется: паспорта штампуются вручную.",
                    "Кипрский вид на жительство не заменяет шенгенскую визу: если вашему гражданству нужна виза в Шенген, она нужна и сейчас.",
                    "ETIAS (пока не работает; запуск планируется в 2027 году, 20 евро) будет распространяться и на Кипр. Владельцам кипрского ВНЖ из безвизовых стран (включая граждан Великобритании, живущих на Кипре по Соглашению о выходе) ETIAS понадобится для поездок в другие страны, но не для возвращения на Кипр.",
                  ]
                : [
                    "Flights between Cyprus and Schengen countries still have passport checks.",
                    "Days in Cyprus do not count towards the Schengen 90-in-180-day limit; short stays in Cyprus are counted separately.",
                    "With a valid double- or multiple-entry Schengen visa you can enter Cyprus without a Cyprus visa, for up to 90 days in any 180 (not for citizens of Turkey and Azerbaijan).",
                    "The EES is not used in Cyprus: passports are stamped by hand.",
                    "A Cyprus residence permit does not replace a Schengen visa: if your nationality needs one for Schengen, you still need it today.",
                    "ETIAS (not yet in operation; start planned for 2027, EUR 20) will also cover Cyprus. Visa-exempt holders of a Cyprus residence permit, UK nationals living here under the Withdrawal Agreement included, will need ETIAS for trips to other European countries, but not to return to Cyprus.",
                  ]
              ).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-3 text-brand-navy/80 leading-relaxed">
              {isRu ? (
                <>
                  Если шенгенская виза нужна вам до вступления Кипра, наша{" "}
                  <Link
                    href={`/${locale}/visa-services`}
                    className="text-brand-navy font-semibold underline hover:text-brand-gold"
                  >
                    визовая служба
                  </Link>{" "}
                  поможет подготовить документы для подачи.
                </>
              ) : (
                <>
                  If you need a Schengen visa before Cyprus joins, our{" "}
                  <Link
                    href={`/${locale}/visa-services`}
                    className="text-brand-navy font-semibold underline hover:text-brand-gold"
                  >
                    visa services
                  </Link>{" "}
                  team can help you prepare the application.
                </>
              )}
            </p>
            <p className="mt-6 text-sm text-brand-navy/70">
              {isRu ? "Проверено " + STATUS_DATE + ". Источники: " : "Checked " + STATUS_DATE + ". Sources: "}
              {sources.map((src, i) => (
                <span key={src.href}>
                  <a
                    href={src.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-brand-navy hover:text-brand-gold-ink"
                  >
                    {src.label}
                  </a>
                  {i < sources.length - 1 ? "; " : "."}
                </span>
              ))}
            </p>
          </div>
        </div>
      </section>

      {/* Milestone timeline */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-navy mb-8 text-center">
            {isRu ? "Хронология и ожидаемые сроки" : "Timeline and expected dates"}
          </h2>
          <ol className="space-y-4">
            {milestones.map((m, i) => (
              <li
                key={i}
                className="flex gap-4 p-5 rounded-xl border border-brand-navy/10 bg-brand-light"
              >
                <div className="flex-shrink-0">
                  <Calendar className="h-6 w-6 text-brand-gold" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-brand-navy">
                    {m.when}
                  </p>
                  <p className="text-sm text-brand-navy/70 mt-1">{m.what}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cluster posts */}
      <section className="py-16 lg:py-20 bg-brand-light">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-navy mb-3 text-center">
            {isRu ? "Подробные гиды" : "In-depth guides"}
          </h2>
          <p className="text-brand-navy/70 text-center mb-10 max-w-2xl mx-auto">
            {isRu
              ? "Подробные материалы по каждому аспекту вступления Кипра в Шенген — обновляются по мере появления новой информации."
              : "Deep-dives on every angle of Cyprus's Schengen accession — kept up to date as new information emerges."}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {clusterPosts.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="group flex flex-col p-6 rounded-2xl bg-white border border-brand-navy/10 hover:border-brand-gold/40 hover:shadow-luxury transition-all"
              >
                {p.badge && (
                  <span className="inline-block self-start text-xs uppercase tracking-wider font-semibold text-brand-gold-ink bg-brand-gold/10 px-2.5 py-1 rounded-full mb-3">
                    {p.badge}
                  </span>
                )}
                <h3 className="font-display text-lg font-bold text-brand-navy leading-snug">
                  {p.title}
                </h3>
                <p className="text-sm text-brand-navy/70 mt-2 leading-relaxed">
                  {p.description}
                </p>
                <span className="mt-4 inline-flex items-center text-sm font-semibold text-brand-navy group-hover:text-brand-gold transition-colors">
                  {isRu ? "Читать гид" : "Read the guide"}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Service interlinks */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-navy mb-3 text-center">
            {isRu ? "Связанные услуги JetSet" : "Related JetSet services"}
          </h2>
          <p className="text-brand-navy/70 text-center mb-10 max-w-2xl mx-auto">
            {isRu
              ? "Готовитесь к вступлению Кипра в Шенген? Эти услуги помогут подготовиться заранее."
              : "Preparing for Cyprus joining Schengen? These services help you get ahead now."}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {serviceLinks.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="group flex items-start gap-4 p-6 rounded-2xl border border-brand-navy/10 bg-brand-light hover:border-brand-gold/40 transition-colors"
              >
                <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-brand-gold/10 flex items-center justify-center">
                  {s.href.includes("visa") ? (
                    <FileText className="h-5 w-5 text-brand-gold" />
                  ) : (
                    <Briefcase className="h-5 w-5 text-brand-gold" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-brand-navy">
                    {s.title}
                  </h3>
                  <p className="text-sm text-brand-navy/70 mt-1.5 leading-relaxed">
                    {s.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* In-body anchor links so the hub also passes equity to flights/hotels */}
          <div className="mt-10 p-6 rounded-xl bg-brand-light border border-brand-navy/10">
            <h3 className="font-display text-lg font-bold text-brand-navy flex items-center gap-2">
              <MapPin className="h-5 w-5 text-brand-gold" />
              {isRu ? "Планируете поездку?" : "Planning a trip?"}
            </h3>
            <p className="text-sm text-brand-navy/70 mt-2 leading-relaxed">
              {isRu ? (
                <>
                  Мы помогаем с{" "}
                  <Link
                    href={`/${locale}/aviabilety-kipr`}
                    className="text-brand-navy font-semibold underline hover:text-brand-gold"
                  >
                    авиабилетами из Кипра
                  </Link>
                  ,{" "}
                  <Link
                    href={`/${locale}/hotel-reservations`}
                    className="text-brand-navy font-semibold underline hover:text-brand-gold"
                  >
                    бронированием отелей
                  </Link>{" "}
                  и{" "}
                  <Link
                    href={`/${locale}/turisticheskoe-agentstvo-pafos`}
                    className="text-brand-navy font-semibold underline hover:text-brand-gold"
                  >
                    индивидуальными маршрутами из Пафоса
                  </Link>
                  .
                </>
              ) : (
                <>
                  We handle{" "}
                  <Link
                    href={`/${locale}/flight-tickets-cyprus`}
                    className="text-brand-navy font-semibold underline hover:text-brand-gold"
                  >
                    flights from Cyprus
                  </Link>
                  ,{" "}
                  <Link
                    href={`/${locale}/hotel-reservations`}
                    className="text-brand-navy font-semibold underline hover:text-brand-gold"
                  >
                    hotel reservations
                  </Link>{" "}
                  and{" "}
                  <Link
                    href={`/${locale}/paphos-travel-agency`}
                    className="text-brand-navy font-semibold underline hover:text-brand-gold"
                  >
                    bespoke itineraries from our Paphos office
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* What changes for residents */}
      <section className="py-16 lg:py-20 bg-brand-navy text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-8 text-center">
            {isRu ? "Что изменится после вступления" : "What will change once Cyprus joins"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex gap-3">
              <ShieldCheck className="h-6 w-6 text-brand-gold flex-shrink-0 mt-1" />
              <p className="text-sm text-white/80 leading-relaxed">
                {isRu
                  ? "Граждане ЕС: поездки между Кипром и 29 странами Шенгена без паспортного контроля на внутренних рейсах."
                  : "EU citizens: travel between Cyprus and the other Schengen countries without passport checks on internal flights."}
              </p>
            </div>
            <div className="flex gap-3">
              <Plane className="h-6 w-6 text-brand-gold flex-shrink-0 mt-1" />
              <p className="text-sm text-white/80 leading-relaxed">
                {isRu
                  ? "Граждане третьих стран: дни на Кипре будут суммироваться с днями в других странах Шенгена в лимите 90 из 180."
                  : "Non-EU visitors: days in Cyprus will count together with days in other Schengen countries towards the 90-in-180-day limit."}
              </p>
            </div>
            <div className="flex gap-3">
              <Briefcase className="h-6 w-6 text-brand-gold flex-shrink-0 mt-1" />
              <p className="text-sm text-white/80 leading-relaxed">
                {isRu
                  ? "Визы: шенгенская виза будет действовать и для Кипра вместо отдельной национальной кипрской визы."
                  : "Visas: a Schengen visa will cover Cyprus too, instead of Cyprus's separate national visa."}
              </p>
            </div>
            <div className="flex gap-3">
              <FileText className="h-6 w-6 text-brand-gold flex-shrink-0 mt-1" />
              <p className="text-sm text-white/80 leading-relaxed">
                {isRu
                  ? "Жители Кипра без гражданства ЕС: кипрский ВНЖ позволит ездить в другие страны Шенгена без визы до 90 дней в любые 180 дней."
                  : "Non-EU residents of Cyprus: a Cyprus residence permit will allow visa-free trips to other Schengen countries for up to 90 days in any 180."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTABanner />

      <ServicesCrossLinks locale={locale} include={["visa", "corporate", "flights", "hotels"]} />
    </>
  );
}
