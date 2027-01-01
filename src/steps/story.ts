// A film of posters, told as data: who travels, what each picture shows, and what is said. Times, noises and music are worked out from it.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { z } from 'zod';
import { GIANTS, JOURNEYS, PALETTES, type GiantName, type Journey } from '../../kit/inks.ts';
import type { Cue, Film, LookFile, SceneFile, Script } from '../film.ts';
import FONTS from '../fonts.json' with { type: 'json' };
import { alike, fault, plain, speech, wordsOf, type Fault } from '../words.ts';
import type { Concept } from './concepts.ts';
import { inProject, numbers, spelled, type Facts } from './facts.ts';

const line = (n: number) =>
    z
      .string()
      .min(1)
      .max(n, { error: (i) => `at most ${n} letters fit there, this has ${String(i.input).length}` }),
  // Models leave a field empty with null as often as they leave it out.
  maybe = <T extends z.ZodType>(t: T) => z.preprocess((v) => (v === null || v === '' ? undefined : v), t.optional());

// ---- the route
/** Letters that look like a poster, and what they are read with. */
export const HEADS: Record<string, string> = {
  Limelight: 'the 1920s, theatres and night trains',
  'Big Shoulders': 'tall and narrow: railways, warehouses, long names',
  Jost: 'geometric and clear, 1930s airlines',
  'Alfa Slab One': 'wood type, fairs, warnings',
  Oswald: 'narrow and strong, tickets and sport',
  Rokkitt: 'machines and workshops',
  Caprasimo: 'round and friendly, food and holidays',
  'Young Serif': 'old books, ministries, medicine',
  Unbounded: 'very wide and loud, short names only',
  Fraunces: 'warm and a little odd, gardens and crafts',
};
export const TEMPO: Record<Journey, number> = { rail: 116, sea: 98, road: 122, air: 106 };
export const SETS: Record<Journey, string[]> = {
  rail: ['reed', 'marimba', 'pluck', 'rhodes', 'glass', 'organ', 'flute'],
  sea: ['flute', 'pluck', 'marimba', 'reed', 'kalimba', 'strings', 'rhodes'],
  road: ['pluck', 'rhodes', 'marimba', 'reed', 'kalimba', 'organ', 'flute'],
  air: ['rhodes', 'glass', 'flute', 'pluck', 'marimba', 'strings', 'reed'],
};
export const RouteSchema = z.object({
  ideas: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]+$/, 'small letters, digits and hyphens'),
        sentence: z.string().min(30).describe('Who travels, where to, what stands in the way, and what gets it through'),
        best: z.string().min(20).describe('The one picture that would be remembered tomorrow'),
      }),
    )
    .min(3)
    .max(6),
  pick: z.string(),
  why: z.string().min(12),
  stops: z
    .array(z.object({ picture: z.string().min(3), means: z.string().min(3) }))
    .min(3)
    .describe('Each thing on the way, and the real part of the project it stands for'),
  breaks: z.string().min(8).describe('Where the comparison stops being true'),
  aspect: z.enum(['16:9', '4:5']),
  journey: z.enum(JOURNEYS),
  palette: z.enum(Object.keys(PALETTES) as [string, ...string[]]),
  press: z.enum(['spray', 'stone', 'cut']),
  letters: z.enum(Object.keys(HEADS) as [string, ...string[]]),
  traveller: z.object({
    kind: z.enum(['paper', 'thing', 'parcel', 'letter', 'card', 'person', 'own']),
    file: maybe(z.string()),
    text: maybe(z.string().max(420)),
    is: z.string().min(12).describe('What it really is in the project'),
  }),
  key: maybe(z.enum(['minor', 'major', 'dorian'])),
});
export type Route = z.infer<typeof RouteSchema>;
export function checkRoute(
  film: Film,
  r: Route,
  before: { film: string; way?: { journey?: string; palette?: string; press?: string } }[],
  name: string,
): Fault[] {
  const f: Fault[] = [];
  if (!r.ideas.some((x) => x.id === r.pick)) f.push(fault('pick', `There is no idea "${r.pick}"`, `One of: ${r.ideas.map((x) => x.id).join(', ')}`));
  r.ideas.forEach((a, i) => {
    const b = r.ideas.slice(0, i).find((q) => alike(q.sentence, a.sentence) > 0.7);
    if (b) f.push(fault(a.id, `It is nearly the same idea as "${b.id}"`, 'Another traveller, another way, or another thing that stops it'));
  });
  const t = r.traveller;
  if (t.kind === 'own') {
    if (!film.has('world.mjs'))
      f.push(
        fault('traveller', 'kind "own" needs film/world.mjs', 'export default (kit) => ({ traveller: (high) => a thing }). Or use one of the ready kinds'),
      );
  } else if (t.kind !== 'person' && !t.file && !t.text)
    f.push(
      fault(
        'traveller',
        'Nothing real stands on it',
        '"file": a picture from film/assets, or "text": real lines of what the program works on, with \\n between them',
      ),
    );
  if (t.kind === 'thing' && !t.file)
    f.push(fault('traveller', 'A thing needs its picture', '"file": one picture of the whole thing on a plain ground. The ground is cut away'));
  if (t.file && !has(film, t.file)) f.push(fault('traveller.file', `${t.file} is not in film/assets`, `There are: ${assets(film)}`));
  if (t.file && /\.(json|xml|txt|md|csv|ya?ml|log)$/i.test(t.file))
    f.push(fault('traveller.file', 'That is text, not a picture', 'Give its most telling lines as "text"'));
  for (const p of before) {
    if (p.film === name || !p.way?.journey) continue;
    const same = (['journey', 'palette', 'press'] as const).filter((k) => p.way![k] === r[k]);
    if (same.length === 3)
      f.push(
        fault('look', `The film "${p.film}" already goes by ${r.journey}, in ${r.palette}, as ${r.press}`, 'Change at least one of the three, better two'),
      );
  }
  return f;
}
const assets = (film: Film) =>
  film
    .sources()
    .filter((x) => x.startsWith('assets/'))
    .map((x) => x.slice(7))
    .join(', ') || 'none yet';
const has = (film: Film, f: string) => film.has(`assets/${f.replace(/^(film\/)?assets\//, '')}`);
/** What the other parts of the engine want to know about a look, from the few things that were chosen. */
export function lookOf(r: Route): LookFile {
  const p = PALETTES[r.palette]!,
    idea = r.ideas.find((x) => x.id === r.pick)!;
  return {
    aspect: r.aspect,
    fps: 30,
    medium: 'poster',
    poster: {
      journey: r.journey,
      palette: r.palette,
      press: r.press,
      traveller: {
        kind: r.traveller.kind,
        ...(r.traveller.file ? { file: basename(r.traveller.file) } : {}),
        ...(r.traveller.text ? { text: r.traveller.text } : {}),
      },
    },
    colours: { iron: p.iron[1], brass: p.brass[1], red: p.red[1], wood: p.wood[1], body: p.body[1], gold: p.gold },
    ink: p.ink,
    quiet: p.iron[1],
    accent: p.accent,
    ground: p.paper,
    fonts: {
      head: r.letters,
      body: ['Jost', 'Rokkitt'].includes(r.letters) ? 'Hanken Grotesk' : 'Jost',
      code: r.press === 'cut' ? 'JetBrains Mono' : 'Courier Prime',
    },
    light: 'studio',
    room: { kind: 'none', colour: p.paper },
    materials: ['printing ink', 'paper'],
    hero: `${r.traveller.is}, on its way`,
    rule: idea.best,
    instruments: SETS[r.journey],
    key: {
      root: { midnight: 'A', riviera: 'D', alpine: 'G', desert: 'E', harbour: 'C', garden: 'F', workshop: 'D' }[r.palette] ?? 'A',
      mode: r.key ?? (['riviera', 'garden', 'alpine'].includes(r.palette) ? 'major' : 'minor'),
    },
    way: { music: 'theme' },
  };
}
/** The same idea in the shape every film keeps its ideas in, so that the board and WHY.md can tell it. */
export const conceptsOf = (r: Route) => ({
  concepts: r.ideas.map((x) => ({
    id: x.id,
    sentence: x.sentence,
    maps: x.id === r.pick ? r.stops : [],
    rule: 'One thing travels through every picture. What stops it is what goes wrong today, and what lets it pass is what the program does.',
    breaks: x.id === r.pick ? r.breaks : '',
    turn: x.best,
    wonder: x.best,
    medium: 'poster',
  })) as unknown as Concept[],
});

