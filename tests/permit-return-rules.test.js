/**
 * Permit rules for people who work in Cyprus, fly home and want to come back.
 *
 * The labour flights page, the seasonal staff page and both winter guides say
 * how long a worker may stay away and when a permit can be renewed. A wrong or
 * missing rule can cost a reader the job, the rules contain dates and numbers,
 * and every text is edited by hand in English and Russian. This test keeps all
 * places in step and fails if a rule goes missing.
 *
 * Rules as of 26 December 2026. When a rule or its wording changes, update
 * RULES and all texts together. After every new look at the rules, change the
 * month that readers see as well (asOf). More sources than here stand in the
 * pull request that added this file.
 *   - Absence: a temporary residence permit is cancelled if the holder does not
 *     return within three months of leaving Cyprus, even if the date on the
 *     card has not passed. "12 weeks" is our own advice: three months can be as
 *     short as 89 days. https://www.gov.cy/mip-md/en/documents/entry-in-cyprus/
 *   - Renewal: from 1 January 2027 most work permits can be renewed only
 *     online, if the employer stays the same, from 60 to 30 days before they
 *     end (companies of foreign interests: 90 to 30). Worker and employer each
 *     need a verified CY Login account, and the passport must be valid six
 *     months longer than the new permit. The department checks the papers, then
 *     the fee is paid, then the worker has seven days to sign and give
 *     biometric data in Cyprus. Nobody can say in advance when these seven days
 *     start, so a trip home after applying has to wait for this visit.
 *     Dates and steps: https://residence-documents.service.gov.cy/
 *     The start of "only online" does not stand there, but here:
 *     https://cyprus-mail.com/2026/12/23/third-country-nationals-in-cyprus-to-renew-selected-permits-online-from-january
 *   - Waiting for a card: without a valid card the payment receipt allows
 *     re-entry only with the stamp. Copy of the department's questions and
 *     answers: https://new.cy/tg/1350470024/671
 *
 * Take the point "Permit ending in January, February or March 2027?" out of
 * both guides after March 2027.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { addHeadingIds } from "../src/lib/article-headings.ts";
import { markdownToHtml } from "../src/lib/markdown.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), "utf-8");

const RULES = {
  en: {
    asOf: [/as of December 2026/],
    limit: [/within three months/],
    limitFromLeaving: [/within three months of leaving/],
    counting: [/from the day (?:you|they) (?:leave|left)/],
    absence: [/three months/, /permit is cancelled/, /even if the date on the card has not passed/],
    margin: [/no more than 12 weeks/],
    arrival: [/passport/, /valid on the day you arrive/],
    renewalDates: [
      /From 1 January 2027 most work permits/,
      /only \[?online/,
      /same employer/,
      /from 60 days before/,
      /last day to apply is 30 days before/,
    ],
    renewalVisit: [
      /After you apply, the Migration Department checks (?:your|the) papers/,
      /After the fee is paid, .+ seven days/,
      /printed payment receipt and ask for the re-entry stamp/,
      /home only after this visit/,
    ],
    beforeApplying: [/be back (?:in Cyprus )?long before the last day to apply/],
    foreignInterests: [/companies of foreign interests: from 90 days/],
    login: [/You and (?:your employer both|the employee each) need a verified CY Login account/],
    passport: [/passport must be valid for at least six months longer than the new permit/],
    receipt: [/original payment receipt with the stamp that allows re-entry/],
    noReceipt: [
      /No stamped receipt\? Do not leave Cyprus until you have the new card/,
      /re-entry permit from the Migration Department before you leave/,
      /only for serious reasons/,
      /Already at home without this receipt\? Ask your employer and the Migration Department now/,
      /If your card is still valid, come back before it ends/,
      /must still be back within three months/,
    ],
    otherGroups: [/EU Blue Card/, /permanent and long-term residents/, /citizens of other EU countries \(not Cyprus\)/],
    changeOfJob: [/contract has ended or you are changing employer/, /now if you are already at home/],
    stayLonger: [/Do the same if you must stay away longer/],
  },
  ru: {
    asOf: [/по состоянию на декабрь 2026 года/],
    limit: [/в течение трёх месяцев/],
    limitFromLeaving: [/в течение трёх месяцев после выезда/],
    counting: [/со дня выезда/],
    absence: [/(?<!правил[ео] )тр(?:ёх|и) месяц(?:ев|а)/i, /жительство аннулируют/, /даже если срок на карте ещё не истёк/],
    margin: [/не дольше чем на 12 недель/],
    arrival: [/паспорт/, /действовать в день прилёта/],
    renewalDates: [
      /С 1 января 2027 года большинство (?:работников|сотрудников), .+ могут продлить вид на жительство/,
      /только \[?онлайн/,
      /того же работодателя/,
      /не раньше чем за 60 дней/,
      /не позже чем за 30 дней до окончания срока карты/,
    ],
    renewalVisit: [
      /После подачи заявления Департамент миграции проверит (?:ваши )?документы/,
      /После оплаты сбора .+ семь дней/,
      /распечатанную квитанцию об оплате и попрос(?:ите|ить) поставить штамп для повторного въезда/,
      /домой только после этого визита/,
    ],
    beforeApplying: [/(?:вернитесь|вернуться на Кипр) задолго до последнего дня подачи/],
    foreignInterests: [/для компаний с иностранным капиталом — за 90 дней/],
    login: [/И вам, и (?:работодателю|сотруднику) нужна подтверждённая учётная запись CY Login/],
    passport: [/Паспорт должен действовать минимум на шесть месяцев дольше, чем новый вид на жительство/],
    receipt: [/оригинала? квитанции об оплате со штампом, который разрешает повторный въезд/],
    noReceipt: [
      /Нет квитанции со штампом\? Не уезжайте с Кипра, пока не получите карту/,
      /до отъезда получите в Департаменте миграции отдельное разрешение на повторный въезд/,
      /только по серьёзным причинам/,
      /Уже дома без такой квитанции\? Сразу обратитесь к работодателю и в Департамент миграции/,
      /Если ваша карта ещё действует, вернитесь до окончания её срока/,
      /Вернуться всё равно нужно в течение трёх месяцев/,
    ],
    otherGroups: [/Голубой карты ЕС/, /постоянных и долгосрочных резидентов/, /граждан других стран ЕС \(не Кипра\)/],
    changeOfJob: [/контракт закончился или вы меняете работодателя/, /если вы уже дома — прямо сейчас/],
    stayLonger: [/Сделайте это и в том случае, если вам нужно пробыть дома дольше трёх месяцев/],
  },
};

/** Sentences that the guides do not have. */
const ONE_PLACE = {
  en: {
    /** The first day to apply is 60 days before the end, so even a short trip can cover all the days to apply. */
    endsSoon: /within 60 days after you come back/,
    /** The answer may be quoted alone. */
    labourFaq10A: /check the renewal dates on this page first/,
    /** An employer may open one answer only. */
    staffFaq5A: /but first check when each employee's residence permit ends/,
    staffFaq8A: /check when each permit ends/,
    staffFaq10A: /already at home without them, plan the return before the card ends and within three months of leaving/,
    /** The texts of the permit section count its points. */
    fivePoints: /these five points/,
    lastThree: /read the next three points/,
  },
  ru: {
    endsSoon: /в течение 60 дней после него/,
    labourFaq10A: /сначала проверьте на этой странице сроки продления/,
    staffFaq5A: /но сначала проверьте, когда у каждого сотрудника заканчивается вид на жительство/,
    staffFaq8A: /проверьте, когда заканчивается его вид на жительство/,
    staffFaq10A: /уже дома без этих документов, запланируйте возвращение до окончания срока карты и в течение трёх месяцев после выезда/,
    fivePoints: /эти пять пунктов/,
    lastThree: /прочитайте три следующих пункта/,
  },
};

