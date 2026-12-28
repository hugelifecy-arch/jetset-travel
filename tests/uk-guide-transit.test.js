/**
 * Changing planes in the UK: the rules in the UK guide, English and Russian.
 *
 * These rules are detailed and edited by hand in two languages; this test keeps
 * them complete and in step.
 *
 * Rules as of 28 December 2026. When a rule changes, update RULES and both
 * guides together.
 *   - Who always passes border control:
 *     https://www.gov.uk/check-uk-visa/y/cyprus/no/transit/somewhere_else and
 *     https://www.gov.uk/check-uk-visa/y/cyprus/no/transit/republic_of_ireland
 *   - Airports with airside transfer (Heathrow, Manchester), same-day flight:
 *     https://www.gov.uk/government/publications/document-checks-and-charges-for-carriers/charging-procedures-a-guide-for-carriers-accessible-version
 *   - ETA not needed airside: https://www.gov.uk/eta/when-not-need-eta
 *   - Nationalities that need a visa even airside, and the exemption for a
 *     common format residence permit issued by an EEA state: Immigration
 *     (Passenger Transit Visa) Order 2014, Schedule 1 and article 4(1)(j),
 *     https://www.legislation.gov.uk/uksi/2014/2702
 *   - The rules as airlines read them (updated 3 August 2026): conditions for
 *     every visa national who stays airside without a visa, and the permit:
 *     https://www.gov.uk/government/publications/uk-visa-requirements-list-for-carriers/uk-visa-requirements-for-international-carriers
 *   - The same permit when passing border control, and the time limit:
 *     https://www.gov.uk/government/publications/transit-guidance/transit-caseworker-guidance-accessible
 *     (Annex A). The scheme returns to the Immigration Rules on 4 January 2027
 *     with the same wording for the permit.
 *   - Cyprus cards in that format, all titled "Residence Permit":
 *     http://data.europa.eu/eli/C/2025/3595/oj
 *   - Transit visas: fees, appointment, more than 48 hours, Ireland:
 *     https://www.gov.uk/transit-visa (all chapters)
 *   - Visa centres: https://www.gov.uk/find-a-visa-application-centre
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getPublishedPosts } from "../src/lib/blog.ts";
import { slugifyHeading } from "../src/lib/article-headings.ts";

const GUIDES = {
  en: { slug: "uk-eta-cyprus-residents", section: "Changing Planes in the UK" },
  ru: { slug: "eta-velikobritaniya-dlya-zhitelej-kipra", section: "Пересадка в Великобритании" },
};

/** Parts of the transit section, each with its rule. */
const RULES = {
  en: {
    "the date of the rules": /as of December 2026/,
    "always border control: bags": /^- You have to collect your bags and check them in again\. This is usual when you booked the two flights separately\.$/m,
    "always border control: leaving the building": /^- You leave the main airport building, for example to change airport\.$/m,
    "always border control: overnight, both halves": /^- Your next flight leaves on another calendar day and there is nowhere to stay overnight in the airport\.$/m,
    "always border control: Ireland": /^- You fly on to Ireland\.$/m,
    "only Heathrow and Manchester": /\[names only Heathrow and Manchester\]\(https:\/\/www\.gov\.uk\/[^)]+#direct-airside-transit-without-visa-scheme\)/,
    "ETA passports": /You need an ETA if you go through passport control\. If you stay airside, \[you do not need one\]\(https:\/\/www\.gov\.uk\/eta\/when-not-need-eta\), but carry proof of your onward flight\./,
    "visa passports through border control": /If you go through passport control, for example at London Gatwick, you need a visa to change planes\. If you stay airside at Heathrow or Manchester, it depends on your nationality\./,
    "visa passports airside: the four exceptions": /Citizens of Ukraine, Armenia, Kazakhstan and the Philippines do not need one if they have a confirmed onward flight on the same day from the same airport and the documents for their destination\./,
    "visa passports airside: the others": /Citizens of the other countries \[named above\]\(#[^)]+\), for example Russia and India, normally need a transit visa\./,
    "permit card: usually, valid, by its title": /With a Cyprus plastic card titled "Residence Permit" that is still valid, you can usually change planes in the UK without a UK visa/,
    "permit card: not for a visit": /This exception is only for changing planes, not for a visit, and all of these must be true:/,
    "permit card: both time limits": /^- You have a confirmed onward flight that leaves on the same day if you stay airside, or before midnight on the day after you arrive if you go through passport control\.$/m,
    "permit card: papers for the destination": /^- You have the documents you need for your destination\.$/m,
    "permit card: not to Ireland": /^- You do not fly on to Ireland\.$/m,
    "permit card: the name in the UK rules": /\[visa rules for airlines\]\(https:\/\/www\.gov\.uk\/[^)]+#airside-transit-where-available\): "common format residence permit issued by an EEA state"\./,
    "permit card: what does not count": /An expired card or a renewal receipt does not count\./,
    "permit card: cards that are not covered": /titled "Residence Card".*temporary protection, do not rely on this exception\. .*you can apply for a transit visa before you travel\./,
    "who decides": /the airline decides whether you can board\. .*At passport control, a UK border officer has the final say\./,
    "the official tool": /\[Check if you need a UK visa\]\(https:\/\/www\.gov\.uk\/check-uk-visa\) tool and choose "Transit"/,
    "transit visa: fees and time": /\[transit visa\]\(https:\/\/www\.gov\.uk\/transit-visa\) costs £41\.50 if you stay airside and £74\.50 if you go through passport control\. You apply online and go to an appointment at a visa centre\. The decision usually comes within 3 weeks\./,
    "visitor visa instead: more than 48 hours or on to Ireland": /If you stay in the UK for more than 48 hours or fly on to Ireland, you usually need a Standard Visitor visa instead\./,
    "transit visa: not with a visitor visa": /already have a valid Standard Visitor visa, you do not need a transit visa/,
  },
  ru: {
    "the date of the rules": /на декабрь 2026 года/,
    "always border control: bags": /^- Нужно получить багаж и сдать его заново\. Обычно так бывает, если рейсы куплены отдельными билетами\.$/m,
    "always border control: leaving the building": /^- Вы выходите из основного здания аэропорта, например чтобы переехать в другой аэропорт\.$/m,
    "always border control: overnight, both halves": /^- Следующий рейс вылетает в другой календарный день, а переночевать в аэропорту негде\.$/m,
    "always border control: Ireland": /^- Вы летите дальше в Ирландию\.$/m,
    "only Heathrow and Manchester": /\[называет только Хитроу и Манчестер\]\(https:\/\/www\.gov\.uk\/[^)]+#direct-airside-transit-without-visa-scheme\)/,
    "ETA passports": /Если вы проходите паспортный контроль, нужно разрешение ETA\. Если остаётесь в транзитной зоне, \[оно не требуется\]\(https:\/\/www\.gov\.uk\/eta\/when-not-need-eta\), но возьмите с собой билет на следующий рейс\./,
    "visa passports through border control": /Если вы проходите паспортный контроль, например в лондонском Гатвике, для пересадки нужна виза\. Если остаётесь в транзитной зоне Хитроу или Манчестера, всё зависит от гражданства\./,
    "visa passports airside: the four exceptions": /Гражданам Украины, Армении, Казахстана и Филиппин виза не нужна, если у них есть подтверждённая бронь на рейс в тот же день из того же аэропорта и документы для страны назначения\./,
    "visa passports airside: the others": /Гражданам остальных \[перечисленных выше стран\]\(#[^)]+\), например России и Беларуси, обычно нужна транзитная виза\./,
    "permit card: usually, valid, by its title": /С действующим видом на жительство Кипра \(пластиковая карта с надписью «Residence Permit»\) и паспортом любой из этих стран обычно можно сделать пересадку в Великобритании без британской визы/,
    "permit card: not for a visit": /Это исключение действует только для пересадки, не для визита, и только если выполнены все условия:/,
    "permit card: both time limits": /^- У вас подтверждена бронь на следующий рейс, и он вылетает в тот же день, если вы остаётесь в транзитной зоне, или не позже чем на следующий день после прилёта, если проходите паспортный контроль\.$/m,
    "permit card: papers for the destination": /^- У вас есть документы, нужные для страны назначения\.$/m,
    "permit card: not to Ireland": /^- Вы летите дальше не в Ирландию\.$/m,
    "permit card: the name in the UK rules": /\[британских визовых правилах для авиакомпаний\]\(https:\/\/www\.gov\.uk\/[^)]+#airside-transit-where-available\): «common format residence permit issued by an EEA state»\./,
    "permit card: what does not count": /Просроченная карта или квитанция о продлении не подходит\./,
    "permit card: cards that are not covered": /написано «Residence Card».*временная защита, не рассчитывайте на это исключение\. .*до поездки можно подать заявку на транзитную визу\./,
    "who decides": /именно перевозчик решает, пустить ли вас на рейс\. .*На паспортном контроле последнее слово за британским пограничником\./,
    "the official tool": /\[Check if you need a UK visa\]\(https:\/\/www\.gov\.uk\/check-uk-visa\): выберите в нём «Transit»/,
    "transit visa: fees and time": /\[Транзитная виза\]\(https:\/\/www\.gov\.uk\/transit-visa\) стоит £41,50, если вы остаётесь в транзитной зоне, и £74,50, если проходите паспортный контроль\. Заявка подаётся онлайн, затем нужно прийти на приём в визовый центр\. Решение обычно приходит в течение 3 недель\./,
    "visitor visa instead: more than 48 hours or on to Ireland": /Если вы остаётесь в Великобритании больше чем на 48 часов или летите дальше в Ирландию, вместо транзитной обычно нужна стандартная гостевая виза\./,
    "transit visa: not with a visitor visa": /уже есть действующая стандартная гостевая виза, транзитная не нужна/,
  },
};

/** Sentences elsewhere in the guide that must not contradict the section. */
const ELSEWHERE = {
  en: {
    "first answer: the visitor visa is for visits": /^- \*\*Russian, Ukrainian, Indian, Filipino and many other non-EU passports:\*\* to visit the UK you need a Standard Visitor visa instead, .* If you only change planes, \[other rules apply\]\(#changing-planes-in-the-uk\)\.$/m,
    "by passport: the permit does not help for a visit": /you need a Standard Visitor visa to visit the UK\. .*A residence permit from Cyprus or another EU country is not among them, but it can help if you \[only change planes\]\(#changing-planes-in-the-uk\)\./,
    "question about the permit": /To visit the UK you need a Standard Visitor visa\. .* If you only \[change planes in the UK\]\(#changing-planes-in-the-uk\), the permit can be enough\./,
    "checklist": /^5\. If you connect through the UK, ask the airline whether you go through passport control there\. If your passport needs a UK visa, \[check the transit rules\]\(#changing-planes-in-the-uk\) too: you may need a transit visa either way\.$/m,
    "visa centre": /^3\. .*On GOV\.UK's \[list of visa application centres\]\(https:\/\/www\.gov\.uk\/find-a-visa-application-centre\), choose "Cyprus \(South\)"\.$/m,
    "return or onward journey": /pay for the trip and for your return or onward journey/,
  },
  ru: {
    "first answer: the visitor visa is for visits": /^- \*\*Паспорт России, Украины, Беларуси, Казахстана и многих других стран вне ЕС:\*\* для визита нужна стандартная гостевая виза \(Standard Visitor\), .* Если у вас только пересадка, \[правила другие\]\(#пересадка-в-великобритании\)\.$/m,
    "by passport: the permit does not help for a visit": /для визита вам нужна стандартная гостевая виза\. .*Вида на жительство Кипра или другой страны ЕС среди них нет, но он может помочь, если у вас в Великобритании \[только пересадка\]\(#пересадка-в-великобритании\)\./,
    "question about the permit": /Для визита вам нужна стандартная гостевая виза\. .* Если у вас только \[пересадка в Великобритании\]\(#пересадка-в-великобритании\), вида на жительство может быть достаточно\./,
    "checklist": /^5\. Если летите с пересадкой в Великобритании, уточните у авиакомпании, придётся ли проходить там паспортный контроль\. Если с вашим паспортом нужна британская виза, \[проверьте и правила пересадки\]\(#пересадка-в-великобритании\): транзитная виза может понадобиться и без паспортного контроля\.$/m,
    "visa centre": /^3\. .*В \[списке визовых центров\]\(https:\/\/www\.gov\.uk\/find-a-visa-application-centre\) на GOV\.UK выберите «Cyprus \(South\)»\.$/m,
    "return or onward journey": /оплатить поездку и дорогу обратно или дальше, в другую страну/,
  },
};

const OLDER_WORDING = {
  en: [/normally the case when you have to collect your bags/i, /transit has its own rules/i, /has an entry for Cyprus/],
  ru: [/Обычно так бывает, когда нужно получить багаж/, /для транзита действуют отдельные правила/, /есть запись для Кипра/, /обратную дорогу/, /Оформите ETA на каждого/],
};

const content = (locale) =>
  getPublishedPosts(locale).find((post) => post.frontmatter.slug === GUIDES[locale].slug).content;

function transitSection(locale) {
  const text = content(locale);
  const start = text.indexOf(`\n## ${GUIDES[locale].section}\n`);
  assert.notEqual(start, -1, `no section "${GUIDES[locale].section}"`);
  return text.slice(start + 1, text.indexOf("\n## ", start + 4));
}

for (const locale of ["en", "ru"]) {
  describe(`UK guide: changing planes (${locale})`, () => {
    for (const [name, pattern] of Object.entries(RULES[locale])) {
      it(name, () => assert.match(transitSection(locale), pattern));
    }
  });

  describe(`UK guide: the rest agrees with it (${locale})`, () => {
    for (const [name, pattern] of Object.entries(ELSEWHERE[locale])) {
      it(name, () => assert.match(content(locale), pattern));
    }

    it("older wording does not return", () => {
      for (const pattern of OLDER_WORDING[locale]) assert.doesNotMatch(content(locale), pattern);
    });

    it("every link inside the page leads to a heading", () => {
      const text = content(locale);
      const headings = new Set([...text.matchAll(/^#{2,6} (.+)$/gm)].map((m) => slugifyHeading(m[1])));
      const links = [...text.matchAll(/\]\(#([^)]+)\)/g)].map((m) => decodeURIComponent(m[1]));
      assert.ok(links.length >= 5, `only ${links.length} links inside the page`);
      for (const link of links) assert.ok(headings.has(link), `no heading for #${link}`);
    });
  });
}

describe("UK guide: both languages hold the same rules", () => {
  it("the tests cover the same points", () => {
    assert.deepEqual(Object.keys(RULES.en).sort(), Object.keys(RULES.ru).sort());
    assert.deepEqual(Object.keys(ELSEWHERE.en).sort(), Object.keys(ELSEWHERE.ru).sort());
  });

  it("the same number of list points and official links", () => {
    const shape = (locale) => {
      const text = transitSection(locale);
      return {
        points: text.match(/^- /gm)?.length ?? 0,
        links: [...text.matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]).sort(),
      };
    };
    assert.deepEqual(shape("en"), shape("ru"));
    assert.equal(shape("en").points, 7);
  });
});