// ---- the pictures
type Data = Record<string, unknown>;
interface Beat {
  /** Seconds at which sentence i (from 1) begins and ends. */
  say: (i: number) => number;
  said: (i: number) => number;
  n: number;
  len: number;
  journey: Journey;
}
interface Ready {
  says: string;
  like: string;
  data: z.ZodType;
  /** Until when it has to last at least, once the sentences have their times. */
  needs: (d: Data, b: Omit<Beat, 'len'>) => number;
  sounds: (d: Data, b: Beat) => Cue[];
  sees: (d: Data) => string;
  /** It shows real things of the project. */
  real?: (d: Data) => boolean;
}
const on = { on: maybe(z.number().int().min(1).max(8)) },
  named = (a: number, b: number) => z.preprocess((v) => (typeof v === 'string' ? { name: v } : v), z.object({ name: line(a), line: maybe(line(b)), ...on })),
  noteOf = maybe(z.preprocess((v) => (typeof v === 'string' ? { text: v } : v), z.object({ head: maybe(line(26)), text: line(26), ...on }))),
  sky = maybe(z.enum(['night', 'dawn', 'noon', 'dusk'])),
  list = (d: Data, k: string) => (d[k] as Data[] | undefined) ?? [],
  num = (v: unknown, or: number) => (typeof v === 'number' ? v : or),
  names = (d: Data, k: string) =>
    list(d, k)
      .map((x) => (typeof x === 'string' ? x : String(x.name)))
      .join(', '),
  cue = (at: number, sound: string, loud = 0.6, more: Partial<Cue> = {}): Cue => ({ at: Math.max(0, +at.toFixed(2)), sound, loud, ...more }),
  /** What is heard of the vehicle while it goes. */
  going = (j: Journey, from: number, to: number, loud = 0.5): Cue[] =>
    to - from < 0.4
      ? []
      : j === 'rail'
        ? [
            cue(from, 'clack', loud * 0.5, { times: Math.floor((to - from) / 0.6), every: 0.6, pitch: 0.4 }),
            cue(from + 0.13, 'clack', loud * 0.35, { times: Math.floor((to - from) / 0.6), every: 0.6, pitch: 0.5 }),
          ]
        : j === 'sea'
          ? [cue(from, 'waves', loud, { long: Math.min(6, to - from) })]
          : [cue(from, 'motor', loud * 0.7, { long: Math.min(9, to - from), pitch: j === 'air' ? 1.3 : 0.8 })],
  leaves = (j: Journey, at: number, loud = 0.7): Cue[] =>
    j === 'rail'
      ? [cue(at, 'whistle', loud * 0.8), ...Array.from({ length: 12 }, (_, i) => cue(at + 0.5 + i * 0.52 * 0.93 ** i, 'chuff', loud * 0.9 ** i))]
      : j === 'sea'
        ? [cue(at, 'horn', loud), cue(at + 0.8, 'waves', loud, { long: 4 })]
        : [cue(at, 'motor', loud, { long: 4.5, pitch: j === 'air' ? 1.6 : 1 })];
