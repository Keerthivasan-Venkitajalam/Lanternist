// Step 1. What does the project really do, and what is the evidence? A quotation that is not in the file is refused.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { z } from 'zod';
import { fault, tone, wordsOf, type Fault } from '../words.ts';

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
      does: z.string().describe('One plain sentence for a stranger: what goes in, what comes out, for whom. Here the category may be named'),
      can: z.array(z.string()).min(3).max(8).describe('Ids of the facts that together show everything it is good for, not only the rule above'),
    })
    .describe('What a visitor has to know when the film is over'),
  facts: z.array(Fact).min(6),
  limits: z.array(Fact).min(2).describe('What it misses, where it is slow, where the old way wins'),
  scene: z.string().describe('One real case from the project, with real names and numbers, that a stranger can follow in ten seconds'),
});
export type Facts = z.infer<typeof FactsSchema>;
const flat = (s: string) =>
  s
    .replace(/[\s*_`>#|]+/g, ' ')
    .trim()
    .toLowerCase();
/** Reads a file of the project, never one outside of it. */
export function inProject(project: string, file: string): string | null {
  const root = resolve(project),
    p = resolve(root, file),
    q = existsSync(p) ? p : resolve(root, 'film', 'research', file);
  if (!q.startsWith(root + sep) || !existsSync(q) || !statSync(q).isFile() || statSync(q).size > 4e6) return null;
  return readFileSync(q, 'utf8');
}
const CATEGORY = /\b(tool|platform|framework|library|app|application|service|engine|system|solution|software|server|proxy|plugin|extension|sdk|api|cli)\b/i;
export function checkFacts(project: string, f: Facts): Fault[] {
  const out: Fault[] = [],
    ids = new Set<string>();
  for (const x of [...f.facts, ...f.limits]) {
    if (ids.has(x.id)) out.push(fault(x.id, 'Two facts have this id', 'Give each its own'));
    ids.add(x.id);
    const text = inProject(project, x.file);
    if (text === null) {
      out.push(fault(x.id, `${x.file} is not in the project`, 'Name a file that is there. Save the output of a command under film/research and quote that'));
      continue;
    }
    if (!flat(text).includes(flat(x.quote))) out.push(fault(x.id, `The quotation is not in ${x.file}`, 'Copy it word for word, or drop the fact'));
    else if (x.number && !flat(x.quote).includes(flat(x.number)))
      out.push(fault(x.id, `"${x.number}" is not in the quotation`, 'Quote the words around the number'));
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
  if (c) out.push(fault('mechanism.decision', `"${c[0]}" is the name of a category`, 'Say what happens: "when time runs out, visitors take a number"'));
  for (const i of f.whole.can)
    if (!f.facts.some((x) => x.id === i)) out.push(fault('whole.can', `There is no fact "${i}"`, `Known: ${f.facts.map((x) => x.id).join(', ')}`));
  const n = wordsOf(f.whole.does).length;
  if (n < 6 || n > 24)
    out.push(fault('whole.does', `${n} words`, '6 to 24. "Turns one invoice into the six national formats, and checks the ones you receive"'));
  if (wordsOf(m.verb).length > 2) out.push(fault('mechanism.verb', 'That is more than one verb', 'One verb you could film'));
  if (f.facts.filter((x) => /\d/.test(x.number ?? x.quote)).length < 3)
    out.push(fault('facts', 'Fewer than 3 facts have a number', 'Run the project or its tests, save the output under film/research, and quote it'));
  if (f.facts.every((x) => /readme/i.test(x.file)))
    out.push(fault('facts', 'Every fact is from the README', 'At least a third from code, tests, data or real output'));
  return out;
}
