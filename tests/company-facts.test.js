/**
 * One set of facts about the agency, everywhere.
 *
 * The site, the blog, the files for AI assistants and the planning notes all
 * describe JetSet Travel. This test keeps them on the same facts, as confirmed
 * by the owners in October 2026:
 *
 *   - founded in Paphos in 2006; IATA-accredited since 2020 (14200130)
 *   - more than 520 clients, of them more than 250 companies
 *   - the rating shown is the one on the Google profile, with its date
 *
 * A figure that is not in this list needs a source and a date before it goes
 * on the site. Source-level and runtime-free, like the other guards here.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as seo from "../src/lib/seo.ts";

const { REVIEW_AGGREGATE, reviewAggregateFor } = seo;

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const EN = JSON.parse(read("src/messages/en.json"));
const RU = JSON.parse(read("src/messages/ru.json"));

function filesIn(dir, pattern) {
  return fs
    .readdirSync(path.join(ROOT, dir), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && pattern.test(entry.name))
    .map((entry) =>
      path.relative(ROOT, path.join(entry.parentPath, entry.name)),
    );
}

const FILES = [
  ...filesIn("src", /\.(tsx?|json)$/),
  ...filesIn("content", /\.md$/),
  ...filesIn("public", /\.(txt|webmanifest)$/),
  ...filesIn("docs", /playbook\.md$|^serp-analysis/),
];

/** "file:line  matched text" for every place where `pattern` matches. */
function places(pattern) {
  return FILES.flatMap((file) =>
    read(file)
      .split("\n")
      .flatMap((line, i) =>
        [...line.matchAll(pattern)].map((m) => `${file}:${i + 1}  ${m[0]}`),
      ),
  );
}