const THUMP: Partial<Record<GiantName, (at: number) => Cue[]>> = {
  telephone: (t) => [0, 0.95].map((q) => cue(t + q, 'metal', 0.28, { pitch: 3.4, times: 14, every: 0.045 })),
  cup: (t) => [cue(t, 'drop', 0.7, { times: 3, every: 0.3 })],
  bell: (t) => [cue(t + 0.2, 'bell', 0.8), cue(t + 1.6, 'bell', 0.5)],
  lighthouse: (t) => [cue(t, 'horn', 0.6), cue(t, 'waves', 0.5)],
  padlock: (t) => [cue(t, 'metal', 0.6), cue(t + 0.12, 'clack', 0.7)],
  key: (t) => [cue(t, 'scratch', 0.6), cue(t + 0.7, 'clack', 0.9)],
  magnet: (t) => [cue(t + 0.3, 'clack', 0.5, { times: 9, every: 0.14 })],
  bottle: (t) => [cue(t, 'metal', 0.4, { pitch: 2.2 })],
  horn: (t) => [cue(t, 'horn', 0.7, { pitch: 1.5 })],
  letter: (t) => [cue(t, 'paper', 0.9)],
  book: (t) => [cue(t, 'page', 0.9), cue(t + 0.4, 'thud', 0.4)],
  stamp: (t) => [cue(t + 0.3, 'stamp', 1), cue(t + 0.3, 'thud', 0.9)],
  glass: (t) => [cue(t, 'chime', 0.5, { pitch: 2 })],
  hourglass: (t) => [cue(t, 'scratch', 0.35, { times: 3, every: 0.6 })],
  scales: (t) => [cue(t + 0.3, 'metal', 0.5), cue(t + 0.8, 'wood', 0.5)],
  lever: (t) => [cue(t + 0.25, 'switch', 1), cue(t + 0.3, 'thud', 0.8)],
  lantern: (t) => [cue(t, 'spark', 0.7), cue(t + 0.15, 'chime', 0.4)],
  coin: (t) => [cue(t, 'coin', 0.8), cue(t + 0.5, 'coin', 0.4)],
};
export const PICTURES: Record<string, Ready> = {
  clock: {
    says: 'A station clock, seen from below, running in real seconds. For a film with a date or a deadline.',
    like: '{ "time": "23:59:50", "sign": "31 DECEMBER" }',
    data: z.object({
      time: z
        .string()
        .regex(/^\d\d:\d\d(:\d\d)?$/, 'HH:MM:SS')
        .transform((v) => (v.length === 5 ? `${v}:00` : v)),
      sign: maybe(line(18)),
      sky,
    }),
    needs: (_, b) => b.said(b.n) + 1.2,
    sounds: (_, b) => [cue(0.02, 'tick', 0.9, { times: Math.floor(b.len), every: 1, pitch: 0.8 })],
    sees: (d) => `A large station clock from below in the dark, its second hand runs from ${d.time}`,
  },
  board: {
    says: 'A departure board. Its letters turn until the names are there, row by row with your sentences. For "these places, kinds or people are concerned".',
    like: '{ "heading": "ARRIVALS", "date": "1 JAN 2027", "rows": [{ "name": "PDF", "line": "from the office" }, …] }  2 to 5 rows',
    data: z.object({ heading: line(16), date: maybe(line(13)), rows: z.array(named(14, 26)).min(2).max(5), sky }),
    needs: (d, b) => Math.max(b.said(b.n) + 1.2, 1.2 + list(d, 'rows').length * 0.8 + 1.8),
    sounds: (d, b) => {
      const n = list(d, 'rows').length;
      return list(d, 'rows').map((r, i) =>
        cue(num(r.at, b.n > n ? b.say(i + 2) : b.say(1) + ((Math.max(b.say(1), b.len - 2.2) - b.say(1)) * i) / Math.max(1, n - 1)), 'tick', 0.5, {
          times: 13,
          every: 0.045,
        }),
      );
    },
    sees: (d) => `A departure board high above the travellers, its tiles turn until ${names(d, 'rows')} stand there`,
  },
  gate: {
    says: 'A border. People walk through, the barrier falls in front of the traveller at sentence 2. For "this is where it is stopped today". With "opens_on" it opens again.',
    like: '{ "sign": "CUSTOMS", "on": 2 }',
    data: z.object({ sign: maybe(line(16)), ...on, opens_on: maybe(z.number().int().min(2).max(8)), sky }),
    needs: (d, b) => Math.max(num(d.at, b.say(2)) + 2.6, b.said(b.n) + 0.9, num(d.opens_at, 0) + 2.4),
    sounds: (d, b) => {
      const t = num(d.at, b.say(2)) + 0.25;
      return [
        cue(t, 'whoosh', 0.6, { long: 0.5 }),
        cue(t + 0.42, 'thud', 1),
        cue(t + 0.42, 'metal', 0.8),
        ...(d.opens_at ? [cue(num(d.opens_at, 0), 'metal', 0.4), cue(num(d.opens_at, 0) + 0.9, 'chime', 0.5)] : []),
      ];
    },
    sees: (d) => `The way over the border${d.sign ? ` under the sign ${d.sign}` : ''}: people pass, then the barrier falls in front of the traveller`,
  },
  load: {
    says: 'A luggage cart. Two to four real things fall onto it, one with each sentence, each with a label and a value. For "this is what it carries".',
    like: '{ "things": [{ "thing": "case|sack|books|crate|barrel|box", "name": "COFFEE", "value": "6 kg" }, …] }',
    data: z.object({
      things: z
        .array(
          z.object({
            thing: maybe(z.enum(['case', 'sack', 'books', 'crate', 'barrel', 'box'])),
            name: line(14),
            value: maybe(z.preprocess((v) => (typeof v === 'number' ? String(v) : v), line(14))),
            ...on,
          }),
        )
        .min(2)
        .max(4),
      sky,
    }),
    needs: (d, b) => Math.max(b.said(b.n) + 1.4, b.say(1) + list(d, 'things').length * 0.9 + 2),
    sounds: (d, b) => {
      const n = list(d, 'things').length;
      return list(d, 'things').map((r, i) =>
        cue(num(r.at, b.n > n ? b.say(i + 2) : b.say(Math.min(2, b.n)) + ((b.len - 1.6 - b.say(Math.min(2, b.n))) * i) / n) + 0.5, 'thud', 0.9, {
          pitch: 1 + i * 0.12,
        }),
      );
    },
    sees: (d) => `A luggage cart under a lamp; ${names(d, 'things')} fall onto it one after the other`,
  },
  giant: {
    says: `One thing as tall as a tower, and something happens to it at sentence 2. The picture people remember; choose the thing that IS the point of the scene. "thing" is one of: ${Object.entries(
      GIANTS,
    )
      .map(([k, v]) => `${k} (${v})`)
      .join('; ')}. "note" is a small card that is typed over the picture: a real field, code or id, and its value.`,
    like: '{ "thing": "telephone", "note": { "head": "BR-DE-5", "text": "Anna Schmidt" }, "print": "ORDER 7", "on": 2 }',
    data: z.object({ thing: z.enum(Object.keys(GIANTS) as [GiantName, ...GiantName[]]), print: maybe(line(16)), note: noteOf, ...on, sky }),
    needs: (d, b) => Math.max(num(d.at, b.say(2)) + 2.6, b.said(b.n) + 1, 4.4),
    sounds: (d, b) => THUMP[d.thing as GiantName]?.(num(d.at, b.say(2))) ?? [],
    sees: (d) =>
      `A ${d.thing} as tall as a tower against the sun${d.print ? `, on it "${d.print}"` : ''}: ${GIANTS[d.thing as GiantName]?.replace(/`at`/g, 'the second sentence').replace(/`print`/g, 'the words')}`,
  },
  under: {
    says: 'Something stands on the water; at sentence 2 the lens dives, and below the line lies what is really in it. "above": a picture from film/assets, or leave it out for the traveller itself. "from": a text file in film/assets and "below": a piece of the line to begin at; or "below": the lines themselves. For "what you see, and what is inside".',
    like: '{ "above": "invoice.png", "from": "invoice.xml", "below": "<cac:InvoiceLine>", "on": 2 }',
    data: z.object({ above: maybe(z.string()), below: z.string().min(2).max(900), from: maybe(z.string()), ...on, sky }),
    needs: (d, b) => Math.max(num(d.at, b.say(2)) + 4, b.said(b.n) + 1),
    sounds: (d, b) => [
      cue(0.1, 'waves', 0.6, { long: 4 }),
      cue(num(d.at, b.say(2)) - 0.2, 'drop', 0.8, { times: 4, every: 0.22 }),
      cue(num(d.at, b.say(2)), 'whoosh', 0.8, { long: 1.6, pitch: 0.6 }),
    ],
    sees: (d) => `The page stands in the sea like an iceberg; then the lens dives and the real lines ${d.from ? `of ${d.from} ` : ''}lie below the surface`,
    real: () => true,
  },
  queue: {
    says: 'THE PROBLEM AND THE CURE, SEEN. A row of real things in front of one door, each exactly as long as its real number (time, size, price, lines), and the traveller stuck among them. The same row may come back: "state" is "jam" (it arrives and stands still, at sentence 2 "wait" says for how long), "read" (at sentence 2 a light goes along the row and every kind gets its name and number), "sort" (at sentence 2 the long ones go to a side way, or back, and the traveller goes through). Give things and me once, the later scenes take them over. For everything that has many of something and treats them differently: requests, files, findings, jobs, messages, bills.',
    like: '{ "state": "jam|read|sort", "things": [{ "name": "WARDROBES", "value": 90, "show": "90 kg", "goes": "waits|through|back" }, { "name": "SUITCASES", "value": 20, "show": "20 kg" }], "me": { "name": "A POSTCARD", "show": "4 g" }, "wait": "2 days", "door": "THE COUNTER", "side": "FREIGHT", "on": 2 }',
    data: z.object({
      state: z.enum(['jam', 'read', 'sort']),
      things: z
        .array(
          z.object({
            name: line(16),
            value: z.coerce.number().positive(),
            show: maybe(z.preprocess((v) => (typeof v === 'number' ? String(v) : v), line(14))),
            goes: maybe(z.enum(['through', 'waits', 'back'])),
          }),
        )
        .min(1)
        .max(4),
      me: maybe(z.preprocess((v) => (typeof v === 'string' ? { name: v } : v), z.object({ name: line(16), show: maybe(line(14)) }))),
      wait: maybe(line(14)),
      door: maybe(line(14)),
      side: maybe(line(16)),
      ...on,
      sky,
    }),
    needs: (d, b) => Math.max(num(d.at, b.say(2)) + (d.state === 'sort' ? 5 : 3.6), b.said(b.n) + 1),
    sounds: (d, b) => {
      const t = num(d.at, b.say(Math.min(2, Math.max(1, b.n))));
      if (d.state === 'jam') {
        const stop = Math.max(1.6, Math.min(t, 3.4));
        return [
          ...[0, 1, 2, 3, 4].map((i) => cue(stop + i * 0.1, 'thud', 0.8 - i * 0.12)),
          cue(stop + 0.05, 'metal', 0.5),
          ...(d.wait ? [cue(Math.max(t, stop) + 0.35, 'clack', 0.8)] : []),
        ];
      }
      if (d.state === 'read') return [cue(t, 'whoosh', 0.4, { long: 2.4 }), ...list(d, 'things').map((_, i) => cue(t + 0.5 + i * 0.6, 'clack', 0.6))];
      return [cue(t, 'metal', 0.6), cue(t + 0.15, 'whoosh', 0.6, { long: 0.9 }), cue(t + 0.95, 'thud', 0.6), cue(t + 1.8, 'chime', 0.7)];
    },
    sees: (d) =>
      `A row in front of a door, every thing as long as its number (${names(d, 'things')}), the traveller among them: ${d.state === 'jam' ? 'it comes to a halt' : d.state === 'read' ? 'a light goes along it and each gets its name and number' : 'the long ones go aside and the traveller goes through'}`,
  },
  planks: {
    says: 'ONE THING WITH A FAULT IN IT, SEEN. A wall as high as a house, and every plank is a real line of a file, a page, a letter. "line" is the plank that is wrong; with "gap": true a plank is missing before it. The same wall may come back: "state" is "wrong" (at sentence 2 the light falls on it; if it costs somebody something that can be counted, "loses" names it and discs of that run out there, otherwise leave it out), "found" (a light goes down the lines and stops at sentence 2), "mended" (at sentence 2 the plank "fix" slides in, nothing runs any more, the traveller goes on). Give code, line, gap and fix once, in the first of them: all the others show the same wall. For everything that reads, checks or repairs something: code, contracts, forms, settings, documents.',
    like: '{ "state": "wrong|found|mended", "code": "from: Bern\\nto: Lisbon\\nleaves: 21:40\\narrives: 09:15", "line": 4, "gap": true, "fix": "zone: Europe/Zurich", "loses": "THE HOUR", "note": { "head": "TT-07", "text": "no time zone" }, "on": 2 }',
    data: z.object({
      state: z.enum(['wrong', 'found', 'mended']),
      code: z
        .string()
        .refine(
          (v) => v.split('\n').filter((x) => x.trim()).length >= 4 && v.split('\n').filter((x) => x.trim()).length <= 11,
          'four to eleven lines, with \\n between them',
        ),
      line: z.coerce.number().int().min(1).max(12),
      gap: maybe(z.boolean()),
      fix: maybe(z.string().max(60)),
      loses: maybe(line(16)),
      note: noteOf,
      ...on,
      sky,
    }),
    needs: (d, b) => Math.max(num(d.at, b.say(2)) + (d.state === 'mended' ? 3.8 : 3.2), b.said(b.n) + 1),
    sounds: (d, b) => {
      const t = num(d.at, b.say(Math.min(2, Math.max(1, b.n))));
      if (d.state === 'wrong')
        return [
          cue(t, 'wood', 0.9),
          ...(d.loses ? [...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => cue(t + 0.7 + i * 0.22, 'drop', 0.55 - i * 0.04)), cue(t + 1.4, 'clack', 0.6)] : []),
        ];
      if (d.state === 'found') return [cue(0.5, 'whoosh', 0.35, { long: Math.max(0.6, t - 0.5) }), cue(t + 0.1, 'bell', 0.7)];
      return [cue(t + 0.1, 'whoosh', 0.6, { long: 0.7 }), cue(t + 0.72, 'thud', 1), cue(t + 1.3, 'chime', 0.6)];
    },
    real: () => true,
    sees: (d) =>
      `A wall whose planks are real lines${d.gap ? ', and one is missing' : ''}: ${d.state === 'wrong' ? (d.loses ? `${d.loses} runs out there` : 'the fault is seen') : d.state === 'found' ? 'a light goes down the lines and stops at the fault' : 'the right line slides in and it holds'}`,
  },
  city: {
    says: 'A town that grows out of the ground. With "bars" it is a chart: every tower is as high as its real number (2 to 6). With "link" the town is seen from above at sentence 2 and is a code that a telephone can read.',
    like: '{ "bars": [{ "name": "GERMANY", "value": 128, "show": "128 rules" }, …], "lit": "GERMANY" }  or  { "link": "https://…" }',
    data: z
      .object({
        link: maybe(
          z
            .string()
            .max(200)
            .regex(/^https?:\/\/\S+$/, 'a whole address, https://…'),
        ),
        bars: maybe(
          z
            .array(
              z.object({
                name: line(14),
                value: z.coerce.number().min(0),
                show: maybe(z.preprocess((v) => (typeof v === 'number' ? String(v) : v), line(12))),
                ...on,
              }),
            )
            .min(2)
            .max(6),
        ),
        lit: maybe(z.string()),
        ...on,
        sky,
      })
      .refine((d) => !!d.link !== !!d.bars, 'either "bars" or "link"'),
    needs: (d, b) => (d.link ? Math.max(num(d.at, b.say(2)) + 5, b.said(b.n) + 1) : Math.max(b.said(b.n) + 1.4, 2.4 + list(d, 'bars').length * 0.8)),
    sounds: (d, b) =>
      d.link
        ? [
            cue(0.1, 'wood', 0.4, { times: 14, every: 0.09 }),
            cue(num(d.at, b.say(2)) - 1.2, 'whoosh', 0.7, { long: 2.4 }),
            cue(num(d.at, b.say(2)) + 1.8, 'chime', 0.6, { times: 3, every: 0.12 }),
          ]
        : list(d, 'bars').map((_, i) =>
            cue(b.n > list(d, 'bars').length ? b.say(i + 2) : 0.3 + (i * Math.max(1, b.len * 0.45)) / list(d, 'bars').length, 'wood', 0.5, {
              times: 5,
              every: 0.09,
              pitch: 0.8 + i * 0.1,
            }),
          ),
    sees: (d) =>
      d.link
        ? 'A red town grows; seen from straight above it is a code that a telephone can read'
        : `A skyline at dusk whose towers are real numbers: ${names(d, 'bars')}`,
    real: () => true,
  },
  sectors: {
    says: 'A round town from above, cut into 3 to 8 parts; one lights up at sentence 2 while the others go dark. For "exactly this one".',
    like: '{ "names": ["1","2","3","4","5","6"], "lit": 1, "note": { "head": "city", "text": "SECTOR1" }, "on": 2 }',
    data: z
      .object({
        names: z
          .array(z.preprocess((v) => (typeof v === 'number' ? String(v) : v), line(12)))
          .min(3)
          .max(8),
        lit: z.coerce.number().int().min(1).max(8),
        note: noteOf,
        ...on,
        sky,
      })
      .refine((d) => d.lit <= d.names.length, '"lit" counts the names from 1'),
    needs: (d, b) => Math.max(num(d.at, b.say(2)) + 3.2, b.said(b.n) + 1),
    sounds: (d, b) => [
      cue(num(d.at, b.say(2)) - 1.6, 'tick', 0.6, { times: (d.names as string[]).length, every: 0.07 }),
      cue(num(d.at, b.say(2)), 'switch', 1),
      cue(num(d.at, b.say(2)) + 0.05, 'chime', 0.5),
    ],
    sees: (d) => `A round town from above cut into ${(d.names as string[]).length} parts; a beam falls on "${(d.names as string[])[num(d.lit, 1) - 1]}"`,
  },
  points: {
    says: 'One line becomes many: 2 to 7 signs stand at the ends, the points are set at sentence 2 and the lines light up in their colours; at sentence 3 everything drives off. "code" is the real order that does it. For "one input, many results". The best picture for the scene "whole" or the turn.',
    like: '{ "ways": [{ "name": "PDF", "line": "for people" }, …], "code": "npx tool build in.json" }',
    data: z.object({ ways: z.array(named(13, 20)).min(2).max(7), code: maybe(z.string().max(420)), ...on, go_on: maybe(z.number().int().min(2).max(8)), sky }),
    needs: (d, b) =>
      Math.max(Math.max(num(d.go, b.n > 2 ? b.say(3) : num(d.at, b.say(Math.min(2, b.n)) + 0.5) + 1.6), num(d.at, 0) + 1.2) + 4.6, b.said(b.n) + 1.2),
    sounds: (d, b) => {
      const t = num(d.at, b.say(Math.min(2, b.n)) + 0.5),
        n = list(d, 'ways').length,
        go = Math.max(num(d.go, b.n > 2 ? b.say(3) : t + 1.6), t + 1.2);
      return [
        ...(d.code ? [cue(0.5, 'key', 0.35, { times: 12, every: 0.08 })] : []),
        cue(t, 'switch', 0.9),
        cue(t + 0.3, 'metal', 0.9, { pitch: 0.6 }),
        cue(0.3, 'tick', 0.5, { times: n, every: 0.14 }),
        ...leaves(b.journey, go, 0.7),
      ];
    },
    sees: (d) => `The way splits: from one line run coloured lines to ${names(d, 'ways')}, and one departs on each`,
    real: (d) => !!d.code,
  },
  compare: {
    says: 'The wrong one stays behind. What it says is laid beside what is true: "says" at sentence 2, "real" at sentence 3, then the others leave without it at sentence 4. For the fault, with real numbers.',
    like: '{ "says": { "label": "THE FILE SAYS", "value": "2,486.56" }, "real": { "label": "ITS LINES ADD UP TO", "value": "2,468.56" }, "rule": "BR-CO-16", "by": "18.00 too much" }',
    data: z.object({
      says: z.object({ label: line(26), value: z.preprocess((v) => (typeof v === 'number' ? String(v) : v), line(16)) }),
      real: z.object({ label: line(26), value: z.preprocess((v) => (typeof v === 'number' ? String(v) : v), line(16)) }),
      rule: maybe(line(24)),
      by: maybe(line(18)),
      ...on,
      sky,
    }),
    needs: (d, b) => Math.max(num(d.at, b.say(Math.min(2, b.n))) + 5, (b.n > 3 ? b.say(4) : 0) + 3, b.said(b.n) + 1.4),
    sounds: (d, b) => {
      const a = num(d.at, b.say(Math.min(2, b.n))) + 0.2,
        c = b.n > 2 ? b.say(3) : a + 1.6;
      return [
        cue(a, 'paper', 0.7),
        cue(c, 'thud', 0.8),
        cue(c + 0.05, 'wrong', 0.8),
        ...leaves(b.journey, b.n > 3 ? b.say(4) : Math.max(c + 1.2, b.len - 2.6), 0.4),
      ];
    },
    sees: (d) => `The traveller stays behind on the platform; a paper beside it says ${(d.says as Data).value} against ${(d.real as Data).value}`,
    real: () => true,
  },
  checks: {
    says: 'Somebody walks along and strikes one wheel after the other with a hammer, and it rings (on a ship or a plane: round windows, and each one lights up). 3 to 7 checks with their names. For "this is why you can believe it".',
    like: '{ "names": [{ "name": "CEN", "line": "the standard" }, …] }',
    data: z.object({ names: z.array(named(13, 18)).min(3).max(7), ...on, sky }),
    needs: (d, b) => Math.max(num(d.at, b.say(1) + 0.5) + list(d, 'names').length * 0.85 + 1.2, b.said(b.n) + 1),
    sounds: (d, b) => {
      const n = list(d, 'names').length,
        from = num(d.at, b.say(1) + 0.5),
        each = Math.min(1.5, Math.max(0.6, (b.len - from - 1.1) / Math.max(1, n - 1)));
      return list(d, 'names').map((_, i) => cue(from + i * each, 'ring', 0.8, { pitch: 2 ** ([0, 3, 7, 8, 7, 3, 12][i % 7]! / 12) }));
    },
    sees: (d) => `A hammer goes along the wheels and strikes each one: ${names(d, 'names')}`,
  },
  counter: {
    says: 'The real program behind the glass of a booking office: 1 to 6 pictures from film/assets, one after the other with your sentences. The proof. Use it if there is a page, a window or a rendered result.',
    like: '{ "sign": "OPEN ALL NIGHT", "screens": [{ "file": "form.jpg" }, { "file": "result.jpg", "on": 2 }] }',
    data: z.object({
      sign: maybe(line(20)),
      screens: z
        .array(z.preprocess((v) => (typeof v === 'string' ? { file: v } : v), z.object({ file: z.string(), ...on })))
        .min(1)
        .max(6),
      sky,
    }),
    needs: (d, b) => Math.max(1.2 + list(d, 'screens').length * 2.4, b.said(b.n) + 1.2, 5),
    sounds: (d, b) => [
      cue(0.4, 'metal', 0.4, { pitch: 3 }),
      ...list(d, 'screens')
        .slice(1)
        .map((q, i) => cue(num(q.at, b.n > i + 1 ? b.say(i + 2) : (b.len * (i + 1)) / list(d, 'screens').length), 'clack', 0.5)),
    ],
    sees: (d) =>
      `The real program at work behind the brass counter: ${list(d, 'screens')
        .map((x) => x.file)
        .join(', ')}`,
    real: () => true,
  },
  wall: {
    says: 'All posters so far hang side by side on the wall, and the traveller walks past. Needs nothing. For "all of these". Good after four or five stops, once in a film.',
    like: '{ }',
    data: z.object({ scenes: maybe(z.array(z.string()).min(3).max(8)), sky }),
    needs: (_, b) => Math.max(5, b.said(b.n) + 1.4),
    sounds: (_, b) => [cue(0.3, 'wood', 0.35, { times: Math.min(9, Math.floor(b.len / 0.5)), every: 0.42 })],
    sees: () => 'The posters of the film so far hang side by side on a tiled wall, and the traveller walks past them',
  },
  pass: {
    says: 'From a window: 1 to 3 places go by where it does not stop. For what it does not do, said honestly and in one breath.',
    like: '{ "stops": [{ "name": "SPAIN", "line": "not yet" }, …] }',
    data: z.object({ stops: z.array(named(12, 20)).min(1).max(3), sky }),
    needs: (d, b) => Math.max(b.said(b.n) + 1.4, list(d, 'stops').length * 2.4 + 1.4),
    sounds: (_, b) => going(b.journey, 0, b.len, 0.7),
    sees: (d) => `Through a window ${names(d, 'stops')} go by without a stop`,
  },
  travel: {
    says: 'Along with it, out in the open; 0 to 3 signs come up and go by. For speed, for distance, or to breathe between two stops.',
    like: '{ "signs": [{ "name": "0.4 s", "line": "for the whole book" }] }',
    data: z.object({ signs: maybe(z.array(named(12, 20)).max(3)), sky }),
    needs: (d, b) => Math.max(5, b.said(b.n) + 1.2, list(d, 'signs').length * 2 + 2),
    sounds: (_, b) => [...going(b.journey, 0, b.len, 0.8), cue(0.2, 'wind', 0.4, { long: 4 })],
    sees: (d) => `It travels through open country${list(d, 'signs').length ? ` past the signs ${names(d, 'signs')}` : ''}`,
  },
  depart: {
    says: 'The end: it leaves with fireworks, and over it stand the name, one line, how to begin and the address. With "time" the clock strikes first, at sentence 1. "line" is the sentence under the name; the address and the start line come from your facts.',
    like: '{ "time": "23:59:57", "medal": "00:00" }  or  { }',
    data: z.object({
      time: maybe(
        z
          .string()
          .regex(/^\d\d:\d\d(:\d\d)?$/, 'HH:MM:SS')
          .transform((v) => (v.length === 5 ? `${v}:00` : v)),
      ),
      medal: maybe(line(6)),
      sky,
    }),
    needs: (d, b) => Math.max(b.said(b.n) + 4, (d.time ? b.said(1) + 0.6 : 0) + 6),
    sounds: (d, b) => {
      const cut = d.time ? b.said(1) + 0.6 : 0,
        go = Math.max(cut + 0.8, b.n > 1 ? b.say(d.time ? 2 : 1) - 0.2 : 1.2);
      return [
        ...(d.time ? [cue(b.say(1) + 0.1, 'bell', 1)] : []),
        ...leaves(b.journey, go, 0.8),
        ...[0.3, 1, 1.9, 2.7, 3.4, 4.3].filter((x) => go + x < b.len - 1).map((x, i) => cue(go + x, 'burst', 0.8 - i * 0.08, { pan: (i % 3) * 0.4 - 0.4 })),
      ];
    },
    sees: () => 'It leaves along its way into the sun under fireworks, and the name stands large above it',
  },
  own: {
    says: 'A picture of your own, in film/shots/<id>.mjs (guide "own"). "place": one word for where it happens; pictures with the same place are one picture that goes on.',
    like: '{ "place": "orchard" }',
    data: z.looseObject({ place: maybe(z.string().max(30)) }),
    needs: (_, b) => Math.max(4, b.said(b.n) + 1.2),
    sounds: () => [],
    sees: () => '',
  },
};

