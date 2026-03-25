// Maps ISL words to video clip paths in /public/isl-clips/
export const ISL_DICTIONARY: Record<string, string> = {
  // Common words
  HELLO: "/isl-clips/hello.mp4",
  "THANK YOU": "/isl-clips/thank_you.mp4",
  PLEASE: "/isl-clips/please.mp4",
  YES: "/isl-clips/yes.mp4",
  NO: "/isl-clips/no.mp4",
  HELP: "/isl-clips/help.mp4",
  WATER: "/isl-clips/water.mp4",
  FOOD: "/isl-clips/food.mp4",
  GOOD: "/isl-clips/good.mp4",
  BAD: "/isl-clips/bad.mp4",
  NAME: "/isl-clips/name.mp4",
  WHAT: "/isl-clips/what.mp4",
  WHERE: "/isl-clips/where.mp4",
  HOW: "/isl-clips/how.mp4",
  WHO: "/isl-clips/who.mp4",
  YOU: "/isl-clips/you.mp4",
  WE: "/isl-clips/we.mp4",

  // Letters for fingerspelling
  A: "/isl-clips/letters/a.mp4",
  B: "/isl-clips/letters/b.mp4",
  C: "/isl-clips/letters/c.mp4",
  D: "/isl-clips/letters/d.mp4",
  E: "/isl-clips/letters/e.mp4",
  F: "/isl-clips/letters/f.mp4",
  G: "/isl-clips/letters/g.mp4",
  H: "/isl-clips/letters/h.mp4",
  I: "/isl-clips/letters/i.mp4",
  J: "/isl-clips/letters/j.mp4",
  K: "/isl-clips/letters/k.mp4",
  L: "/isl-clips/letters/l.mp4",
  M: "/isl-clips/letters/m.mp4",
  N: "/isl-clips/letters/n.mp4",
  O: "/isl-clips/letters/o.mp4",
  P: "/isl-clips/letters/p.mp4",
  Q: "/isl-clips/letters/q.mp4",
  R: "/isl-clips/letters/r.mp4",
  S: "/isl-clips/letters/s.mp4",
  T: "/isl-clips/letters/t.mp4",
  U: "/isl-clips/letters/u.mp4",
  V: "/isl-clips/letters/v.mp4",
  W: "/isl-clips/letters/w.mp4",
  X: "/isl-clips/letters/x.mp4",
  Y: "/isl-clips/letters/y.mp4",
  Z: "/isl-clips/letters/z.mp4",
};

// Converts any text string into an ordered array of clip URLs
export function textToSignSequence(text: string): string[] {
  const words = text.toUpperCase().split(/\s+/);
  const clips: string[] = [];

  for (const word of words) {
    if (ISL_DICTIONARY[word]) {
      // Whole word found in dictionary
      clips.push(ISL_DICTIONARY[word]);
    } else {
      // Fingerspell it letter by letter
      for (const letter of word) {
        if (ISL_DICTIONARY[letter]) {
          clips.push(ISL_DICTIONARY[letter]);
        }
      }
    }
  }

  return clips;
}