describe("company facts", () => {
  it("scans the site, the blog, the assistant files and the planning notes", () => {
    for (const file of [
      "src/messages/en.json",
      "src/messages/ru.json",
      "public/llms.txt",
      "public/llms-full.txt",
      "docs/jetset-claudecode-master-playbook.md",
    ]) {
      assert.ok(FILES.includes(file), `${file} is not scanned`);
    }
    assert.ok(FILES.filter((f) => f.startsWith("content/blog/")).length > 40);
  });

  it("shows no satisfaction percentage", () => {
    assert.deepEqual(
      places(
        /\d ?%[^.]{0,30}(satisfaction|satisfied|довольны|удовлетвор)|(satisfaction|satisfied|довольны|удовлетвор)[^.,]{0,30}\d ?%/giu,
      ),
      [],
    );
    assert.deepEqual(
      Object.keys(EN.trust).filter((key) => /satisf/i.test(key)),
      [],
    );
  });

  it("uses the same client numbers everywhere: 520 in total, 250 companies", () => {
    assert.deepEqual(
      places(
        /(hundreds|thousands) of (\w+ ){0,2}(clients|airlines)|(trusted by|served|helped) (hundreds|thousands) of|(сотн|тысяч)\p{L}* (\p{L}+ ){0,2}(клиент|авиакомпани)|(доверяют|помога\p{L}+|обслужива\p{L}+) (сотн|тысяч)/giu,
      ),
      [],
    );
    const other = places(
      /(\d[\d.,]*)\+? (corporate |business |корпоративн\p{L}+ )?(clients|клиент\p{L}+)/giu,
      // "From April 2027 clients with…" is a year, not a number of clients.
    ).filter((place) => !/ {2}((520|250)\+?|20\d\d) /.test(place));
    assert.deepEqual(other, []);
    assert.deepEqual(places(/520\+? (corporate|business|корпоративных)/giu), []);
  });

  it("does not date the IATA accreditation before 2020", () => {
    assert.deepEqual(
      [
        ...places(
          /IATA[- ]accredited(?! since 2020)[^.;:|·"]*(since 2006|\b20\+? years|twenty years|two decades)|\b20\+? years[^.;"]*(IATA[- ]accredited(?! since 2020)|— IATA)/giu,
        ),
        ...places(
          /IATA(?! с 2020)[^.;:·,—"]*с 2006|(с 2006 года|20-летн|20 лет)[^.;:,"]*(аккредитаци\p{L}*(?!\p{L}| IATA [св] 2020)|— IATA)|20\+ лет — IATA|аккредитованн\p{L}* IATA[^.;:"]*(20-летн|20 лет)|IATA, 20\+ лет/giu,
        ),
      ],
      [],
    );
  });

  it("offers travel to every industry without naming client groups", () => {
    assert.deepEqual(
      [
        ...places(
          /trusted by teams|all major business sectors|every major Cyprus city|(serving|supporting|join) [^.]{0,30}(law firms|shipping)|government, diplomatic|we work with [^.]{0,40}large enterprises|firms in Limassol send/giu,
        ),
        ...places(
          /доверяют компании из разных|всех основных отраслей|всех крупных городах Кипра|(работаем с|присоединяйтесь к) (юридическ|IT-компани|индивидуальн)|государственных структур, дипломатических/giu,
        ),
      ],
      [],
    );
  });

  it("counts the cruise lines listed as bookable on the cruise page", () => {
    const page = read("src/app/[locale]/cruises/CruisesContent.tsx");
    const shown = page.match(/logo: "\/images\/cruise-logos\//g).length;
    for (const messages of [EN, RU]) {
      assert.equal(messages.cruisesPage.stat2Value, `${shown}+`);
    }
    assert.deepEqual(places(
        /50\+ (cruise lines|круизных линий)|(searches|with) all (the )?(major|cruise) lines|searches all cruise|все (крупные )?круизные линии|круизы всех/giu,
      ), []);
  });
});

describe("service promises, as confirmed by the owners in December 2026", () => {
  it("requests group rates for each trip instead of having them ready", () => {
    assert.deepEqual(
      places(
        /(we|they|and) negotiate (group|directly)|negotiated (group |corporate |hotel )?rates|negotiated on your behalf|preferred rates shared|преф\. тарифам|переговоры от вашего имени|включая корпоративные и групповые|без потери условий|with special group fares|group rates and perks are often|групповых тарифах|согласованн\p{L}+ групповы|групповые скидки|позволяет получить специальные тарифы/giu,
      ),
      [],
    );
    for (const { hotelPage, faq, flightsCyprusPage } of [EN, RU]) {
      for (const text of [hotelPage.groupDesc, hotelPage.faq4A, faq.booking.a3, flightsCyprusPage.groupP1]) {
        assert.match(text, /\brequest\b|запрашиваем/u);
      }
    }
  });

  it("books travel agent hotel rates and requests corporate or consortium rates", () => {
    assert.deepEqual(
      places(
        /мир\p{L}* с корпоративными тарифами\.|access to the best available corporate|rates exist, your travellers get them automatically|лучшим доступным корпоративным|получают их автоматически/giu,
      ),
      [],
    );
    for (const { hotelPage } of [EN, RU]) {
      for (const text of [hotelPage.corpProgramP1, hotelPage.corpProgramFeature1Desc, hotelPage.faq6A]) {
        assert.match(text, /travel agent rates|агентски/iu);
        assert.match(text, /\brequest\b|запрос|запрашиваем/u);
      }
      // The card about travel agent rates must not be headed "Corporate Rates".
      assert.doesNotMatch(hotelPage.corpProgramFeature1Title, /corporate|корпоративн/iu);
    }
  });

  it("does not say that every recommended hotel was checked", () => {
    assert.deepEqual(
      places(
        /(every|each) (hotel|property) we recommend|no surprises on arrival|vetted propert|кажд\p{L}+ рекомендуем\p{L}+ отел|никаких сюрпризов по прибытии|проверенные объекты/giu,
      ),
      [],
    );
  });

  it("tells the client first and rebooks only with their agreement", () => {
    assert.deepEqual(
      places(
        /before you(?:['’]re| are)? (even )?(know|aware)|before the queue forms|proactively rebook|begin rebooking|cancelled or your plans change, you contact|отменили или планы изменились, вы обращаетесь|до того, как вы узнаете|проактивно перебронир|instant rebooking|мгновенного перебронирования|подтвердит новый маршрут до того|manage the disruption so your team|управляем ситуацией, чтобы/giu,
      ),
      [],
    );
    for (const text of [
      EN.faq.corporate.a3,
      EN.corporatePage.faq3A,
      EN.servicesPage.flightsP2,
      EN.flightsCyprusPage.iata4Desc,
      EN.flightsCyprusPage.faq3A,
    ]) {
      assert.match(text, /tell you first[^.]*\byou agree/);
    }
    for (const text of [
      RU.faq.corporate.a3,
      RU.corporatePage.faq3A,
      RU.servicesPage.flightsP2,
      RU.flightsCyprusPage.iata4Desc,
      RU.flightsCyprusPage.faq5A,
    ]) {
      assert.match(text, /сначала сообщаем вам[^.]*с вашего согласия/u);
    }
  });
});

describe("rating on Google", () => {
  it("is written the way each language writes it, with the date", () => {
    const [year, month, day] = REVIEW_AGGREGATE.checkedOn.split("-").map(Number);
    const en = reviewAggregateFor("en");
    const ru = reviewAggregateFor("ru");
    assert.equal(en.rating, REVIEW_AGGREGATE.ratingValue);
    assert.equal(ru.rating, REVIEW_AGGREGATE.ratingValue.replace(".", ","));
    for (const { count, date } of [en, ru]) {
      assert.equal(count, REVIEW_AGGREGATE.reviewCount);
      assert.equal(parseInt(date, 10), day);
      assert.ok(date.includes(String(year)), date);
    }
    assert.ok(month >= 1 && month <= 12);
    assert.match(en.date, /^\d{1,2}\s[A-Z][a-z]+ \d{4}$/);
    // Non-breaking spaces: no line may start with the month or with "г.".
    assert.match(ru.date, /^\d{1,2}\u00a0[а-я]+ \d{4}\u00a0г\.$/u);
  });

  it("carries its date and the note on who checks the reviews", () => {
    for (const { reviews } of [EN, RU]) {
      for (const value of ["{rating}", "{count}", "{date}"]) {
        assert.ok(reviews.aggregateLine.includes(value), reviews.aggregateLine);
      }
    }
    assert.match(EN.reviews.notice, /we do not check/);
    assert.match(RU.reviews.notice, /мы не проверяем/);

    // The badge under the hero shows the rating alone, so it must lead there.
    const component = (name) => read(`src/components/sections/${name}.tsx`);
    assert.match(component("TrustCredentialsBar"), /href="#google-rating"/);
    assert.match(component("GoogleReviews"), /id="google-rating"/);

    const showing = FILES.filter(
      (file) => file.endsWith(".tsx") && read(file).includes('"aggregateLine"'),
    );
    assert.ok(showing.length >= 2);
    for (const file of showing) {
      assert.match(read(file), /\("notice"\)/, `${file} shows no note`);
    }
  });

  it("is the same in the files for assistants", () => {
    const { ratingValue, reviewCount } = REVIEW_AGGREGATE;
    for (const file of ["public/llms.txt", "public/llms-full.txt"]) {
      const text = read(file);
      const ratings = [...text.matchAll(/(\d\.\d)\/5[^\n]*?\((\d+) (?:Google )?reviews/g)];
      assert.ok(ratings.length > 0, file);
      for (const [, rating, count] of ratings) {
        assert.deepEqual([rating, count], [ratingValue, reviewCount], file);
      }
    }
  });
});