// ---- the story
const Sentence = z.preprocess(
  (v) => (typeof v === 'string' ? { text: v } : v),
  z.object({
    text: z.string().min(2),
    say: maybe(z.string()),
    fact: maybe(z.union([z.array(z.string()), z.string().transform((x) => [x])])),
    wait: maybe(z.number().min(0).max(4)),
  }),
);
export const StorySchema = z.object({
  title: z.string().min(1),
  bpm: maybe(z.number().min(70).max(150)),
  silent: maybe(z.string()),
  scenes: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z][a-z0-9-]*$/, 'small letters, digits and hyphens'),
        job: z.enum(['open', 'break', 'name', 'whole', 'part', 'proof', 'turn', 'return']),
        picture: z.enum(Object.keys(PICTURES) as [string, ...string[]]),
        with: z.record(z.string(), z.unknown()).default({}),
        title: maybe(line(22)),
        line: maybe(z.union([line(52), z.array(line(52)).min(1).max(2)])),
        says: z.preprocess((v) => (typeof v === 'string' ? [v] : (v ?? [])), z.array(Sentence).max(6)),
        fact: maybe(z.union([z.array(z.string()), z.string().transform((x) => [x])])),
        link: maybe(z.string()),
        sees: maybe(z.string()),
        sounds: maybe(z.array(z.object({ on: z.number().int().min(0).max(8), sound: z.string(), after: maybe(z.number()), loud: maybe(z.number()) }))),
      }),
    )
    .min(6)
    .max(18),
});
export type Story = z.infer<typeof StorySchema>;
type Told = Story['scenes'][number];
const OWN = ['id', 'job', 'picture', 'with', 'title', 'line', 'says', 'fact', 'link', 'sees', 'sounds'];
/** What belongs into "with" is often put beside it, and the name of a list is often another one. */
export function loosen(d: Data): Data {
  if (!Array.isArray(d.scenes)) return d;
  return {
    ...d,
    scenes: d.scenes.map((raw) => {
      if (!raw || typeof raw !== 'object') return raw as unknown;
      const s = { ...(raw as Data) };
      if (s.picture && typeof s.picture === 'object') {
        const { picture, kind, name, type, ...rest } = s.picture as Data;
        s.with = { ...rest, ...((s.with as Data) ?? {}) };
        s.picture = picture ?? kind ?? type ?? name;
      }
      const more = Object.entries(s).filter(([k]) => !OWN.includes(k));
      if (more.length) {
        s.with = { ...Object.fromEntries(more), ...((s.with as Data) ?? {}) };
        for (const [k] of more) delete s[k];
      }
      // The words at the foot are not data of a picture, wherever they were put.
      const w = s.with as Data | undefined;
      if (w && typeof w === 'object' && !Array.isArray(w))
        for (const k of ['title', 'line'] as const)
          if (typeof w[k] === 'string') {
            const { [k]: put, ...rest } = w;
            s.with = { ...(s.with as Data), ...rest };
            delete (s.with as Data)[k];
            s[k] ??= put;
          }
      return s;
    }),
  };
}
/** Zod's words for a picture's data, with the place they belong to. */
function wrongWall(id: string, d: Data): Fault[] {
  const f: Fault[] = [],
    n = String(d.code)
      .split('\n')
      .filter((q) => q.trim()).length;
  if (Number(d.line) > n + (d.gap ? 1 : 0))
    f.push(fault(id, `There is no line ${d.line}, the wall has ${n}`, 'Count the lines of "code" from 1, empty ones not'));
  if (d.state === 'mended' && !d.fix)
    f.push(fault(id, '"mended" needs the right line', '"fix": the line as it should be, as the program or its documents give it'));
  return f;
}
export function readData(s: Story): { story: Story; faults: Fault[] } {
  // The row of a queue and the wall of planks are given once. Where they come back they are the same.
  const KEEP: Record<string, string[]> = { queue: ['things', 'me', 'door'], planks: ['code', 'line', 'gap', 'fix'] },
    given = (kind: string) => {
      const keep = KEEP[kind];
      if (!keep) return {};
      const all = s.scenes.filter((x) => x.picture === kind).map((x) => (x.with ?? {}) as Data);
      return Object.fromEntries(
        keep.flatMap((k) =>
          all
            .filter((d) => d[k] !== undefined && d[k] !== null)
            .map((d) => [k, d[k]] as const)
            .slice(0, 1),
        ),
      );
    };
  const faults: Fault[] = [],
    scenes = s.scenes.map((y) => {
      const x = KEEP[y.picture] ? { ...y, with: { ...(y.with as Data), ...given(y.picture) } } : y;
      const p = PICTURES[x.picture]!,
        r = p.data.safeParse(x.with ?? {});
      if (r.success) {
        if (x.picture === 'planks') faults.push(...wrongWall(x.id, r.data as Data));
        return { ...x, with: r.data as Data };
      }
      for (const i of r.error.issues.slice(0, 4))
        faults.push(fault(`${x.id}, ${x.picture}: ${i.path.join('.') || 'with'}`, i.message, `"with" of ${x.picture}: ${p.like}`));
      return x;
    });
  return { story: { ...s, scenes }, faults };
}

