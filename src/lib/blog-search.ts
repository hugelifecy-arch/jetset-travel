/**
 * Blog search: every word must appear, in any order. Punctuation and "ё" do
 * not matter, and longer words may end differently ("visa"/"visas",
 * "виза"/"визы"). Short words ("UK", "США") must match a whole word, except
 * the last one, which the visitor may still be typing.
 */
const normalise = (text: string) =>
  text.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const SMALL_WORDS = new Set("a and for from in of the to в во для и из на с со".split(" "));

const ENDING =
  /(?:ами|ями|ыми|ими|ого|его|ому|ему|ов|ев|ей|ой|ий|ый|ая|яя|ое|ее|ые|ие|ую|юю|ых|их|ым|им|ом|ем|ию|ия|ии|ам|ям|ах|ях|ies|es|[аеиоуыэюяьйs])$/u;

/** "визы" → "виз", "fees" → "fee", but never shorter than three letters. */
function stem(word: string): string {
  const short = word.replace(ENDING, "");
  return short.length < 3 ? word.replace(/s$/, "") : short;
}

export function matchesSearch(query: string, fields: readonly string[]): boolean {
  const text = ` ${normalise(fields.join(" "))} `;
  const words = normalise(query).split(" ").filter((word) => word && !SMALL_WORDS.has(word));
  return words.every((word, i) => {
    if (word.length > 3) {
      const root = stem(word);
      // Russian joins words: "билеты" also means "авиабилеты". A shorter stem
      // ("лыжн") fits too many words, so there the whole word has to be inside.
      return (
        text.includes(/^[а-я]{5}/.test(root) ? root : ` ${root}`) ||
        (/^[а-я]{6}/.test(word) && text.includes(word))
      );
    }
    // "us" is the country, not the start of "use".
    const typing = i === words.length - 1 && word !== "us";
    return text.includes(typing ? ` ${word}` : ` ${word} `);
  });
}
