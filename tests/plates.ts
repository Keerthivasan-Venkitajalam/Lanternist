// A film with every ready picture in it, for the tests: does what the engine draws hold up to what the engine measures?
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GIANTS } from '../kit/inks.ts';
import { Theatre } from '../src/browser.ts';
import { Film } from '../src/film.ts';
import { judge } from '../src/flow.ts';
import { lookOf } from '../src/steps/story.ts';

const TITLE = [
  { text: 'A LONG NAME HERE', from: 0.3, to: 9, role: 'title' },
  { text: 'and a line of seven words under it', from: 0.3, to: 9, role: 'line' },
];
const n = (name: string, line?: string, more: object = {}) => ({ name, ...(line ? { line } : {}), ...more });
/** Data as a small model would give it: as long as it is allowed to be. */
export const PLATES: Record<string, object> = {
  clock: { picture: 'clock', time: '23:59:50', sign: '31 DECEMBER' },
  board: {
    picture: 'board',
    heading: 'DEPARTURES',
    date: '1 JAN 2027',
    rows: [n('DEUTSCHLAND', 'turnover 800,000'), n('POLSKA', 'even the smallest'), n('HRVATSKA', 'outside VAT too'), n('SLOVENSKO', 'sales at home')],
  },
  gate: { picture: 'gate', sign: 'BORDER' },
  load: {
    picture: 'load',
    things: [n('MENU', undefined, { value: '12 h' }), n('COFFEE', undefined, { value: '6 kg' }), n('3 BOOKS', undefined, { value: '58.50' })],
  },
  sectors: { picture: 'sectors', names: ['1', '2', '3', '4', '5', '6'], lit: 1, note: { head: 'BR-RO-101', text: 'SECTOR1' } },
  link: { picture: 'city', link: 'https://github.com/example/dingdong' },
  bars: {
    picture: 'city',
    bars: [
      n('WITHOUT', undefined, { value: 56, show: '56 pages' }),
      n('WITH', undefined, { value: 206, show: '206 pages' }),
      n('OTHERS', undefined, { value: 90 }),
    ],
    lit: 'WITH',
  },
  points: {
    picture: 'points',
    ways: [n('XRECHNUNG', 'Deutschland'), n('FACTUR-X', 'France'), n('E-FACTURA', 'Romania'), n('KSEF', 'Polska')],
    code: 'npx tool build in.json',
  },
  many: { picture: 'points', ways: ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'].map((x) => n(x, 'and its line')) },
  compare: {
    picture: 'compare',
    says: { label: 'THE FILE SAYS', value: '2,486.56' },
    real: { label: 'ITS LINES ADD UP TO', value: '2,468.56' },
    rule: 'BR-CO-16',
    by: '18.00 too much',
  },
  ...Object.fromEntries(
    ['jam', 'read', 'sort'].map((state) => [
      `q-${state}`,
      {
        picture: 'queue',
        state,
        things: [
          n('BIG WARDROBES', undefined, { value: 90, show: '90 kg' }),
          n('SUITCASES', undefined, { value: 20, show: '20 kg' }),
          n('SHOE BOXES', undefined, { value: 2, show: '2 kg' }),
        ],
        me: n('A POSTCARD', undefined, { show: '4 g' }),
        door: 'THE COUNTER',
        ...(state === 'jam' ? { wait: '2 days' } : {}),
        ...(state === 'sort' ? { side: 'ONE AT A TIME' } : {}),
      },
    ]),
  ),
  ...Object.fromEntries(
    ['wrong', 'found', 'mended'].map((state) => [
      `p-${state}`,
      {
        picture: 'planks',
        state,
        code: 'from: Bern\nto: Lisbon\nleaves: 21:40\narrives: 09:15\nseats: 2\ncoach: 14\nclass: second',
        line: 4,
        gap: true,
        fix: 'zone: Europe/Zurich',
        ...(state === 'wrong' ? { loses: 'ONE HOUR' } : {}),
        ...(state === 'found' ? { note: { head: 'TT-07', text: 'no time zone' } } : {}),
      },
    ]),
  ),
  checks: { picture: 'checks', names: [n('CEN', 'the standard'), n('KOSIT', 'Germany'), n('MUSTANG', 'Factur-X'), n('ANAF', 'Romania')] },
  pass: { picture: 'pass', stops: [n('ITALIA', 'not yet'), n('ESPANA', 'not yet')] },
  travel: { picture: 'travel', signs: [n('VIENNA', '12 km'), n('BUDAPEST', '240 km')] },
  under: {
    picture: 'under',
    below:
      'const GAP = 80;\nlet last = -Infinity, count = 0;\nexport function ring(now) {\n  if (now - last < GAP) return count;\n  last = now;\n  return ++count;\n}',
  },
  ...Object.fromEntries(
    Object.keys(GIANTS).map((g) => [`g-${g}`, { picture: 'giant', thing: g, print: 'ORDER 17', note: { head: 'BR-DE-5', text: 'Anna Schmidt' } }]),
  ),
  wall: { picture: 'wall' },
  depart: { picture: 'depart' },
};
const LINES = ['A first short sentence.', 'Then the thing happens.', 'And a third one ends it.'];
export function plateFilm(dir: string, how: { aspect: string; journey: string; palette: string; press: string; traveller?: object }, only?: string[]) {
  const film = join(dir, 'film');
  mkdirSync(join(film, 'shots'), { recursive: true });
  const put = (p: string, d: unknown) => writeFileSync(join(film, p), JSON.stringify(d)),
    ids = Object.keys(PLATES).filter((x) => !only || only.includes(x));
  for (const id of ids) put(`shots/${id}.json`, PLATES[id]);
  put('script.json', {
    title: 'Plates',
    bpm: 60,
    silent: '',
    scenes: ids.map((id) => ({
      id,
      beats: 9,
      job: 'part',
      sees: '',
      says: LINES.map((text, i) => ({ at: [0.4, 2.8, 5.4][i], text })),
      words:
        id === 'depart'
          ? [
              { text: 'dingdong', from: 1, to: 9, role: 'title' },
              { text: 'Counts how often somebody rings a bell', from: 1, to: 9, role: 'line' },
              { text: 'npm install dingdong', from: 1, to: 9, role: 'code' },
              { text: 'github.com/example/dingdong', from: 1, to: 9, role: 'small' },
            ]
          : TITLE,
      cues: [],
    })),
  });
  put(
    'look.json',
    lookOf({
      letters: 'Big Shoulders',
      traveller: { kind: 'card', text: 'GET /ada/kernel/commit/9f3c2b7a?one=person&one=page', is: 'a request' },
      ...how,
      ideas: [{ id: 'a', sentence: 'x', best: 'y' }],
      pick: 'a',
      stops: [],
      breaks: '',
      why: '',
    } as never),
  );
  put('state.json', {});
  return ids;
}
/** Hard faults the engine finds in pictures it drew itself. There should be none. */
export async function faults(how: Parameters<typeof plateFilm>[1]) {
  const dir = mkdtempSync(join(tmpdir(), 'lanternist-plates-'));
  plateFilm(dir, how);
  const film = new Film(dir),
    theatre = new Theatre(film),
    out: string[] = [];
  try {
    await theatre.open();
    for (const s of film.scenes()) {
      const shots = [];
      for (const t of [1.5, 4.1, 8.3]) shots.push(await theatre.shoot({ times: [s.start + t], width: 640, samples: 4, measure: true }));
      for (const x of await judge(film, shots, s.id, true)) if (x.hard) out.push(`${x.where}: ${x.says}`);
    }
    out.push(...theatre.problems);
  } finally {
    await theatre.close();
    rmSync(dir, { recursive: true, force: true });
  }
  return out;
}