// ---- the time
const half = (v: number) => Math.ceil(v * 2 - 1e-6) / 2;
/** Turns "on": 2 into the second at which sentence 2 begins, wherever it stands. */
const timed = (v: unknown, say: (i: number) => number): unknown => {
  if (Array.isArray(v)) return v.map((x) => timed(x, say));
  if (!v || typeof v !== 'object') return v;
  const o: Data = {};
  for (const [k, x] of Object.entries(v)) {
    if (k === 'on') o.at = say(x as number);
    else if (k === 'opens_on') o.opens_at = say(x as number);
    else if (k === 'go_on') o.go = say(x as number);
    else if (x !== undefined) o[k] = timed(x, say);
  }
  return o;
};
/** Lays the story out in time. `long` gives the seconds of every sentence, from a real voice; without it they are estimated. */
export function layOut(s: Story, look: LookFile, f: Facts, long?: number[]): { script: Script; shots: Record<string, Data> } {
  const journey = look.poster!.journey,
    bpm = s.bpm ?? TEMPO[journey],
    beat = 60 / bpm,
    shots: Record<string, Data> = {};
  let at = 0;
  const scenes = s.scenes.map((x, no): SceneFile => {
    let t = no ? 0.35 : 0.9;
    const says = x.says.map((q, i) => {
        t += (q.wait ?? 0) + (i ? 0.32 : 0);
        const d = long?.[at] ?? speech(q.say ?? q.text);
        at++;
        const o = { from: +t.toFixed(2), to: +(t + d).toFixed(2) };
        t = o.to;
        return o;
      }),
      n = says.length,
      // A picture may ask for more sentences than there are. Then what it does is spread over the time after the last one.
      say = (i: number) => says[i - 1]?.from ?? (n ? says[n - 1]!.to + 0.2 + (i - n - 1) * 1.2 : 0.4 + (i - 1) * 1.6),
      said = (i: number) => says[i - 1]?.to ?? (n ? says[n - 1]!.to : 1.6),
      p = PICTURES[x.picture]!,
      d = timed(x.with, say) as Data,
      beats = Math.max(4, half(p.needs(d, { say, said, n, journey }) / beat / 2) * 2),
      len = beats * beat,
      last = x.picture === 'depart',
      lines = last ? [] : x.line ? [x.line].flat() : [],
      words: SceneFile['words'] = last
        ? [
            { text: x.title ?? f.product, from: 0.4, to: len, role: 'title' },
            { text: [x.line ?? f.whole.does].flat()[0]!, from: 0.4, to: len, role: 'line' },
            ...(f.whole.start && !plain(f.address).includes(plain(f.whole.start)) ? [{ text: f.whole.start, from: 0.4, to: len, role: 'code' }] : []),
            { text: f.address.replace(/^https?:\/\/(www\.)?|\/$/g, ''), from: 0.4, to: len, role: 'small' },
          ]
        : [
            ...(x.title ? [{ text: x.title, from: 0.3, to: len, role: 'title' }] : []),
            ...lines.map((text, i) => ({ text, from: i ? len / 2 : 0.45, to: i || lines.length < 2 ? len : len / 2, role: 'line' })),
          ],
      own = (x.sounds ?? []).map((c): Cue => ({ at: Math.min(len - 0.1, (c.on ? say(c.on) : 0) + (c.after ?? 0)), sound: c.sound, loud: c.loud ?? 0.7 }));
    // Things that need times the engine did not get from the picture get the ones it plays by itself.
    shots[x.id] = { picture: x.picture, ...d };
    const facts = x.fact ?? [];
    return {
      id: x.id,
      beats,
      job: x.job,
      ...(x.link ? { link: x.link } : {}),
      sees: x.sees ?? p.sees(d),
      changes: p.says.split('. ')[0]!,
      says: x.says.map((q, i) => ({
        at: says[i]!.from,
        text: q.text,
        ...(q.say ? { say: q.say } : {}),
        ...(q.fact?.length || facts.length ? { fact: q.fact ?? facts } : {}),
      })),
      words,
      cues: [...p.sounds(d, { say, said, n, len, journey }), ...own].filter((c) => c.at < len).map((c) => ({ ...c, at: Math.max(0, c.at) })),
      ...(p.real?.(d) ? { proof: true } : {}),
    };
  });
  return { script: { title: s.title, bpm, ...(s.silent ? { silent: s.silent } : {}), scenes }, shots };
}
/** Who plays where. One tune goes through the film, and every stop has another instrument; where it goes wrong it is half a tone off. */
export function scoreOf(s: Script, look: LookFile, shots: Record<string, Data>) {
  const set = look.instruments.length > 2 ? look.instruments : SETS[look.poster!.journey],
    minor = look.key.mode !== 'major',
    scenes: Record<string, { play: string[]; energy: number; off?: true }> = {};
  let i = 0;
  for (const x of s.scenes) {
    const pic = shots[x.id]?.picture,
      lead = set[i % set.length]!;
    if (x.job === 'return') scenes[x.id] = { play: [set[0]!, set[1 % set.length]!, set[2 % set.length]!], energy: 3 };
    else if (x.job === 'whole' || pic === 'wall') scenes[x.id] = { play: [lead, set[(i + 1) % set.length]!, set[(i + 2) % set.length]!], energy: 3 };
    else if (pic === 'compare') scenes[x.id] = { play: [lead], energy: 1, off: true };
    else if (x.job === 'open' || pic === 'clock') scenes[x.id] = { play: [lead], energy: 1 };
    else if (pic === 'gate' || x.job === 'break') scenes[x.id] = { play: [lead], energy: 1 };
    else scenes[x.id] = { play: [lead], energy: 2 };
    i++;
  }
  return { chords: minor ? [1, 1, 4, 4, 1, 5, 6, 5] : [1, 1, 4, 5, 6, 4, 2, 5], scenes };
}