/** Any other number of months is a mistake. Only the passport rule has a number of its own. */
const OTHER_MONTHS = {
  en: /\b(?:one|two|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)[ -]months?\b(?! longer than the new permit)/gi,
  ru: /(?:один|одн|дв|четыр|пят|шест|сем|вос[ье]м|девят|десят|\d)[а-яё\d]*[ -]месяц[а-яё]*(?![а-яё])(?! дольше, чем новый)/gi,
};

/** The hotel in the example has to keep the rule itself: early December to mid-February is about ten weeks. */
const EXAMPLE = {
  en: {
    exampleP1: [/closes for the winter in early December/, /come back in mid-February/],
    exampleP2: [/price the February return/],
  },
  ru: {
    exampleP1: [/закрывается на зиму в начале декабря/, /вернётся в середине февраля/],
    exampleP2: [/обратные перелёты в феврале/],
  },
};

const GUIDE = {
  en: {
    file: "winter-staff-flights-cyprus-2026-2027.md",
    shortAnswer: "The Short Answer",
    booking: "When to Book Winter Departures",
    planning: "Planning the Return to Cyprus",
    permit: "Your Cyprus Permit and the Three-Month Rule",
    questions: "Quick Questions",
    /** Many hotels stay closed for longer than three months, so the reopening date alone is bad advice. */
    reopening: /reopening date\*\*, but not later than three months after you leave/,
    permitFirst: /as soon as your dates are fixed\*\*, but \[check your permit\]\(#[^)]+\) first/,
  },
  ru: {
    file: "aviabilety-domoj-s-kipra-zima-2026-2027.md",
    shortAnswer: "Коротко",
    booking: "Когда бронировать зимние вылеты",
    planning: "Как спланировать возвращение на Кипр",
    permit: "Кипрский вид на жительство и правило трёх месяцев",
    questions: "Короткие ответы",
    reopening: /открытием отеля\*\*, но вернитесь не позже чем через три месяца после отъезда/,
    permitFirst: /как только даты определены\*\*, но сначала \[проверьте вид на жительство\]\(#[^)]+\)/,
  },
};

const PAGES = {
  labourVfrPage: "src/app/[locale]/labour-vfr-flights-cyprus/page.tsx",
  seasonalStaffPage: "src/app/[locale]/seasonal-staff-travel-cyprus/page.tsx",
};

/** Two examples in both guides. Readers may copy the dates, so this test calculates them. */
const LEFT_CYPRUS = new Date("2026-11-05");
const PERMIT_ENDS = new Date("2027-04-30");

function exampleDates(locale) {
  const dayAndMonth = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "ru-RU", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  const daysAfter = (date, days) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
  // The texts leave out some of the years. A wrong year is a mistake.
  const written = (date) => `(?<!\\d)${dayAndMonth.format(date)}(?! (?!${date.getUTCFullYear()})\\d{4})`;
  const inThisOrder = (dates) => new RegExp(dates.map(written).join(".+"));
  const threeMonthsLater = new Date(LEFT_CYPRUS);
  threeMonthsLater.setUTCMonth(LEFT_CYPRUS.getUTCMonth() + 3);
  return [
    // Left Cyprus, end of the three months, 12 weeks.
    inThisOrder([LEFT_CYPRUS, threeMonthsLater, daysAfter(LEFT_CYPRUS, 12 * 7)]),
    // End of the permit, first day and last day to apply.
    inThisOrder([PERMIT_ENDS, daysAfter(PERMIT_ENDS, -60), daysAfter(PERMIT_ENDS, -30)]),
  ];
}

function assertStates(source, text, patterns) {
  assert.ok(text, `${source} is missing`);
  const missing = patterns.filter((pattern) => !pattern.test(text));
  assert.deepEqual(
    missing.map(String),
    [],
    `${source} does not say everything. If a rule or its wording has changed on purpose, update this test and both languages. Text: "${text}"`,
  );
}

/** The keys in a list of the page's code, such as const PERMIT_CHECKS = ["absence", ...]. */
function listIn(page, name) {
  return page.match(new RegExp(`const ${name}\\b[^=]*= \\[([^\\]]*)\\]`))?.[1].match(/\w+/g) ?? [];
}

/** The whole text of one permit point. The two long ones have a second paragraph. */
function pointText(point) {
  return point && [point.text, point.textP2].filter(Boolean).join(" ");
}

/** The part of an article under one "## " heading. */
function section(body, heading) {
  return body.split(/^## /m).find((part) => part.startsWith(`${heading}\n`));
}

for (const locale of ["en", "ru"]) {
  const rules = RULES[locale];
  const messages = JSON.parse(read("src", "messages", `${locale}.json`));
  const { labourVfrPage: labour, seasonalStaffPage: staff } = messages;
  const guide = GUIDE[locale];
  const guideText = read("content", "blog", guide.file);

  describe(`permit rules for the way back (${locale})`, () => {
    it("the labour page explains absence, arrival, renewal, the trip, waiting for a card and who has other rules", () => {
      const checks = labour.permitChecks ?? {};
      assertStates("permitChecks.absence, heading", checks.absence?.name, rules.limit);
      assertStates("permitChecks.absence", pointText(checks.absence), [...rules.absence, ...rules.counting, ...rules.margin]);
      assertStates("permitChecks.valid", pointText(checks.valid), rules.arrival);
      assertStates("permitChecks.renewal", pointText(checks.renewal), rules.renewalDates);
      assertStates("permitChecks.trip", pointText(checks.trip), [...rules.login, ...rules.renewalVisit, ...rules.beforeApplying]);
      assertStates("permitChecks.pending", pointText(checks.pending), [...rules.receipt, ...rules.noReceipt]);
      assertStates("permitNote", labour.permitNote, [...rules.otherGroups, ...rules.changeOfJob, ...rules.stayLonger]);
      assertStates("permitSources", labour.permitSources, rules.asOf);
    });

    it("the labour page shows every permit point and both paragraphs of the long ones", () => {
      const page = read(PAGES.labourVfrPage);
      const points = Object.entries(labour.permitChecks);
      const long = points.filter(([, point]) => point.textP2);
      assert.deepEqual(listIn(page, "PERMIT_CHECKS"), points.map(([key]) => key));
      assert.deepEqual(listIn(page, "LONG_PERMIT_CHECKS"), long.map(([key]) => key));
      assert.equal(points.length, 5);
      for (const part of ["name", "text", "textP2"]) {
        assert.ok(page.includes(`{t(\`permitChecks.\${k}.${part}\`)}`), `the page does not show permitChecks.*.${part}`);
      }
      assertStates("permitIntro", labour.permitIntro, [ONE_PLACE[locale].fivePoints]);
      assertStates("permitChecks.valid", labour.permitChecks.valid.text, [ONE_PLACE[locale].endsSoon, ONE_PLACE[locale].lastThree]);
    });

    it("the labour page answers how long a worker can stay at home", () => {
      assertStates("labourVfrPage.faq10A", labour.faq10A, [
        ...rules.absence,
        ...rules.margin,
        ...rules.otherGroups,
        ONE_PLACE[locale].endsSoon,
        ONE_PLACE[locale].labourFaq10A,
      ]);
    });

    it("the staff page tells employers how long staff can stay away, when to renew a permit and when staff can travel", () => {
      assertStates("seasonalStaffPage.faq8A", staff.faq8A, [
        ...rules.absence,
        ...rules.counting,
        ...rules.margin,
        ONE_PLACE[locale].staffFaq8A,
      ]);
      assertStates("seasonalStaffPage.faq9A", staff.faq9A, [...rules.renewalDates, ...rules.login, ...rules.beforeApplying]);
      assertStates("seasonalStaffPage.faq10A", staff.faq10A, [
        ...rules.renewalVisit,
        ...rules.receipt,
        ONE_PLACE[locale].staffFaq10A,
      ]);
    });

    it("advice to book early says to check the permit first", () => {
      const { file, booking, permitFirst } = guide;
      assertStates("seasonalStaffPage.faq5A", staff.faq5A, [ONE_PLACE[locale].staffFaq5A]);
      assertStates(`${file}, "${booking}"`, section(guideText, booking), [permitFirst]);
    });

    it("texts that speak of the way back, but do not explain the rule, name the limit and from when it counts", () => {
      // Without "of leaving", an employer could count from the day the hotel closes.
      assertStates("labourVfrPage.summaryText", labour.summaryText, rules.limitFromLeaving);
      assertStates("labourVfrPage.destinations.kathmandu.return", labour.destinations.kathmandu.return, rules.limitFromLeaving);
      assertStates("seasonalStaffPage.summaryText", staff.summaryText, rules.limitFromLeaving);
      assertStates("seasonalStaffPage.send3", staff.send3, rules.limitFromLeaving);
    });

    it("the hotel in the example keeps the three-month rule", () => {
      assertStates("seasonalStaffPage.exampleP1", staff.exampleP1, EXAMPLE[locale].exampleP1);
      assertStates("seasonalStaffPage.exampleP2", staff.exampleP2, [...EXAMPLE[locale].exampleP2, ...rules.absence.slice(0, 2)]);
    });

    it("the winter guide gives the rule in the short answer, the planning tips, its own section and the questions", () => {
      const { file, shortAnswer, planning, permit, questions, reopening } = guide;
      const { arrival, ...others } = rules;
      assertStates(`${file}, "${shortAnswer}"`, section(guideText, shortAnswer), rules.absence);
      assertStates(`${file}, "${planning}"`, section(guideText, planning), [reopening, ...arrival]);
      assertStates(`${file}, "${permit}"`, section(guideText, permit), [
        ...Object.values(others).flat(),
        ...exampleDates(locale),
      ]);
      assertStates(`${file}, "${questions}"`, section(guideText, questions), rules.absence);
    });

    it("no text names another number of months", () => {
      const texts = { labourVfrPage: JSON.stringify(labour), seasonalStaffPage: JSON.stringify(staff), [guide.file]: guideText };
      for (const [source, text] of Object.entries(texts)) {
        assert.deepEqual(text.match(OTHER_MONTHS[locale]) ?? [], [], `${source}: the limit is three months`);
      }
    });

    it("links inside the winter guide lead to a heading that exists", async () => {
      const { html, headings } = addHeadingIds(await markdownToHtml(guideText));
      const targets = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => decodeURIComponent(match[1]));
      const ids = headings.map((heading) => heading.id);
      assert.ok(targets.length > 0, `${guide.file} has no link to its section about the permit`);
      assert.deepEqual(targets.filter((target) => !ids.includes(target)), []);
    });

    for (const [namespace, file] of Object.entries(PAGES)) {
      it(`${namespace}: every question that has a text is shown on the page`, () => {
        const page = read(file);
        const shown = page.match(/const FAQS = \[([\d,\s]+)\]/)?.[1].match(/\d+/g) ?? [];
        const written = Object.keys(messages[namespace]).flatMap((key) => key.match(/^faq(\d+)Q$/)?.[1] ?? []);
        assert.deepEqual(shown.sort(), written.sort());
        assert.match(page, /FAQS\.map\(\(n\) => \(\{\s*question: t\(`faq\$\{n\}Q`\),\s*answer: t\(`faq\$\{n\}A`\)/);
      });
    }
  });
}

it("the labour page shows the permit points in their order, with title, introduction, note and sources", () => {
  const page = read(PAGES.labourVfrPage);
  // permitChecks.valid says "read the next three points", and permitChecks.trip "see the next point".
  assert.deepEqual(listIn(page, "PERMIT_CHECKS"), ["absence", "valid", "renewal", "trip", "pending"]);
  for (const key of ["permitTitle", "permitIntro", "permitNote", "permitSources"]) {
    assert.ok(page.includes(`{t("${key}")}`), `the page does not show ${key}`);
  }
});

it("the staff page shows the example and links to the permit section of the labour page", () => {
  const page = read(PAGES.seasonalStaffPage);
  for (const key of ["exampleP1", "exampleP2", "examplePermitLink"]) {
    assert.ok(page.includes(`{t("${key}")}`), `the page does not show ${key}`);
  }
  assert.match(page, /\$\{LABOUR_VFR_PATH\}#permit`/);
  assert.match(read(PAGES.labourVfrPage), /<section\s[^>]*\bid="permit"/);
});

it("no text uses the former name of the Migration Department", () => {
  const former = /Civil Registry and Migration|гражданского регистра|регистрации населения и миграции/i;
  const files = [
    "src/messages/en.json",
    "src/messages/ru.json",
    ...fs.readdirSync(path.join(ROOT, "content", "blog")).map((name) => `content/blog/${name}`),
  ];
  assert.deepEqual(files.filter((file) => former.test(read(file))), []);
});
