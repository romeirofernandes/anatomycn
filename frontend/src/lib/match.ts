import { FIGURES, type FigureEntry } from "@/figures";

export type Match = {
  entry: FigureEntry;
  score: number;
  /** the use that answers the request best, or nothing when only a keyword did */
  reason?: string;
};

/* words that say nothing about what the section is for */
const FILLER = new Set(
  ("a an the and or of for to in on at with my our your i we need want some something that this is are it its be " +
    "page section landing website site app hero product component illustration animation svg thing like show showing about where").split(" "),
);

/* "integrations", "integrating" and "integration" have to meet in the middle */
const stem = (word: string) =>
  word.length > 4 ? word.replace(/(ations?|ings?|ions?|ers?|ies|ed|es|s|y|e)$/, "") : word.replace(/s$/, "");

/* "sign-in" is two words in the copy and one in most people's heads */
const words = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
const terms = (text: string) => words(text).filter((word) => !FILLER.has(word)).map(stem);

const INDEX = FIGURES.map((entry) => ({
  entry,
  name: terms(entry.name),
  keywords: terms(entry.keywords),
  copy: terms(entry.tagline),
  uses: entry.uses.map((use) => ({ use, terms: terms(use) })),
}));

/** 1 for the word itself, less for one still being typed, 0 for a miss */
function hit(term: string, field: string[]) {
  if (field.includes(term)) return 1;
  // both ways round: "onboardi" is longer than the stem it is on its way to
  const typing = (word: string) => word.startsWith(term) || (word.length > 3 && term.startsWith(word));
  return term.length > 2 && field.some(typing) ? 0.6 : 0;
}

/**
 * Ranks the library against a request in the reader's own words. It is a
 * weighted word match and runs in the browser, so it answers on every key. A
 * request made of filler alone counts as no request.
 */
export function matchFigures(request: string): Match[] | null {
  const asked = [...new Set(terms(request))];
  if (!asked.length) return null;

  const ranked = INDEX.map(({ entry, name, keywords, copy, uses }) => {
    let score = 0;
    const perUse = uses.map(() => 0);
    for (const term of asked) {
      const inUses = uses.map((row) => hit(term, row.terms));
      inUses.forEach((value, i) => (perUse[i] += value));
      score += hit(term, name) * 5 + hit(term, keywords) * 4 + Math.max(...inUses) * 3 + hit(term, copy) * 2;
    }
    const best = Math.max(...perUse);
    return { entry, score, reason: best > 0 ? uses[perUse.indexOf(best)].use : undefined };
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score);

  // a word has barely been started, so there is nothing to turn down yet
  if (!ranked.length && asked.every((term) => term.length < 3)) return null;

  // one shared word is not an answer when another figure shares three
  const floor = (ranked[0]?.score ?? 0) * 0.4;
  return ranked.filter((row) => row.score >= floor);
}
