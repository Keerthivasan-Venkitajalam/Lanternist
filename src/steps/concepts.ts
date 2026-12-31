// Steps 2 and 3. Many ideas from places the model would not look by itself, then a contest in pairs.
import type { Way } from '../way.ts';
import { z } from 'zod';
import type { Facts } from './facts.ts';
import { alike, fault, plain, wordsOf, type Fault } from '../words.ts';

const Card = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  source: z.enum(['object', 'trade', 'place', 'genre', 'name', 'artefact', 'case']),
  person: z.string().optional().describe('For a "case": who it happens to. One human being, not "users"'),
  needs: z.string().optional().describe('For a "case": what this person has to know or do, today'),
  without: z.string().optional().describe('For a "case": what they see or hear, and how it goes wrong'),
  cost: z
    .string()
    .optional()
    .describe('For a "case": what it costs this person when it goes wrong: money, a date, their health, their job. "Annoying" costs nothing'),
  with: z.string().optional().describe('For a "case": the SAME moment once more, after the project did its work'),
  sentence: z
    .string()
    .describe('X is a Y, because both Z. Z is the decision of the mechanism, not a mood. For a "case": who needs what, and what stands in the way'),
  maps: z
    .array(z.object({ picture: z.string(), means: z.string() }))
    .min(4)
    .describe('Each thing in the picture, and the real part of the mechanism it is'),
  data: z
    .array(z.object({ fact: z.string(), sets: z.string() }))
    .min(1)
    .describe('Which real number sets which size, count, order or place'),
  carries: z
    .array(z.object({ fact: z.string(), shown: z.string().min(12) }))
    .min(3)
    .describe('For EVERY id in whole.can: what happens to these same things when the project does that'),
  turn: z.string().describe('What looks true first and then breaks, and what the viewer sees at that moment'),
  wonder: z
    .string()
    .min(20)
    .describe(
      'The ONE picture nobody has seen before and everybody could draw tomorrow: what becomes what, and by what. It has to be the main thing the project does, happening in front of the eye',
    ),
  object: z
    .object({
      what: z
        .string()
        .min(3)
        .describe(
          'The real thing the project works on, made solid, WITH its make: "the bill, printed on a long till roll". Not something the project is only like',
        ),
      is: z.string().min(16).describe('Which real thing of the project it is, and which of its real lines stand on it'),
      known: z.string().min(12).describe('Where a ten-year-old has seen it, and by what outline they name it in one second'),
      does: z.string().min(16).describe('What it does to the thing of the case, in front of the eye: the same as the decision of the mechanism'),
      why: z.string().min(16).describe('Why it is this object and not any other'),
    })
    .describe('The object the film is remembered by. For a "case" too: it stands for the project'),
  rule: z.string().describe('One visual rule that carries meaning without words, for example solid = it ran, dots = only imagined'),
  breaks: z.string().describe('Where the comparison stops being true'),
  first: z.string().describe('The first picture, so that somebody could draw it'),
  limit: z.string().describe('How a limit of the product is part of the main picture'),
  medium: z
    .enum(['studio', 'print', 'page'])
    .describe('studio = solid things in light, print = ink and cut paper, page = real type and tables, flat and sharp'),
  odds: z.number().min(0).max(1).optional().describe('How likely another writer would have this same idea'),
  materials: z.array(z.string()).min(2).max(4),
});
export const ConceptsSchema = z.object({ concepts: z.array(Card).min(12) });
export type Concept = z.infer<typeof Card>;
const WELL: Record<string, string[]> = {
  object: [
    'a ticket roll',
    'a kitchen scale',
    'a slide projector',
    'a loom',
    'a tide table',
    'a music box',
    'a sieve',
    'a dye vat',
    'a card index',
    'a pressure cooker',
    'a plumb line',
    'a photographic contact sheet',
    'a switchboard',
    'a seed tray',
    'an hourglass',
    'a rubber stamp and its pad',
    'a mousetrap',
    'a tea set',
    'a sewing pattern',
    'a chessboard',
    'a pressed-flower book',
    'a padlock and its key ring',
    'a spirit level',
    'a jigsaw saw',
    'a paper fan',
    'a shoe last',
    'a ship in a bottle',
    'an egg candler',
    'a pin cushion',
    'a pocket watch',
  ],
  trade: [
    'a piano tuner',
    'a restorer of paintings',
    'a customs officer',
    'a beekeeper',
    'a lighthouse keeper',
    'a baker at four in the morning',
    'a bookbinder',
    'a night watchman',
    'a typesetter',
    'a surveyor',
    'a cheese taster',
    'a clockmaker',
    'a lifeguard',
    'a stage prompter',
    'a tailor',
    'a wine cellarer',
    'a glassblower',
    'a railway signaller',
    'a stamp dealer',
    'an archaeologist with a brush',
    'a knot maker',
    'a falconer',
    'a midwife',
    'a chimney sweep',
    'a map engraver',
    'a perfumer',
    'a wheelwright',
    'a postal sorter',
    'a tea blender',
    'a referee',
  ],
  place: [
    'a sorting office at night',
    'a darkroom',
    'a greenhouse in winter',
    'a ferry landing',
    'an observatory',
    'a foundry',
    'a cloakroom',
    'a salt works',
    'an anatomy theatre',
    'a puppet workshop',
    'a well in a village',
    'a canal lock',
    'a seed bank',
    'a weighbridge',
    'a bell tower',
    'a flea market',
    'a pharmacy with drawers',
    'a cold store',
    'a paper mill',
    'a dry dock',
    'an allotment',
    'a school chemistry room',
    'a museum store',
    'a swimming bath before it opens',
    'a quarry',
    'a control tower',
    'a print shop',
    'a tram depot',
    'a bakery window',
    'an attic',
  ],
  case: [
    'somebody who hears it and cannot see it',
    'somebody with a deadline tonight',
    'the one who gets the blame if it is wrong',
    'a person on their first day',
    'a customer on the phone who waits for an answer',
    'somebody who trusts what is written',
    'the person who opens the letter',
    'somebody who has done it by hand for twenty years',
    'a small shop on a Friday evening',
    'somebody who reads it on an old phone',
    'the one who has to sign',
    'a stranger who needs it once in their life',
  ],
  genre: [
    'a 1950s weather map',
    'a botanical plate',
    'a silent film with title cards',
    'a shadow play',
    'a railway safety poster',
    'a cookery film',
    'an airline safety card',
    'a museum diorama',
    'a woodcut broadsheet',
    'a nature documentary at night',
    'a sewing-pattern envelope',
    'a chemistry-set manual',
    'a stereoscope card',
    'a tourist map',
    'a court sketch',
    'a pop-up book',
    'an exploded engineering drawing',
    'a public-information film',
    'a star chart',
    'an auction catalogue',
    'a flip book',
    'a paper theatre',
    'a mail-order catalogue',
    'a field guide to birds',
    'a blueprint',
    'a comic strip from 1910',
    'a stained-glass window',
    'a tapestry',
    'an instruction leaflet',
    'a time-lapse of a plant',
  ],
};
const TIRED = [
  'network globe',
  'glowing node',
  'neural network',
  'shield',
  'padlock',
  'brain',
  'robot',
  'rocket',
  'circuit board',
  'dashboard',
  'puzzle piece',
  'traffic light',
  'magnifying glass',
  'iceberg',
  'lightbulb',
  'light bulb',
  'assembly line',
  'conveyor',
  'swiss army knife',
  'superhero',
  'chess',
  'orchestra',
  'conductor',
  'air traffic control',
  'detective',
  'maze',
  'bridge',
  'symphony',
  'lego',
  'building blocks',
  'highway',
  'toolbox',
  'gps',
  'compass',
  'black box',
  'crystal ball',
  'librarian',
  'chef',
  'garden',
];
/** Four words from each well, always the same for the same film. They are there to push the thinking out of its usual place. */
export function draw(seed: number) {
  let s = seed || 1;
  const r = (n: number) => {
    s = (Math.imul(s, 48271) + 11) >>> 0;
    return (s >>> 7) % n;
  };
  return Object.fromEntries(
    Object.entries(WELL).map(([k, v]) => {
      const a = [...v],
        out: string[] = [];
      while (out.length < 4) out.push(a.splice(r(a.length), 1)[0]!);
      return [k, out];
    }),
  ) as Record<string, string[]>;
}
export interface Past {
  film: string;
  sentence: string;
  aspect: string;
  medium: string;
  room: string;
  ground: string;
  fonts: string[];
  light: string;
  instruments: string[];
  materials: string[];
  way?: Partial<Way>;
  poster?: { journey: string; palette: string; press: string };
}
export function checkConcepts(list: Concept[], facts: Facts, past: Past[]): Fault[] {
  const f: Fault[] = [],
    ids = new Set([...facts.facts, ...facts.limits].map((x) => x.id)),
    used = new Set<string>(),
    made: Concept[] = [],
    things = new Set<string>();
  const by: Record<string, number> = {};
  for (const c of list) by[c.source] = (by[c.source] ?? 0) + 1;
  for (const k of ['object', 'trade', 'place', 'genre', 'artefact'])
    if ((by[k] ?? 0) < 2) f.push(fault('concepts', `Only ${by[k] ?? 0} from "${k}"`, 'At least 2 from each: object, trade, place, genre, artefact'));
  if ((by.case ?? 0) < 3)
    f.push(
      fault(
        'concepts',
        `Only ${by.case ?? 0} from "case"`,
        'At least 3: no comparison at all, but one person, one need, and the real thing on a real input, first without the project and then with it',
      ),
    );
  for (const [i, c] of list.entries()) {
    const real = c.source === 'case';
    if (real)
      for (const k of ['person', 'needs', 'without', 'cost', 'with'] as const) {
        const n = wordsOf(c[k] ?? '').length,
          least = k === 'person' ? 2 : 5;
        if (n < least)
          f.push(
            fault(
              c.id,
              n ? `"${k}" has ${n} word${n > 1 ? 's' : ''}, it needs at least ${least}` : `"${k}" is not told`,
              k === 'cost'
                ? 'What does this person lose? Nobody loses anything over an annual report: then take another document, another hour, another person'
                : 'A case is one person, what they need, how it goes without, what that costs them, and the same moment with it',
            ),
          );
      }
    const what = plain(c.object.what);
    // A bare "invoice" says nothing about what it is made of, and becomes a white box.
    if (
      !what
        .replace(
          /\b(an?|the|its?|real|digital|electronic|page|document|invoice|bill|file|screen|form|website|window|browser|code|data|xml|json|pdf|text)s?\b/g,
          '',
        )
        .trim()
    )
      f.push(
        fault(
          c.id,
          `"${c.object.what}" does not say what it is made of`,
          'Right thing, and now its make: as what solid thing, that everybody has held, does it stand on the table? A roll, a ticket, a note, a box with lids, a folded map, a label on a jar',
        ),
      );
    if (/\b(prism|gear|cog|light ?bulb|magnifying glass|rocket|puzzle|shield|robot|brain|bridge|key|funnel|conveyor)s?\b/.test(what))
      f.push(
        fault(c.id, `"${c.object.what}" stands in every second film about software`, 'Take the object from the trade or the place that was drawn for you'),
      );
    if (/\b(balance|(pair of|weighing|kitchen|jeweller'?s|two-pan) scales?|scales of justice|weighbridge)\b/.test(what))
      f.push(
        fault(
          c.id,
          `"${c.object.what}" is what everybody thinks of first when something is checked`,
          'It was understood and remembered, and two of four judges called it the expected picture. Not a machine beside the thing: the thing itself, made solid',
        ),
      );
    if (/^(an? |the )?(loom|scale|bell|toaster)s?$|\b(banknote|pill ?box|strip of (paper )?tickets)\b/.test(what))
      f.push(fault(c.id, `"${c.object.what}" is an example from the card`, 'Find the one that belongs to this project alone'));
    if (things.has(what)) f.push(fault(c.id, `The object "${c.object.what}" is taken already`, 'Every concept has its own'));
    things.add(what);
    const twin = made.find((x) => alike(x.wonder, c.wonder) > 0.72);
    if (twin)
      f.push(
        fault(
          c.id,
          `Its wonder is the one of "${twin.id}"`,
          'Another idea has another picture. What happens in THIS world that nobody has seen, and that could not happen in the others?',
        ),
      );
    else made.push(c);
    if (used.has(c.id)) f.push(fault(c.id, 'Two concepts have this id', 'Give each its own'));
    used.add(c.id);
    const all = plain(`${c.sentence} ${c.first}`),
      t = TIRED.find((x) => new RegExp(`\\b${x}s?\\b`).test(all));
    if (t && c.source !== 'artefact' && !real) f.push(fault(c.id, `"${t}" has been in a thousand films about software`, 'Replace this concept', false));
    for (const d of c.data) if (!ids.has(d.fact)) f.push(fault(c.id, `There is no fact "${d.fact}"`, `Known: ${[...ids].join(', ')}`));
    const left = facts.whole.can.filter((i) => !c.carries.some((x) => x.fact === i));
    if (left.length)
      f.push(
        fault(
          c.id,
          `It does not say how ${left.join(', ')} would look in this world`,
          'A comparison that carries one ability and drops the others becomes a list of props. Find how, or replace the concept',
        ),
      );
    const world = `${c.sentence.split(/because/i)[0]} ${c.first} ${c.maps.map((m) => m.picture).join(' ')} ${c.materials.join(' ')}`,
      strange = c.carries.filter((x) => alike(x.shown, world) === 0);
    if (strange.length > c.carries.length / 2)
      f.push(
        fault(
          c.id,
          `${strange.map((x) => x.fact).join(', ')}: no word of these is in the sentence, first, maps or materials`,
          'Use the things of "maps", and call them by the same words. A new prop for every ability is not an idea',
        ),
      );
    if (!real && !/\bbecause\b/i.test(c.sentence)) f.push(fault(c.id, 'The sentence has no "because"', 'X is a Y, because both Z'));
    if (wordsOf(c.turn).length < 8)
      f.push(
        fault(
          c.id,
          `The turn has ${wordsOf(c.turn).length} words, and that is not enough to see it`,
          'What does the viewer believe, and what do they see when it breaks?',
        ),
      );
    if (
      !real &&
      alike(c.sentence.split(/because/i)[1] ?? '', `${facts.mechanism.decision} ${facts.mechanism.verb} ${facts.mechanism.input} ${facts.mechanism.output}`) <
        0.1
    )
      f.push(fault(c.id, 'What stands after "because" shares no word with the decision', `Use its words. The decision is: ${facts.mechanism.decision}`, false));
    for (const d of list.slice(0, i))
      if (alike(c.first, d.first) > 0.6 && alike(c.sentence.split(/because/i)[0]!, d.sentence.split(/because/i)[0]!) > 0.5)
        f.push(fault(c.id, `It is nearly the same as "${d.id}"`, 'Replace one of them'));
    for (const p of past)
      if (alike(c.sentence.split(/because/i)[0]!, p.sentence.split(/because/i)[0]!) > 0.55)
        f.push(fault(c.id, `It is like the film "${p.film}"`, 'Every film gets a world of its own'));
  }
  return f;
}
export const alive = (list: Concept[], faults: Fault[]) => list.filter((c) => !faults.some((x) => x.where === c.id));

// ---- the contest
export interface Match {
  a: string;
  b: string;
}
export interface Result extends Match {
  winner: string;
  why: string;
}
/** Points after some matches. Each win counts by how good the loser is (Bradley and Terry, 1952). */
export function rank(ids: string[], results: Result[]): { id: string; points: number }[] {
  let p = new Map(ids.map((i) => [i, 1]));
  for (let r = 0; r < 60; r++) {
    const q = new Map<string, number>();
    for (const i of ids) {
      let w = 0.3,
        d = 0.6 / (p.get(i)! + 1);
      for (const m of results)
        if (m.a === i || m.b === i) {
          const o = m.a === i ? m.b : m.a;
          if (m.winner === i) w++;
          d += 1 / (p.get(i)! + p.get(o)!);
        }
      q.set(i, w / d);
    }
    const s = [...q.values()].reduce((a, b) => a + b, 0) / ids.length;
    p = new Map([...q].map(([k, v]) => [k, v / s]));
  }
  return ids.map((id) => ({ id, points: +p.get(id)!.toFixed(3) })).sort((a, b) => b.points - a.points);
}
/** First everybody meets three others. Then the best four meet each other twice, once from each side, because the first of two is liked better for no reason. */
export function matches(ids: string[], results: Result[], round: 1 | 2): Match[] {
  if (round === 1) {
    const m: Match[] = [];
    for (let k = 1; k <= 3; k++)
      ids.forEach((a, i) => {
        const b = ids[(i + k * 2 - 1) % ids.length]!;
        if (a !== b && !m.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))) m.push((i + k) % 2 ? { a, b } : { a: b, b: a });
      });
    return m.slice(0, Math.ceil(ids.length * 1.5));
  }
  const top = rank(ids, results)
      .slice(0, 4)
      .map((x) => x.id),
    m: Match[] = [];
  for (const a of top) for (const b of top) if (a !== b) m.push({ a, b });
  return m;
}
