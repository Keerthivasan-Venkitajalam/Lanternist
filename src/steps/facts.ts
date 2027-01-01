// Step 1. What does the project really do, and what is the evidence? A quotation that is not in the file is refused.
import { folderOf } from '../film.ts';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { z } from 'zod';
import { scout } from '../scout.ts';
import { alike, fault, tone, wordsOf, type Fault } from '../words.ts';

const Source = {
  file: z.string().describe('Path from the project folder, or from film/research for output you saved'),
  quote: z.string().min(3).describe('Copied from that file, word for word, at least a few words long'),
};
const Fact = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  says: z.string(),
  number: z
    .union([z.string(), z.number().transform(String)])
    .optional()
    .describe('As it stands in the quotation'),
  ...Source,
});
export const FactsSchema = z.object({
  product: z.string().describe('The name, as people say it'),
  address: z.string().describe('Where a viewer finds it: a web address or a command'),
  mechanism: z.object({
    input: z.string().describe('What goes in, as a thing somebody could hold'),
    decision: z.string().describe('The ONE rule that decides, without the name of the category'),
    at: z.string().describe('Where it is in the code: file:line'),
    output: z.string(),
    usual: z.string().describe('What people do instead today, and the moment it fails'),
    surprise: z.string().describe('What a clever stranger would guess wrong'),
    verb: z.string().describe('One physical verb for the decision: queue, sift, weigh, glow, untangle'),
  }),
  whole: z
    .object({
      now: z.string().min(12).describe('Why somebody needs it today: what costs them time, money or trust without it'),
      does: z.string().describe('One plain sentence for a stranger: what goes in, what comes out, for whom. Here the category may be named'),
      main: z.string().optional().describe('The id of the ONE fact in `can` the project exists for: without it there would be no project'),
      trust: z
        .string()
        .optional()
        .describe(
          'The id of the fact that lets a stranger believe it: checked against an official tool, a measured result, real users, the number of tests. Leave it out only if there is none',
        ),
      start: z
        .string()
        .optional()
        .describe('The one thing somebody types or presses to begin, copied from the project: npx dingdong check bell.log. It stands on the last page'),
      can: z.array(z.string()).min(3).max(8).describe('Ids of the facts that together show everything it is good for, not only the rule above'),
    })
    .describe('What a visitor has to know when the film is over'),
  facts: z.array(Fact).min(6),
  pictures: z
    .array(z.object({ file: z.string(), shows: z.string().min(8).describe('What a stranger sees on it, after you have looked at it') }))
    .max(8)
    .optional()
    .describe('Pictures of the project at work: a page, a window, a result. The proof of the film'),
  limits: z.array(Fact).min(2).describe('What it misses, where it is slow, where the old way wins'),
  scene: z.string().describe('Who needs this, and one real case from the project, with real names and numbers, that a stranger can follow in ten seconds'),
});
export type Facts = z.infer<typeof FactsSchema>;
/** What the project exists for. Facts from before this question was asked name it first. */
export const mainOf = (f: Facts) => f.whole.main ?? f.whole.can[0]!;
const flat = (s: string) =>
  s
    .replace(/[\s*_`>#|]+/g, ' ')
    .trim()
    .toLowerCase();
/** Reads a file of the project, never one outside of it. */
export function inProject(project: string, file: string): string | null {
  const root = resolve(project),
    p = resolve(root, file),
    q = existsSync(p) ? p : resolve(root, folderOf(root), 'research', file);
  if (!q.startsWith(root + sep) || !existsSync(q) || !statSync(q).isFile() || statSync(q).size > 4e6) return null;
  return readFileSync(q, 'utf8');
}
/** The numbers of a text, as numbers: "1,000" and "98.0 %" are 1000 and 98. Names like PDF/UA-1 have none. */
export const numbers = (s: string) => (s.match(/(?<![\w./-])\d[\d,]*(?:\.\d+)?(?![\w/-]|\.\d)/g) ?? []).map((x) => Number(x.replaceAll(',', '')));
const WORDS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),
  TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' '),
  LARGE: Record<string, number> = { thousand: 1e3, million: 1e6, billion: 1e9 };
/** Numbers that are written as words: "twelve", "four hundred and fifteen", "two thousand". */
export function spelled(s: string) {
  const out: number[] = [];
  // The part above a thousand, the part below it, and how large the next word may still be.
  let [high, low, room] = [0, 0, 0];
  const end = () => {
    if (room) out.push(high + low);
    [high, low, room] = [0, 0, 0];
  };
  for (const w of s.toLowerCase().match(/[a-z]+|[^a-z\s-]+/g) ?? []) {
    const one = WORDS.indexOf(w),
      ten = TENS.indexOf(w);
    if (one >= 0) {
      // "nineteen forty" and "one two three" are not one number.
      if (room && (room <= one || !one)) end();
      low += one;
      room = 1;
    } else if (ten > 1) {
      if (room && room < 100) end();
      low += ten * 10;
      room = 10;
    } else if (w === 'hundred' && room && low < 100) {
      low *= 100;
      room = 100;
    } else if (LARGE[w] && room) {
      high += low * LARGE[w];
      low = 0;
      room = 1000;
    } else if (w !== 'and' || room < 100) end();
  }
  end();
  return out;
}
/** "two point eight nine" and "four and a half" as a voice says them, back in figures. */
export const figured = (s: string) => {
  const one = `(?:${WORDS.join('|')})`,
    value = (w: string) => WORDS.indexOf(w.toLowerCase());
  return s
    .replace(/\ba (?=(hundred|thousand|million)\b)/gi, 'one ')
    .replace(new RegExp(`\\b(${one}|\\d+) point ((?:${one}|\\d+)(?:[ -](?:${one}|\\d+))*)`, 'gi'), (_, a: string, b: string) => {
      const n = (w: string) => (/^\d/.test(w) ? w : String(value(w)));
      return `${n(a)}.${b.split(/[ -]/).map(n).join('')}`;
    })
    .replace(new RegExp(`\\b(${one}|\\d+) and a half\\b`, 'gi'), (_, a: string) => `${/^\d/.test(a) ? a : value(a)}.5`);
};
const CATEGORY = /\b(tool|platform|framework|library|app|application|service|engine|system|solution|software|server|proxy|plugin|extension|sdk|api|cli)\b/i;
export function checkFacts(project: string, f: Facts): Fault[] {
  const out: Fault[] = [],
    ids = new Set<string>(),
    begin = f.whole.start?.trim() ?? '';
  // It stands on the last page as it is, and there it can no longer be changed.
  if (begin && (begin.split(/\s+/).length > 11 || begin.length > 52))
    out.push(
      fault(
        'whole.start',
        `${begin.split(/\s+/).length} words, ${begin.length} letters`,
        'At most 11 words and 52 letters: only what is typed or pressed. The address stands under it anyway',
      ),
    );
  for (const x of [...f.facts, ...f.limits]) {
    if (ids.has(x.id)) out.push(fault(x.id, 'Two facts have this id', 'Give each its own'));
    ids.add(x.id);
    const text = inProject(project, x.file);
    if (text === null) {
      out.push(fault(x.id, `${x.file} is not in the project`, 'Name a file that is there. Save the output of a command under film/research and quote that'));
      continue;
    }
    if (!flat(text).includes(flat(x.quote))) out.push(fault(x.id, `The quotation is not in ${x.file}`, 'Copy it word for word, or drop the fact'));
    else if (
      x.number &&
      !flat(x.quote).includes(flat(x.number)) &&
      !numbers(x.number).every((n) => spelled(x.quote).includes(n) || numbers(x.quote).includes(n))
    )
      out.push(fault(x.id, `"${x.number}" is not in the quotation`, 'Quote the words around the number'));
    // Notes an agent wrote for itself are not evidence. The output of a command is, when it says which command.
    const mine = !existsSync(resolve(project, x.file)) || resolve(project, x.file).startsWith(resolve(project, folderOf(project)) + sep);
    if (mine && !/^\s*[$>] \S/m.test(text.slice(0, 400)))
      out.push(
        fault(
          x.id,
          `${x.file} is a file you wrote`,
          'Quote the file of the project it came from. For the output of a command, let the first line be the command: "$ npm test"',
        ),
      );
    // In the quotation every figure counts, also one that hangs on letters, like EN16931.
    const there = [...numbers(x.quote), ...(x.quote.match(/\d+/g) ?? []).map(Number), ...spelled(x.quote)],
      made = numbers(x.says).filter((n) => !there.includes(n));
    if (made.length)
      out.push(
        fault(x.id, `It says ${made.join(', ')}, and the quotation does not`, 'Say only what the quotation says, or quote the place where the number stands'),
      );
    else if (alike(x.says, x.quote) < 0.2)
      out.push(
        fault(
          x.id,
          `"${x.says}" shares no word with "${x.quote.slice(0, 70)}"`,
          'Would somebody who reads only the quotation agree? If not, find a better one or say less',
          false,
        ),
      );
    if (wordsOf(x.quote).length < 3) out.push(fault(x.id, 'The quotation is too short to prove anything', 'Quote the entire sentence or line'));
    out.push(...tone(x.id, x.says, f.product).filter((q) => q.says.includes('advertising')));
  }
  const m = f.mechanism,
    [file, line] = [m.at.replace(/:(\d+).*$/, ''), Number(/:(\d+)/.exec(m.at)?.[1] ?? 0)],
    code = inProject(project, file);
  if (code === null) out.push(fault('mechanism.at', `${file} is not in the project`, 'Find the line of code that decides'));
  else if (!line || line > code.split('\n').length) out.push(fault('mechanism.at', `${m.at} is not a line of that file`, 'file:line'));
  else if (/\.(md|txt|rst)$/i.test(file)) out.push(fault('mechanism.at', 'That is a text about the code', 'Read the code. The rule that decides is there'));
  const c = CATEGORY.exec(m.decision);
  // A sentence that says what happens may name the thing that does it. A category alone may not stand for the rule.
  if (
    c &&
    (wordsOf(m.decision).length < 8 || (/^\W*(it|this|an?|the [\w-]+) (is|are)?\b/i.test(m.decision.slice(0, c.index)) && wordsOf(m.decision).length < 12))
  )
    out.push(fault('mechanism.decision', `"${c[0]}" is the name of a category`, 'Say what happens: "two signals closer than 80 ms are one press"'));
  if (f.whole.main && !f.whole.can.includes(f.whole.main))
    out.push(
      fault(
        'whole.main',
        `"${f.whole.main}" is not in whole.can`,
        'The ability the project exists for is one of the abilities: put its id into whole.can as well',
      ),
    );
  if (f.whole.trust && !f.facts.some((x) => x.id === f.whole.trust))
    out.push(fault('whole.trust', `There is no fact "${f.whole.trust}"`, `Known: ${f.facts.map((x) => x.id).join(', ')}`));
  if (!f.whole.trust)
    out.push(
      fault(
        'whole.trust',
        'Nothing says why a stranger should believe it',
        'Look in the tests, the checks and the README: what was it measured with, by whom, how often?',
        false,
      ),
    );
  for (const i of f.whole.can)
    if (!f.facts.some((x) => x.id === i)) out.push(fault('whole.can', `There is no fact "${i}"`, `Known: ${f.facts.map((x) => x.id).join(', ')}`));
  const n = wordsOf(f.whole.does).length;
  if (n < 6 || n > 24)
    out.push(fault('whole.does', `${n} words`, '6 to 24. "Turns one invoice into the six national formats, and checks the ones you receive"'));
  for (const p of f.pictures ?? []) {
    const q = resolve(project, p.file);
    if (!q.startsWith(resolve(project) + sep) || !existsSync(q) || !/\.(png|jpe?g|webp)$/i.test(q))
      out.push(fault('pictures', `${p.file} is not a picture in the project`, 'png, jpg or webp, with its path from the project folder'));
  }
  const seen = scout(project).views;
  if (seen.length && !f.pictures?.length)
    out.push(
      fault(
        'pictures',
        'The project has pictures of itself at work, and none is named',
        `Open these and name the ones that show what it does best: ${seen
          .slice(0, 8)
          .map((v) => v.file)
          .join(', ')}`,
      ),
    );
  if (wordsOf(m.verb).length > 2) out.push(fault('mechanism.verb', 'That is more than one verb', 'One verb you could film'));
  if (f.facts.filter((x) => /\d/.test(x.number ?? x.quote)).length < 3)
    out.push(fault('facts', 'Fewer than 3 facts have a number', 'Run the project or its tests, save the output under film/research, and quote it'));
  if (f.facts.every((x) => /readme/i.test(x.file)))
    out.push(fault('facts', 'Every fact is from the README', 'At least a third from code, tests, data or real output'));
  return out;
}