// ---- what is wrong with it
const strings = (v: unknown, skip = new Set<string>()): string[] =>
  typeof v === 'string'
    ? [v]
    : typeof v === 'number'
      ? [String(v)]
      : Array.isArray(v)
        ? v.flatMap((x) => strings(x, skip))
        : v && typeof v === 'object'
          ? Object.entries(v).flatMap(([k, x]) => (skip.has(k) ? [] : strings(x, skip)))
          : [];
const SKIP = new Set([
  'on',
  'opens_on',
  'go_on',
  'at',
  'lit',
  'sky',
  'file',
  'above',
  'from',
  'thing',
  'link',
  'time',
  'medal',
  'names',
  'below',
  'code',
  'fix',
  'line',
  'scenes',
]);
/** The files named in a picture are brought into film/assets when they lie somewhere else in the project. */
export function bring(film: Film, s: Story): Fault[] {
  const f: Fault[] = [],
    one = (where: string, file: unknown, kind: 'picture' | 'text') => {
      if (typeof file !== 'string') return file;
      const name = file.replace(/^(\.\/)?(film\/|lanternist-film\/)?(assets\/)?/, ''),
        short = basename(name);
      if (kind === 'picture' && !/\.(png|jpe?g|webp|svg|gif)$/i.test(name)) f.push(fault(where, `${file} is not a picture`, 'A png, jpg, webp or svg'));
      if (film.has(`assets/${name}`)) return name;
      if (film.has(`assets/${short}`)) return short;
      const from = [resolve(film.project, file), film.path('research', short), film.path(name)].find(
        (p) => existsSync(p) && resolve(p).startsWith(film.project),
      );
      if (!from) {
        f.push(
          fault(
            where,
            `${file} is not there`,
            `In film/assets are: ${assets(film)}. ${kind === 'picture' ? 'Take one with the tool photograph, or choose another picture for this scene' : 'Or give the lines themselves as "below"'}`,
          ),
        );
        return file;
      }
      mkdirSync(film.path('assets'), { recursive: true });
      copyFileSync(from, film.path('assets', short));
      return short;
    };
  for (const x of s.scenes) {
    const d = x.with as Data;
    if (d.above) d.above = one(`${x.id}: above`, d.above, 'picture');
    if (d.from) d.from = one(`${x.id}: from`, d.from, 'text');
    for (const q of Array.isArray(d.screens) ? (d.screens as Data[]) : []) q.file = one(`${x.id}: screens`, q.file, 'picture');
  }
  return f;
}
/** Pictures that are lists. One of them is enough for a film. */
const LISTS = ['points', 'checks', 'pass', 'wall'],
  // These may come back as often as the story needs them. A great thing or a journey that comes back says nothing new.
  STAYS = ['queue', 'planks', 'gate', 'compare', 'city', 'board', 'counter', 'under', 'clock', 'load'],
  placeOf = (x: Told) => (x.picture === 'own' ? `own ${(x.with as Data).place ?? x.id}` : x.picture);
