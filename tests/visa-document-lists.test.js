/**
 * Document lists and entry questions on the visa services page.
 *
 * The page shows one list per destination: UK, USA, then the list for Schengen
 * and most other destinations. Each country asks for different papers, the
 * rules contain dates and numbers, and the texts are edited by hand in English
 * and Russian. This test keeps the two languages in step and fails if a rule
 * goes missing, a list disappears or a corrected statement comes back.
 *
 * Rules as of 28 December 2026. When a rule or its wording changes, update
 * RULES and both message files together. After every new look at the rules,
 * change the month that readers see as well (asOf).
 *   UK, Standard Visitor visa
 *   - Papers, translations, children, papers that are "less useful":
 *     https://www.gov.uk/government/publications/visitor-visa-guide-to-supporting-documents/guide-to-supporting-documents-visiting-the-uk
 *     It names no number of months for bank statements and no minimum amount.
 *   - "You should not book your travel until you get a decision":
 *     https://www.gov.uk/guidance/visa-processing-times-applications-outside-the-uk
 *   - Appointment in person, fee: https://www.gov.uk/standard-visitor
 *   - ETA, fee, second passports: https://www.gov.uk/eta and
 *     https://www.gov.uk/eta/when-not-need-eta
 *   - Nationalities that need a visa:
 *     https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-visitor-visa-national-list
 *   USA, B1/B2 visa
 *   - Papers: https://cy.usembassy.gov/tourism-and-business-visas/ (refuses
 *     automated reading; seen as a search extract). The embassy asks for a
 *     passport valid six months longer than the stay. That Cypriot passports
 *     are exempt is a rule for entry to the USA, not for the application.
 *   - Children under 14, languages of the interview:
 *     https://cy.usembassy.gov/important-visa-information/ (also seen as a
 *     search extract only)
 *   - The applicant signs the DS-160: 22 CFR 41.103.
 *   - No official source gives a number of weeks for a US visa.
 *   - Countries whose citizens usually get no visitor visa, or only against a
 *     bond: Federal Register, 19 December 2025 (2025-23570) and 3 August 2026
 *     (2026-15726). The lists change, so the page names none of these
 *     countries. It does say that Cypriot passports are not affected: check
 *     this first after every change of the lists.
 *   - ESTA: https://www.dhs.gov/visa-waiver-program (members) and
 *     https://www.cbp.gov/travel/international-visitors/visa-waiver-program/visa-waiver-program-improvement-and-terrorist-travel-prevention-act-faq
 *     (who cannot use it).
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPublishedPosts } from "../src/lib/blog.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), "utf-8");
const page = read("src", "app", "[locale]", "visa-services", "page.tsx").replace(/\/\*[\s\S]*?\*\//g, "");

/** The points of the UK and US lists, in the order the page shows them. */
const POINTS = {
  uk: ["passport", "residence", "work", "money", "plan", "sponsor", "translation", "children"],
  us: ["passport", "ds160", "fee", "photo", "residence", "ties", "children"],
};

