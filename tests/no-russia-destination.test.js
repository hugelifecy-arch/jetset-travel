/**
 * The site does not offer visas, hotels or flights for Russia.
 *
 * This test fails if Russia, Moscow or St Petersburg is mentioned again on the
 * visa, services, hotel or flight pages (their texts in src/messages and their
 * page files) or in the text files for AI assistants. Only the phrases in
 * ALLOWED may stay. Do not add anything else without the owner's decision.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const MENTION = /🇷🇺|russia|moscow|petersburg|росси|москв|петербург|(?<![а-яё])рф(?![а-яё])/;

/** The Russian language, and Russian citizens who travel to Cyprus or need a visa elsewhere. In small letters. */
const ALLOWED = [
  "english, russian", "russian-speaking", "russian-language", "russian name", "russian site", "russian (full", "(russian:", "in greek or russian",
  "russian citizens", "russian nationals", "russian passport", "citizens of russia",
  "россиян", "граждане россии", "граждан россии", "гражданам россии", "из россии",
];

const mentionsRussia = (text) =>
  MENTION.test(ALLOWED.reduce((rest, phrase) => rest.replaceAll(phrase, ""), text.toLowerCase()));

const WHAT_TO_DO =
  "Russia is mentioned again: take it out, or ask the owner first. A phrase about the Russian " +
  "language or about Russian citizens may stay: add it to ALLOWED in this test.";

/** Every text in a part of the message file, with the name of its key. */
function texts(node, path) {
  if (typeof node === "string") return [[path, node]];
  return Object.entries(node).flatMap(([key, value]) => texts(value, `${path}.${key}`));
}

describe("Russia is not offered as a destination", () => {
  for (const locale of ["en", "ru"]) {
    const messages = JSON.parse(read(`src/messages/${locale}.json`));
    for (const page of ["visaPage", "servicesPage", "hotelPage", "flightsCyprusPage"]) {
      it(`${locale}: ${page}`, () => {
        const found = texts(messages[page], page).filter(([, text]) => mentionsRussia(text));
        assert.deepEqual(found.map(([key]) => key), [], WHAT_TO_DO);
      });
    }
  }

  for (const file of [
    "src/app/[locale]/visa-services/page.tsx",
    "src/app/[locale]/services/page.tsx",
    "src/app/[locale]/hotel-reservations/page.tsx",
    "src/app/[locale]/flight-tickets-cyprus/page.tsx",
    "src/app/[locale]/flight-tickets-cyprus/FlightPageContent.tsx",
    "src/app/[locale]/aviabilety-kipr/page.tsx",
    "public/llms.txt",
    "public/llms-full.txt",
  ]) {
    it(file, () => {
      const lines = read(file).split("\n").filter((line) => !/^\s*\/\//.test(line)); // code comments do not count
      assert.deepEqual(lines.filter(mentionsRussia), [], WHAT_TO_DO);
    });
  }
});