/** The picture the film stays in: the one that is there most often. */
export function homeOf(s: Story) {
  const n = new Map<string, number>();
  for (const x of s.scenes) if (x.picture === 'own' || STAYS.includes(x.picture)) n.set(placeOf(x), (n.get(placeOf(x)) ?? 0) + 1);
  const [name, times] = [...n].sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
  return { name, times, last: s.scenes.findLastIndex((x) => placeOf(x) === name) };
}
export function checkHome(s: Story): Fault[] {
  const f: Fault[] = [],
    home = homeOf(s),
    way = s.scenes.filter((x) => x.picture !== 'depart'),
    side = way.filter((x) => placeOf(x) !== home.name),
    places = new Set(side.map(placeOf)),
    lists = way.filter((x) => LISTS.includes(x.picture)),
    after = way.slice(home.last + 1);
  if (home.times < 3 || home.times < way.length * 0.4)
    f.push(
      fault(
        'script',
        home.times < 2 ? 'Every scene is another picture' : `The film comes back to "${home.name}" only ${home.times} times in ${way.length} scenes`,
        `One picture of the problem has to stay: at least three scenes and 40 % of them, first as it is today, then with the project at work, then what came of it. "queue" and "planks" are made for it, and ${STAYS.slice(
          2,
        )
          .map((x) => `"${x}"`)
          .join(', ')} may come back with other data. Pictures of your own belong together when they have the same "place"`,
      ),
    );
  if (places.size > 4)
    f.push(
      fault(
        'script',
        `${places.size} other pictures beside the one that stays: ${[...places].join(', ')}`,
        'Four at most. Every new picture makes the viewer begin again. All four judges of our best film named that its worst fault: "a parade of charts, train and road forks"',
      ),
    );
  if (lists.length > 1)
    f.push(
      fault(
        'script',
        `${lists.length} lists: ${lists.map((x) => `${x.id} (${x.picture})`).join(', ')}`,
        'One at most. Choose the one that matters, leave the other out',
      ),
    );
  if (home.times >= 3 && after.length > 2)
    f.push(
      fault(
        'script',
        `${after.length} more scenes come after "${home.name}" was seen for the last time: ${after.map((x) => x.id).join(', ')}`,
        'Two at most, then the end. When the problem is solved the story is over. What still has to be told belongs before that, or takes place in the picture that stays',
      ),
    );
  return f;
}
export function checkStory(film: Film, s: Story, facts: Facts, free: boolean): Fault[] {
  const f: Fault[] = [],
    all = [...facts.facts, ...facts.limits],
    evidence = all.map((x) => `${x.says} ${x.number ?? ''} ${x.quote}`).join(' \n ') + facts.scene + facts.whole.does + facts.whole.now,
    known = new Set([
      ...numbers(evidence),
      ...(evidence.replace(/(\d)[,\u202f ](?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) ?? []).map(Number),
      ...spelled(evidence),
    ]),
    files = [...new Set(all.map((x) => x.file))].map((x) => inProject(film.project, x) ?? '').join('\n'),
    seen = new Map<string, string>(),
    home = homeOf(s),
    count: Record<string, number> = {};
  s.scenes.forEach((x, i) => {
    const d = x.with as Data;
    count[x.picture] = (count[x.picture] ?? 0) + 1;
    // Every number in a picture is a claim, like one that is said.
    for (const q of [...strings(d, SKIP), x.title ?? '', ...[x.line ?? ''].flat()]) {
      // An address or a path is no claim about a number.
      const odd = (
        q
          .replace(/(?:https?:\/\/|\/)\S*|\S+\/\S+\/\S*/g, ' ')
          .replace(/(\d),(?=\d{3})/g, '$1')
          .match(/(?<![\w.])\d+(?:\.\d+)?/g) ?? []
      )
        .map(Number)
        .filter((n) => n > 2 && !known.has(n));
      if (odd.length)
        f.push(
          fault(
            `${x.id}: "${q}"`,
            `${odd.join(', ')} stands in no quotation`,
            'Use a number from your facts, or add the fact: submit { "more_facts": [ … ] } first',
          ),
        );
    }
    // Lines that are shown as real have to be real.
    const real = x.picture === 'under' ? (d.from ? '' : String(d.below ?? '')) : String(d.code ?? '');
    if (real) {
      const flat = (q: string) => q.replace(/\s+/g, ''),
        from = flat(files + all.map((q) => q.quote).join('\n') + (facts.whole.start ?? '') + facts.address + sourceText(film)),
        lines = real
          .split('\n')
          .map(flat)
          .filter((q) => q.length > 6);
      const made = lines.filter((q) => !from.includes(q));
      if (made.length > lines.length / 2)
        f.push(
          fault(
            `${x.id}: ${x.picture === 'under' ? 'below' : 'code'}`,
            `These lines are in no file of the project: "${real
              .split('\n')
              .find((q) => flat(q) === made[0])
              ?.trim()
              .slice(0, 70)}"`,
            'Copy real lines from an example, the README, or output you saved under film/research',
          ),
        );
    }
    if (d.from) {
      const text = film.has(`assets/${d.from}`) ? readFileSync(film.path('assets', String(d.from)), 'utf8') : '';
      if (text && !text.includes(String(d.below)))
        f.push(
          fault(
            `${x.id}: below`,
            `"${String(d.below).slice(0, 60)}" is not in ${d.from}`,
            'A short piece of one line that is in that file, word for word. The picture begins there',
          ),
        );
    }
    const key =
      x.picture === 'giant'
        ? `giant ${d.thing}`
        : x.picture === 'city'
          ? `city ${d.link ? 'link' : 'bars'}`
          : x.picture === 'queue' || x.picture === 'planks'
            ? `${x.picture} ${d.state}`
            : x.picture;
    const stays = x.picture === home.name && !['queue', 'planks'].includes(x.picture);
    if (seen.has(key) && x.picture !== 'own' && !stays)
      f.push(
        fault(
          x.id,
          `"${key}" is in the film twice, also in "${seen.get(key)}"`,
          'Only the picture the film stays in comes back. Another one, or put the two together',
        ),
      );
    if (stays && s.scenes.some((q, k) => k < i && q.picture === x.picture && JSON.stringify(q.with) === JSON.stringify(x.with)))
      f.push(fault(x.id, `"${x.picture}" comes back with the same data`, 'Something has changed since the last time. Show that'));
    seen.set(key, x.id);
    if (i && s.scenes[i - 1]!.picture === 'giant' && s.scenes[i - 2]?.picture === 'giant' && s.scenes[i - 3]?.picture === 'giant' && x.picture === 'giant')
      f.push(fault(x.id, 'Four great things in a row', 'Put another kind of picture between them'));
    if (/^(stop|step|part|scene|chapter|act|reason)\s+(\d+|one|two|three|four|five|six)\b|^the (proof|turn|break|end|real program)$/i.test(x.title ?? ''))
      f.push(fault(`${x.id}: "${x.title}"`, 'That is a place in the film, and tells a visitor nothing', 'What happens in the picture, in one to three words'));
    const prev = s.scenes[i - 1];
    if (prev && prev.picture === 'giant' && x.picture === 'giant' && ((prev.with as Data).sky ?? 'dusk') === (d.sky ?? 'dusk'))
      f.push(fault(x.id, `Two great things in a row under the same sky ("${d.sky ?? 'dusk'}")`, 'Another sky, or another picture between them'));
    if (
      x.picture === 'under' &&
      !d.from &&
      String(d.below ?? '')
        .split('\n')
        .filter((q) => q.trim()).length < 3
    )
      f.push(
        fault(
          x.id,
          'One line alone leaves the picture empty',
          'Three to twelve real lines that belong together, with \\n between them, or "from": a text file',
        ),
      );
    if (x.picture === 'queue') {
      const v = list(d, 'things').map((q) => Number(q.value));
      if (v.length > 1 && new Set(v).size === 1)
        f.push(
          fault(
            x.id,
            `Everything in the row has the same number, ${v[0]}, so its length says nothing`,
            'The real number of each thing. If they have none, this is not a queue: take another picture that stays',
          ),
        );
      if (Math.max(...v) > 16 * Math.min(...v) && v.length > 1 && Math.min(...v) > 0 && !list(d, 'things').some((q) => q.show))
        f.push(
          fault(x.id, 'The shortest is too short to be drawn in its true length', 'Give every thing a "show" with its number, so that nobody has to measure'),
        );
    }
    if (x.picture === 'wall' && i < 3) f.push(fault(x.id, 'There are not enough posters yet to fill a wall', 'After four scenes or more'));
    if (x.picture === 'depart' && i !== s.scenes.length - 1) f.push(fault(x.id, '"depart" is the end', 'Put it last'));
    if (x.picture === 'own' && !film.has(`shots/${x.id}.mjs`))
      f.push(fault(x.id, `film/shots/${x.id}.mjs is not there yet`, 'Write it first (guide "own"), or use a ready picture'));
    if (!x.says.length && !['wall', 'travel', 'own', 'clock'].includes(x.picture))
      f.push(fault(x.id, 'Nobody says anything', 'One to four short sentences. The picture acts on them'));
    if (x.picture !== 'depart' && !x.title && !x.line) {
      const words = strings(d, new Set([...SKIP].filter((k) => !['names'].includes(k)))).join(' ');
      if (wordsOf(words).length < 2)
        f.push(fault(x.id, 'Without sound this scene says nothing', '"title" (one to three words) and "line" (up to eight): what happens here'));
    }
  });
  if (s.scenes.at(-1)!.picture !== 'depart' && !(free && s.scenes.at(-1)!.picture === 'own'))
    f.push(fault('script', 'It has no end', 'The last scene is the picture "depart", with the job "return"'));
  if ((count.giant ?? 0) > 4)
    f.push(
      fault(
        'script',
        `${count.giant} great things`,
        'Four at most. They are the easiest picture and they look alike: a gate, a board, a city, a scale of two numbers, a real window say more',
      ),
    );
  f.push(...checkHome(s));
  const shows = s.scenes.filter((x) => ['counter', 'under', 'own', 'planks'].includes(x.picture) || (x.with as Data).code);
  if (!shows.length)
    f.push(
      fault(
        'script',
        'The real program is nowhere to be seen',
        '"counter" with its real window, "under" with the real lines of a file, "planks" with real lines, or "points" with the real "code"',
      ),
    );
  const pics = (facts.pictures ?? []).map((x) => basename(x.file));
  if (pics.length && !s.scenes.some((x) => strings(x.with).some((q) => pics.includes(basename(q)))))
    f.push(fault('script', `None of the real pictures is used: ${pics.join(', ')}`, 'In "counter", or as "above" in "under"'));
  else if (pics.length) {
    // Everybody who judged round 29 said it: a good comparison hides the program when the program comes late.
    const at = s.scenes.findIndex((x) => strings(x.with).some((q) => pics.includes(basename(q))));
    if (at >= Math.ceil(s.scenes.length / 2))
      f.push(
        fault(
          s.scenes[at]!.id,
          `The real program is seen for the first time in scene ${at + 1} of ${s.scenes.length}`,
          'Show it in the first half, right after the name or while the problem is still open. Whoever sees only comparisons does not know what the thing is',
        ),
      );
  }
  if (free) {
    const own = count.own ?? 0;
    if (own < 3)
      f.push(
        fault(
          'script',
          `${own} pictures of your own`,
          'You chose the free hand: at least three pictures that exist in no other film, among them the one this film is remembered by. Guide "own"',
        ),
      );
  }
  return f;
}
/** Text files of the project that code in a picture may come from: what lies in film/research and film/assets, and the README. */
const sourceText = (film: Film) =>
  [
    ...['README.md', 'readme.md', 'Readme.md'].map((x) => resolve(film.project, x)),
    ...film
      .sources()
      .filter((x) => x.startsWith('assets/') && /\.(json|xml|txt|md|csv|ya?ml|log|toml|js|ts|py|sh|html)$/i.test(x))
      .map((x) => film.path(x)),
  ]
    .filter((x) => existsSync(x))
    .map((x) => readFileSync(x, 'utf8').slice(0, 400000))
    .join('\n') +
  ['research', '']
    .flatMap((d) => (d && film.has(d) ? filesIn(film.path(d)) : []))
    .map((x) => readFileSync(x, 'utf8').slice(0, 400000))
    .join('\n');
const filesIn = (dir: string) =>
  readdirSync(dir)
    .map((x) => resolve(dir, x))
    .filter((x) => statSync(x).isFile() && /\.(json|xml|txt|md|csv|ya?ml|log|toml|js|ts|py|sh|html)$/i.test(x));
/** Writes script.json, the data of every picture and the music. `long`: how long each sentence really is. */
export function build(film: Film, s: Story, f: Facts, long?: number[]) {
  const look = film.look,
    { script, shots } = layOut(s, look, f, long),
    was = film.has('script.json') ? film.script.scenes.map((x) => x.id) : [];
  film.write('script.json', script);
  film.write('build/script-last.json', script);
  for (const [id, d] of Object.entries(shots)) {
    if (d.picture !== 'own') {
      // A picture of one's own that is no longer wanted is kept beside it, under another name.
      film.write(`shots/${id}.json`, d);
      if (film.has(`shots/${id}.mjs`)) {
        mkdirSync(film.path('shots', 'unused'), { recursive: true });
        copyFileSync(film.path('shots', `${id}.mjs`), film.path('shots', 'unused', `${id}.mjs`));
        rmSync(film.path('shots', `${id}.mjs`));
      }
    } else rmSync(film.path('shots', `${id}.json`), { force: true });
  }
  for (const id of was) if (!shots[id]) rmSync(film.path('shots', `${id}.json`), { force: true });
  film.write('score.json', scoreOf(script, look, shots));
  return script;
}
/** One change to a scene, laid over what is there. In "with" a field that is null goes away. */
export function change(s: Story, id: string, d: Data): Data {
  const loose = (loosen({ scenes: [{ id, ...d }] }).scenes as Data[])[0]!;
  return {
    ...s,
    scenes: s.scenes.map((x) => {
      if (x.id !== id) return x;
      const { with: w, ...rest } = loose,
        other = loose.picture && loose.picture !== x.picture;
      return {
        ...x,
        ...rest,
        with: Object.fromEntries(Object.entries({ ...(other ? {} : (x.with as Data)), ...((w as Data) ?? {}) }).filter(([, v]) => v !== null)),
      };
    }),
  };
}
/** How much fits into a picture, read from its own schema: "names 3 to 7 (name 13, line 18)". */
type Json = { type?: string; maxLength?: number; minItems?: number; maxItems?: number; items?: Json; properties?: Record<string, Json>; anyOf?: Json[] };
const fits = (j: Json): string =>
  Object.entries(j.properties ?? {})
    .flatMap(([k, raw]) => {
      const v = raw.anyOf?.find((x) => x.type !== 'null') ?? raw;
      if (v.maxLength) return [`${k} ${v.maxLength}`];
      if (v.items) {
        const inner = v.items.maxLength ? `${v.items.maxLength} each` : fits(v.items);
        return v.maxItems || inner ? [`${k}${v.maxItems ? ` ${v.minItems ?? 0} to ${v.maxItems}` : ''}${inner ? ` (${inner})` : ''}`] : [];
      }
      const inner = fits(v);
      return inner ? [`${k} (${inner})`] : [];
    })
    .join(', ');
const room = (d: z.ZodType) => fits(z.toJSONSchema(d, { io: 'input', unrepresentable: 'any' }) as Json);
/** The pictures, as the card shows them. */
export const pictureList = () =>
  Object.entries(PICTURES)
    .filter(([k]) => k !== 'own')
    .map(([k, v]) => `**${k}**: ${v.says}\n   with: ${v.like}${room(v.data) ? `\n   letters: ${room(v.data)}` : ''}`)
    .join('\n');
export const lettersThere = () => Object.keys(HEADS).every((h) => (FONTS as { name: string }[]).some((f) => f.name === h));
export type { Told };