const RULES = {
  en: {
    asOf: [/as of December 2026/],
    uk: {
      title: [/^UK Standard Visitor visa$/],
      intro: [/^Only if your passport needs a visa/, /Cypriot and other EU citizens usually need just an ETA/, /see the questions below/, /passport is always required; the other papers depend on your situation/],
      passport: [/valid for your whole stay/, /copies of old passports/, /if you have them/],
      residence: [/^Cyprus residence permit/, /if you are not a Cypriot citizen/],
      work: [/headed paper/, /role, salary, length of employment/, /enrolment and leave of absence/, /business registration papers or recent invoices/],
      money: [/^Recent bank statements/, /where the money comes from/],
      plan: [/dates/, /where you will stay/, /what the trip will cost/, /an invitation if you have one/, /for a business event, the organiser's letter/],
      sponsor: [/someone else pays for the trip or you stay at their home/, /what they provide/, /proof of their funds and of your relationship \(family, friend or employer\)/, /if they live in the UK, proof that they are there legally/],
      translation: [/full translation/, /not in English or Welsh/, /Greek or Russian/, /it is accurate/, /date/, /full name, signature and contact details/],
      children: [/under 18/, /birth certificate or adoption papers/, /photo page of a parent's passport/, /without a parent or guardian/, /signed letter of consent from a parent or guardian/, /who looks after them in the UK/],
      note: [/GOV\.UK says/, /hotel bookings, flight bookings \(unless you are in transit\) and travel insurance are less useful as evidence/, /not to book travel until you have a decision/],
    },
    us: {
      title: [/^US B1\/B2 visa$/],
      intro: [/^For Cypriot citizens/, /cannot travel with an ESTA/, /interview at the US Embassy in Nicosia/, /English, Greek or Turkish/],
      passport: [/at least six months after your planned stay/],
      ds160: [/^Printed DS-160 confirmation page/, /one for each traveller/],
      fee: [/^Receipt for the visa application fee/, /we also advise you to bring your appointment confirmation/],
      photo: [/^One printed photo/, /US rules/, /no more than six months old/, /two for children under 14/],
      residence: [/^Cyprus residence permit/, /if you do not have a Cypriot passport/],
      ties: [/the officer may ask for/, /work, business or studies/, /family or home in Cyprus/, /reason for the trip/, /who pays/],
      children: [/^Children under 14 must come to the interview too/, /birth certificate, translated into English and notarised/, /parents' passports/, /if only one parent comes/, /notarised letter of consent in English from the other parent/, /photo ID/],
      note: [/not to buy tickets until you have the visa/, /citizens of some countries usually get no US visitor visa/, /pay a large deposit \(a visa bond\)/, /travel on a Cypriot passport, these restrictions do not affect you/, /tell us which passport you hold before you pay the fee/],
    },
    checklistSubtitle: [/Each country asks for different papers/, /before you pay for flights, a hotel or insurance/],
    checklistNote: [/general lists/, /personal list for your nationality and trip/, /authorities of the country you want to visit decide which papers they accept/],
    checklistPrivacy: [/do not send passport copies, bank statements/, /first message or through the website forms/, /how to send them safely/, /office in Paphos/],
    step3Desc: [/help you fill in the application form/, /You check the answers and sign the form yourself/],
    step4Desc: [/fingerprints or an interview/, /UK, US and Schengen visas/, /in person/],
    step5Desc: [/^We monitor your application status/, /If your visa is approved, we help you collect your passport with the visa in it\./, /If it is an electronic visa, like the UK eVisa, we help you check it online\./, /ready to travel\.$/],
    usVisaDesc: [/prepare documents for the interview/, /depends mainly on the next available interview date/, /extra checks/],
    usTime: [/^Depends on the interview date$/],
    disclaimer: [/decisions are made solely by the authorities of the country you apply to/, /UK Visas and Immigration/, /We do not guarantee visa approval/],
    faq7Q: [/^Can I use ESTA with a Cypriot passport\?$/],
    faq7A: [
      /^No\. Cyprus is not in the US Visa Waiver Program/,
      /Cypriot citizens need a B1\/B2 visa/,
      /such as Greece or the UK, you can usually apply for ESTA with that passport and travel on it for up to 90 days/,
      /Some people need a visa even then/,
      /Iran, Iraq, Syria, Sudan, Libya, Somalia, Yemen or North Korea since 1 March 2011/,
      /Cuba since 12 January 2021/,
      /also a citizen of Iran, Iraq, Syria, Sudan, North Korea or Cuba/,
    ],
    faq6Q: [/^Do I need an ETA or a visa for the UK\?$/],
    faq6A: [
      /^It depends on the passport you travel on and on the reason for your trip/,
      /For a visit, a Cyprus residence permit does not change the answer/,
      /Cypriot and other EU citizens usually need an ETA for visits of up to 6 months/,
      /British and Irish citizens need neither an ETA nor a visa/,
      /cannot get an ETA, even if they also hold a Cypriot passport/,
      /they normally need a valid British or Irish passport/,
      /for each traveller, children included/,
      /settled or pre-settled status do not need an ETA/,
      /costs £135 for up to 6 months\./,
      /Russia, Ukraine, India, the Philippines, Nepal, Sri Lanka, Lebanon and many other countries need a Standard Visitor visa/,
    ],
  },
  ru: {
    asOf: [/по состоянию на декабрь 2026 года/],
    uk: {
      title: [/^Великобритания: гостевая виза \(Standard Visitor\)$/],
      intro: [/^Только если с вашим паспортом нужна виза/, /гражданам Кипра и других стран ЕС обычно достаточно ETA/, /в вопросах ниже/, /Паспорт нужен всегда, остальные документы — в зависимости от вашей ситуации/],
      passport: [/на весь срок поездки/, /копии старых паспортов/, /если они есть/],
      residence: [/^Вид на жительство на Кипре/, /если вы не гражданин Кипра/],
      work: [/на фирменном бланке/, /должность, зарплата, стаж/, /что вы там учитесь и вас отпускают на время поездки/, /регистрации бизнеса или недавние счета/],
      money: [/^Недавние банковские выписки/, /откуда поступили деньги/],
      plan: [/даты/, /где вы остановитесь/, /сколько будет стоить поездка/, /приглашение, если оно есть/, /для делового мероприятия — письмо организатора/],
      sponsor: [/кто-то другой оплачивает поездку или принимает вас у себя дома/, /что именно он берёт на себя/, /подтверждение его средств и того, кто он вам \(родственник, друг, работодатель\)/, /если он живёт в Великобритании, — подтверждение, что он находится там законно/],
      translation: [/^Полный перевод/, /не на английском и не на валлийском языке/, /греческом или русском/, /перевод точен/, /с датой, именем, фамилией, подписью и контактами переводчика/],
      children: [/до 18 лет/, /свидетельство о рождении или документы об усыновлении/, /страницы с фотографией из паспорта родителя/, /без родителей или опекуна/, /подписанное родителем или опекуном согласие/, /кто будет заботиться о нём в Великобритании/],
      note: [/На GOV\.UK сказано/, /бронь отеля, авиабилеты \(если это не транзит\) и туристическая страховка менее полезны как доказательства/, /не бронировать поездку, пока нет решения/],
    },
    us: {
      title: [/^США: виза B1\/B2$/],
      intro: [/^Для граждан Кипра/, /не может поехать по ESTA/, /Собеседование в посольстве США в Никосии/, /английском, греческом или турецком/],
      passport: [/не менее шести месяцев после окончания поездки/],
      ds160: [/^Распечатанная страница подтверждения анкеты DS-160/, /отдельная для каждого путешественника/],
      fee: [/^Квитанция об оплате визового сбора/, /советуем взять с собой и подтверждение записи на собеседование/],
      photo: [/^Одна напечатанная фотография/, /по требованиям США/, /не старше шести месяцев/, /детям до 14 лет нужны две/],
      residence: [/^Вид на жительство на Кипре/, /если у вас нет паспорта Кипра/],
      ties: [/может попросить консул/, /работе, бизнесе или учёбе/, /семье или жилье на Кипре/, /цели поездки/, /кто её оплачивает/],
      children: [/^Дети до 14 лет тоже должны прийти на собеседование/, /свидетельство о рождении, переведённое на английский и заверенное нотариально/, /паспорта родителей/, /только один из родителей/, /нотариально заверенное согласие второго на английском языке/, /удостоверения личности с фотографией/],
      note: [/не покупать билеты, пока виза не получена/, /США обычно не выдают визы B1\/B2 гражданам некоторых стран/, /крупный залог \(visa bond\)/, /едете с паспортом Кипра, эти ограничения вас не касаются/, /до оплаты сбора сообщите нам, какое у вас гражданство/],
    },
    checklistSubtitle: [/Каждая страна требует свои документы/, /прежде чем платить за билеты, отель или страховку/],
    checklistNote: [/общие списки/, /персональный список для вашего гражданства и поездки/, /решают власти страны, куда вы подаёте заявление/],
    checklistPrivacy: [/не присылайте копии паспорта, банковские выписки/, /в первом сообщении или через формы на сайте/, /как передать их безопасно/, /офис в Пафосе/],
    step3Desc: [/помогаем заполнить анкету/, /Проверяете ответы и подписываете анкету вы сами/],
    step4Desc: [/отпечатки пальцев или собеседование/, /Великобританию, США и страны Шенгена/, /лично/],
    step5Desc: [/^Мы отслеживаем статус вашего заявления/, /Если визу одобрили, мы помогаем забрать паспорт с визой\./, /Если виза электронная, как британская eVisa, помогаем проверить её онлайн\./, /готовы к поездке\.$/],
    usVisaDesc: [/подготовкой документов к собеседованию/, /зависит в основном от ближайшей свободной даты собеседования/, /дополнительных проверок/],
    usTime: [/^Зависит от даты собеседования$/],
    disclaimer: [/решения о выдаче виз принимают исключительно власти страны, куда вы подаёте заявление/, /UK Visas and Immigration/, /Мы не гарантируем одобрение визы/],
    faq7Q: [/^Можно ли поехать в США по ESTA с паспортом Кипра\?$/],
    faq7A: [
      /^Нет\. Кипр не входит в американскую программу безвизового въезда/,
      /гражданам Кипра .*нужна виза B1\/B2/,
      /например Греции или Великобритании, обычно можно оформить ESTA по паспорту этой страны и поехать по нему на срок до 90 дней/,
      /некоторым и в этом случае нужна виза/,
      /с 1 марта 2011 года .*Иране, Ираке, Сирии, Судане, Ливии, Сомали, Йемене или Северной Корее/,
      /с 12 января 2021 года — на Кубе/,
      /гражданство Ирана, Ирака, Сирии, Судана, Северной Кореи или Кубы/,
    ],
    faq6Q: [/^Что нужно для поездки в Великобританию: ETA или виза\?$/],
    faq6A: [
      /^Это зависит от паспорта, с которым вы едете, и от цели поездки/,
      /как турист, в гости или по делам, вид на жительство на Кипре ничего не меняет/,
      /Гражданам Кипра и других стран ЕС для поездок на срок до 6 месяцев обычно нужно разрешение ETA/,
      /Гражданам Великобритании и Ирландии не нужны ни ETA, ни виза/,
      /ETA им не выдают, даже если у них есть и паспорт Кипра/,
      /обычно нужен действующий британский или ирландский паспорт/,
      /settled или pre-settled, разрешение ETA не нужно/,
      /на каждого человека, включая детей/,
      /на срок до 6 месяцев она стоит £135/,
      /Гражданам России, Украины, Индии, Филиппин, Непала, Шри-Ланки, Ливана и многих других стран нужна гостевая виза \(Standard Visitor\)/,
    ],
  },
};

/** Fees that readers see here and in the UK guide: the two must not disagree. */
const UK_FEES = { eta: "£20", visitor: "£135" };
const UK_GUIDE = { en: "uk-eta-cyprus-residents", ru: "eta-velikobritaniya-dlya-zhitelej-kipra" };

/** The list for Schengen and most other destinations: it stays word for word. */
const GENERAL_LIST = {
  en: {
    title: "Schengen visa and most other destinations",
    points: [
      "Valid passport (6+ months validity)",
      "Passport-sized photographs (recent)",
      "Completed visa application form",
      "Travel insurance certificate",
      "Flight reservation confirmation",
      "Hotel booking or accommodation proof",
      "Bank statements (last 3–6 months)",
      "Employment letter or business registration",
      "Invitation letter (if applicable)",
      "Previous visa copies (if applicable)",
    ],
  },
  ru: {
    title: "Шенгенская виза и большинство других направлений",
    points: [
      "Действующий паспорт (срок действия 6+ месяцев)",
      "Фотографии паспортного формата (недавние)",
      "Заполненная визовая анкета",
      "Сертификат туристического страхования",
      "Подтверждение бронирования авиабилетов",
      "Бронирование отеля или подтверждение проживания",
      "Выписки с банковского счёта (за последние 3–6 месяцев)",
      "Справка с работы или регистрация бизнеса",
      "Приглашение (при необходимости)",
      "Копии предыдущих виз (при наличии)",
    ],
  },
};

/** Statements that were on the page and are wrong or have no official source. */
const NOT_ANY_MORE = {
  en: [/3–6 weeks/, /fills out application forms on your behalf/, /Prepare these documents before your visa consultation/, /solely by the respective embassy or consulate/, /we coordinate visa collection/],
  ru: [/3–6 недель/, /заполняет анкеты от вашего имени/, /Подготовьте эти документы перед консультацией/, /исключительно соответствующим посольством или консульством/, /координируем получение визы/],
};

/** Papers that GOV.UK calls less useful and that the UK list must not ask for. */
const LESS_USEFUL = { en: /insurance|flight|ticket|hotel/i, ru: /страхов|билет|рейс|отел/i };

/** The source text of `const <name> = [ ... ]` in the page file. */
function arrayLiteral(name) {
  const start = page.indexOf(`const ${name} = [`);
  assert.notEqual(start, -1, `const ${name} not found in the visa page`);
  return page.slice(start, start + page.slice(start).search(/\n *\](?: as const)?;/));
}

const quoted = (src) => [...src.matchAll(/"([A-Za-z0-9]+)"/g)].map((m) => m[1]);

describe("visa services page: how the lists are shown", () => {
  it("the UK list comes first, the US list second", () => {
    const lists = arrayLiteral("COUNTRY_LISTS");
    assert.deepEqual([...lists.matchAll(/key: "([a-z]+)"/g)].map((m) => m[1]), ["uk", "us"]);
    for (const [country, points] of Object.entries(POINTS)) {
      const own = lists.slice(lists.indexOf(`key: "${country}"`)).split("points: [")[1].split("]")[0];
      assert.deepEqual(quoted(own), points, `points of the ${country} list`);
    }
  });

  it("the list for Schengen and other destinations comes after them, with all ten points", () => {
    const country = page.indexOf("COUNTRY_LISTS.map(");
    const general = page.indexOf('t("checklistOtherTitle")');
    assert.ok(country !== -1 && general > country, "the UK and US lists must stand above the general list");
    assert.deepEqual(quoted(arrayLiteral("documents")), Array.from({ length: 10 }, (_, i) => `doc${i + 1}`));
    assert.ok(page.indexOf("items={documents}") > general, "the ten points must stand under their heading");
  });

  it("each country list shows its introduction, its points, its note and its official source", () => {
    for (const part of ["title", "intro", "note", "source"]) {
      assert.ok(page.includes("t(`checklists.${key}." + part + "`)"), `checklists.<country>.${part} is not shown`);
    }
    assert.ok(page.includes("t(`checklists.${key}.points.${point}`)"), "the points are not shown");
    assert.match(page, /https:\/\/www\.gov\.uk\/standard-visitor"/);
    assert.match(page, /https:\/\/cy\.usembassy\.gov\/tourism-and-business-visas\/"/);
  });

  it("the official source is a link", () => {
    assert.match(page, /<a\s[^>]*href=\{href\}[^>]*>\s*\{t\(`checklists\.\$\{key\}\.source`\)\}/);
  });

  it("the page shows the date of the lists, how to send documents and the disclaimer", () => {
    for (const key of ["checklistSubtitle", "checklistNote", "checklistPrivacy", "disclaimer"]) {
      assert.ok(page.includes(`{t("${key}")}`), `${key} is not shown`);
    }
  });

  it("the questions about ESTA and the UK come first", () => {
    assert.deepEqual(quoted(arrayLiteral("faqs")), [6, 7, 2, 3, 4, 5, 1].flatMap((n) => [`faq${n}Q`, `faq${n}A`]));
  });
});

for (const [locale, rules] of Object.entries(RULES)) {
  const file = `src/messages/${locale}.json`;
  const { visaPage } = JSON.parse(read("src", "messages", `${locale}.json`));
  const all = JSON.stringify(visaPage);

  const check = (name, text, patterns) => {
    assert.equal(typeof text, "string", `${file}, visaPage.${name} is missing`);
    const missing = patterns.filter((pattern) => !pattern.test(text));
    assert.ok(
      missing.length === 0,
      `${file}, visaPage.${name}: ${missing.join(", ")} not found in "${text}". ` +
        "If the rule or its wording has changed on purpose, update this test and both languages.",
    );
  };

  describe(`visa services page: document rules (${locale})`, () => {
    for (const [country, points] of Object.entries(POINTS)) {
      const list = visaPage.checklists?.[country];

      it(`the ${country} list has exactly the expected points, each with its rule`, () => {
        assert.deepEqual(Object.keys(list?.points ?? {}), points);
        for (const point of points) check(`checklists.${country}.points.${point}`, list.points[point], rules[country][point]);
      });

      for (const part of ["title", "intro", "note"]) {
        it(`the ${country} list has the complete ${part}`, () => {
          check(`checklists.${country}.${part}`, list?.[part], rules[country][part]);
        });
      }
    }

    for (const [name, patterns] of Object.entries(rules)) {
      if (!Array.isArray(patterns) || name === "asOf") continue;
      it(`${name} gives the complete rule`, () => check(name, visaPage[name], patterns));
    }

    it("the UK list asks for none of the papers that GOV.UK calls less useful", () => {
      for (const [point, text] of Object.entries(visaPage.checklists?.uk?.points ?? { missing: "hotel отель" })) {
        assert.doesNotMatch(text, LESS_USEFUL[locale], `checklists.uk.points.${point}`);
      }
    });

    it("the UK list invents no number of months and no amount for bank statements", () => {
      assert.doesNotMatch(visaPage.checklists?.uk?.points.money ?? "0", /\d|€|£|month|месяц/i);
    });

    it("the answer about business visas keeps the countries apart", () => {
      const [uk, ...others] = visaPage.faq2A.split(/(?<=\.)\s+/).filter((s) => /UK|Великобритани|US visa|США|Schengen|шенген/i.test(s));
      assert.match(uk ?? "", /UK|Великобритани/);
      assert.doesNotMatch(uk, LESS_USEFUL[locale], "insurance, flights and hotels do not belong to the UK");
      assert.match(others[0] ?? "", /US visa|США/);
      assert.match(others[0], /DS-160/);
      assert.match(others[0], locale === "en" ? /do not have a Cypriot passport.*officer may also ask/ : /нет паспорта Кипра.*консул может также попросить/);
      assert.match(others[1] ?? "", /Schengen|шенген/i);
      assert.match(others[1], locale === "en" ? /travel insurance/ : /страховк/);
    });

    it("the readers see when the lists and the two answers were last checked", () => {
      check("checklistNote", visaPage.checklistNote, rules.asOf);
      check("faq6A", visaPage.faq6A, rules.asOf);
      check("faq7A", visaPage.faq7A, rules.asOf);
    });

    it("every text that the page uses exists in this language", () => {
      const used = [...page.matchAll(/\bt\("([A-Za-z0-9]+)"\)/g)].map((m) => m[1]);
      assert.deepEqual(used.filter((key) => !visaPage[key]?.trim()), []);
      for (const country of Object.keys(POINTS)) assert.ok(visaPage.checklists?.[country]?.source?.trim(), `${country} source`);
    });

    it("the list for Schengen and most other destinations is unchanged", () => {
      const { title, points } = GENERAL_LIST[locale];
      assert.equal(visaPage.checklistOtherTitle, title);
      assert.deepEqual(points.map((_, i) => visaPage[`doc${i + 1}`]), points);
    });

    it("the page names no US fee", () => {
      assert.doesNotMatch(all, /\$|\bUSD\b|dollar|доллар/i);
    });

    it("the UK fees are the same here and in the UK guide", () => {
      const guide = getPublishedPosts(locale).find((post) => post.frontmatter.slug === UK_GUIDE[locale]);
      for (const fee of Object.values(UK_FEES)) {
        assert.ok(guide.content.includes(fee), `${UK_GUIDE[locale]}: ${fee} not found`);
      }
      assert.deepEqual(visaPage.faq6A.match(/£\d+/g), [UK_FEES.eta, UK_FEES.visitor]);
      assert.deepEqual(visaPage.ukVisaDesc.match(/£\d+/g), [UK_FEES.eta]);
    });

    it("no corrected statement has come back", () => {
      for (const pattern of NOT_ANY_MORE[locale]) assert.doesNotMatch(all, pattern);
    });
  });
}

/**
 * The UK guide must not contradict the visa page. Sources, read on 28 December 2026:
 *   - "You should not book your travel until you get a decision on your visa
 *     application": https://www.gov.uk/apply-to-come-to-the-uk and
 *     https://www.gov.uk/guidance/visa-processing-times-applications-outside-the-uk
 *   - No stickers for new UK visas since 1 July 2026:
 *     https://www.gov.uk/government/publications/updates-on-the-move-to-evisas/updates-on-the-move-to-evisas
 *   - The traveller checks the UKVI account and the passport in it before
 *     travelling, and must not open a second account:
 *     https://www.gov.uk/evisa/travel-with-evisa, https://www.gov.uk/evisa/set-up-ukvi-account
 */
const GUIDE_RULES = {
  en: {
    "apply first, book after the decision": /^3\. If anyone needs a visitor visa, apply for it first and do not book the trip until you have the decision\. .*\[GOV\.UK advises\]\(https:\/\/www\.gov\.uk\/apply-to-come-to-the-uk\)/m,
    "an eVisa, not a sticker": /^4\. \*\*Wait for the decision\.\*\* Usually within 3 weeks of the appointment\. If the visa is granted, you get an eVisa, .*not a sticker in your passport/m,
    "the UKVI account, checked before the trip": /You see it online in your UK Visas and Immigration \(UKVI\) account; if you do not have one yet, \[create it on GOV\.UK\]\(https:\/\/www\.gov\.uk\/evisa\/set-up-ukvi-account\)\. Before you travel, check that the account shows your correct details and the passport you will travel on; \[GOV\.UK explains how\]\(https:\/\/www\.gov\.uk\/evisa\/travel-with-evisa\)\./,
    "translations": /not in English or Welsh need a full translation with the translator's statement that it is accurate, the date, and the translator's full name, signature and contact details\./,
    "the visa comes before the booking in the closing line": /We book the flights and hotels\. If you need a Standard Visitor visa, we help you with the application first\./,
    "the usual time in the questions": /the decision usually comes within 3 weeks of your appointment/,
  },
  ru: {
    "apply first, book after the decision": /^3\. Если кому-то нужна гостевая виза, сначала подайте заявку на неё и не бронируйте поездку, пока не получите решение\. .*\[советует GOV\.UK\]\(https:\/\/www\.gov\.uk\/apply-to-come-to-the-uk\)/m,
    "an eVisa, not a sticker": /^4\. \*\*Дождитесь решения\.\*\* Обычно оно приходит в течение 3 недель после приёма\. Если визу одобрили, вы получаете не наклейку в паспорт, а eVisa/m,
    "the UKVI account, checked before the trip": /Посмотреть её можно онлайн в личном кабинете UKVI \(визово-иммиграционной службы Великобритании\); если кабинета у вас ещё нет, \[создайте его на GOV\.UK\]\(https:\/\/www\.gov\.uk\/evisa\/set-up-ukvi-account\)\. До поездки проверьте, что в кабинете указаны верные данные и тот паспорт, по которому вы поедете; \[как это сделать, объясняет GOV\.UK\]\(https:\/\/www\.gov\.uk\/evisa\/travel-with-evisa\)\./,
    "translations": /не на английском или валлийском языке нужен полный перевод с датой, именем, фамилией, подписью и контактами переводчика и с его подтверждением, что перевод точен\./,
    "the visa comes before the booking in the closing line": /Мы забронируем перелёты и отели\. Если вам нужна стандартная гостевая виза, сначала поможем с заявкой\./,
    "the usual time in the questions": /решение обычно приходит в течение 3 недель после приёма/,
  },
};
const GUIDE_NOT_ANY_MORE = {
  en: [/refundable or changeable/i, /usually takes 3 weeks/, /certified translation/i],
  ru: [/возвратные или обмениваемые/i, /обычно занимает 3 недели/, /заверенный перевод/],
};

for (const [locale, rules] of Object.entries(GUIDE_RULES)) {
  describe(`UK guide: same advice as the visa page (${locale})`, () => {
    const guide = getPublishedPosts(locale).find((post) => post.frontmatter.slug === UK_GUIDE[locale]);

    for (const [name, pattern] of Object.entries(rules)) {
      it(name, () => assert.match(guide.content, pattern));
    }

    it("no corrected statement has come back", () => {
      for (const pattern of GUIDE_NOT_ANY_MORE[locale]) assert.doesNotMatch(guide.content, pattern);
    });

    it("the date in the text is the date of the last change", () => {
      const [year, month, day] = guide.frontmatter.dateModified.split("-").map(Number);
      const written = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "ru-RU", { day: "numeric", month: "long", timeZone: "UTC" })
        .format(new Date(Date.UTC(year, month - 1, day)));
      assert.ok(guide.content.includes(`${written} ${year}`), `"${written} ${year}" not found in the guide`);
    });
  });
}
