// What can be said about words by counting. Limits come from four films people liked and one they did not: see docs/craft.md.
export interface Fault {
  where: string;
  says: string;
  fix: string;
  hard: boolean;
}
export const fault = (where: string, says: string, fix: string, hard = true): Fault => ({ where, says, fix, hard });

export const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}\p{M}' ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const RUNNING = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Khmer}\p{Script=Lao}\p{Script=Myanmar}]/u;
/** Chinese, Japanese, Thai and others put no spaces between words. */
export const wordsOf = (s: string): string[] =>
  RUNNING.test(s)
    ? [...new Intl.Segmenter(undefined, { granularity: 'word' }).segment(plain(s))].filter((x) => x.isWordLike).map((x) => x.segment)
    : plain(s).split(' ').filter(Boolean);
const HYPE =
  /\b(powerful|seamless(ly)?|revolutionary|revolutioni[sz]e|effortless(ly)?|unlock(s|ed)?|supercharge[sd]?|game.?chang(er|ing)|cutting.?edge|state.of.the.art|next.?gen(eration)?|blazing(ly)?|lightning.fast|robust|leverag(e|es|ing)|elevate[sd]?|empower(s|ed|ing)?|unleash(es|ed)?|delve|harness(es|ed)?|streamline[sd]?|world.?class|best.in.class|magic(al|ally)?|simply|just works|say goodbye|say hello|introducing|imagine a world|in a world where|the future of|10x|disrupt(s|ive)?|transform(s|ative)?|journey|empower|holistic|synergy|ecosystem|solution|paradigm)\b/i;
const MAKER = /\b(I|I'm|I've|[Mm]y|[Mm]ine|[Ww]e|[Ww]e're|[Ww]e've|[Oo]ur|[Oo]urs|us)\b|\b(built|made|created|developed) by (a|an|me|us|the team)\b/;
const EMPTY = /\b(downloads?|stars?|trusted by|loved by|users? love|join thousands|thousands of)\b/i;
const SWEEPING = /\b(all|every|never|always|any|nothing|everything|nobody|everyone|only|first|fastest|best|most)\b/i;

/** Faults of one sentence, wherever it stands. */
export function tone(where: string, s: string, name = ''): Fault[] {
  const f: Fault[] = [],
    text = name ? s.replaceAll(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '') : s;
  // "Meet Bella" sells. "It meets the standard" and "they meet at noon" do not.
  const h = HYPE.exec(text) ?? /^\s*Meet\b/.exec(text);
  if (h) f.push(fault(where, `"${h[0]}" is an advertising word`, 'Say what happens instead: a thing, a verb, a number'));
  if (/—|–(?=\s)/.test(s)) f.push(fault(where, 'It has a long dash', 'Use a full stop or a comma'));
  if (/!/.test(s)) f.push(fault(where, 'It has an exclamation mark', 'Let the fact be loud'));
  if (/\p{Extended_Pictographic}/u.test(s)) f.push(fault(where, 'It has an emoji', 'Leave it out'));
  const m = MAKER.exec(text.replace(/"[^"]*"|“[^”]*”/g, ''));
  if (m) f.push(fault(where, `"${m[0]}" is about the maker`, 'The product, or the viewer, is the subject of every sentence'));
  const e = EMPTY.exec(text);
  if (e) f.push(fault(where, `"${e[0]}" counts attention, not usefulness`, 'Use a measured result'));
  if (/\bnot (just|only|merely)\b.*\bbut\b|\bisn't (just|about)\b/i.test(s)) f.push(fault(where, 'It says "not just X but Y"', 'Say Y'));
  return f;
}
export const sweeping = (s: string) => SWEEPING.exec(s)?.[0];
/** The share of `a` whose runs of `n` words also stand in `b`. */
export function shared(a: string, b: string, n = 5) {
  const w = wordsOf(a),
    t = ` ${wordsOf(b).join(' ')} `;
  let hit = 0;
  const runs: string[] = [];
  for (let i = 0; i + n <= w.length; i++) {
    const r = w.slice(i, i + n).join(' ');
    if (t.includes(` ${r} `)) {
      hit++;
      runs.push(r);
    }
  }
  return { hits: hit, runs };
}
const SMALL = new Set(
  'a an the of to in on at is are was were be it its and or but as for with that this which by from into than then so not no each one has have what when where who how'.split(
    ' ',
  ),
);
const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, '');
export const bag = (s: string) =>
  new Set(
    wordsOf(s)
      .filter((w) => !SMALL.has(w) && w.length > 2)
      .map(stem),
  );
/** How alike two texts are, 0 to 1, by the words that carry meaning. */
export const alike = (a: string, b: string) => {
  const x = bag(a),
    y = bag(b);
  let n = 0;
  for (const w of x) if (y.has(w)) n++;
  return n / Math.max(1, Math.min(x.size, y.size));
};
/** Seconds a person needs to say this aloud, calmly. Numbers take longer than they look. */
export const speech = (s: string) => {
  const syl = wordsOf(s).reduce((a, w) => a + (/^\d+$/.test(w) ? w.length * 1.7 : Math.max(1, (w.replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length)), 0);
  return syl * 0.2 + (s.match(/[,;:]/g)?.length ?? 0) * 0.18 + 0.12;
};
const mid = (a: number[], q = 0.5) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))]! : 0;
};
export { mid as quantile };
