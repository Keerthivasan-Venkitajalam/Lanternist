// The short way: a film of travel posters, told as data. Real files, a real browser and real ffmpeg.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Film } from '../src/film.ts';
import * as flow from '../src/flow.ts';
import { loadState } from '../src/state.ts';
import { GIANTS } from '../kit/inks.ts';
import { HEADS, layOut, lettersThere, loosen, lookOf, PICTURES, type Story } from '../src/steps/story.ts';
import { figured } from '../src/steps/facts.ts';
import { FACTS, PROJECT } from './sample.ts';

const ROUTE = {
  ideas: [
    {
      id: 'conductor',
      sentence: 'Fourteen travellers with the same ticket want to board, and the conductor lets one of them in',
      best: 'Fourteen paper tickets in front of one barrier',
    },
    {
      id: 'tower',
      sentence: 'A bell as high as a church stands beside the line and only its first stroke is written down',
      best: 'The bell over the station at dusk',
    },
    {
      id: 'clock',
      sentence: 'A station clock waits eighty thousandths of a second before it believes the next guest',
      best: 'The clock whose hand is held by a red thread',
    },
  ],
  pick: 'conductor',
  why: 'Signals that arrive too close together are passengers with the same ticket',
  stops: [
    { picture: 'a barrier', means: 'the gap of 80 milliseconds' },
    { picture: 'a great bell', means: 'the program' },
    { picture: 'a board of departures', means: 'what was measured' },
    { picture: 'the wall of posters', means: 'everything it does' },
  ],
  breaks: 'A conductor knows the traveller; the program never knows who rang',
  aspect: '4:5',
  journey: 'rail',
  palette: 'midnight',
  press: 'spray',
  letters: 'Limelight',
  traveller: { kind: 'paper', text: '14 signals from the contact\n1 ring counted', is: 'the signals of one press' },
};
const STORY = {
  title: 'One ring',
  silent: 'One press on a desk bell makes fourteen signals. Dingdong counts them as one ring.',
  scenes: [
    {
      id: 'press',
      job: 'open',
      picture: 'travel',
      with: { signs: ['FRONT DESK', { name: 'ONE PRESS', on: 2 }], sky: 'dusk' },
      title: 'THE BELL',
      line: 'Somebody rings once',
      says: ['A guest comes in from the night train and stands at the desk.', 'He rings the bell, once.'],
    },
    {
      id: 'crowd',
      job: 'break',
      picture: 'gate',
      with: { sign: 'ONE GUEST', on: 2 },
      title: 'FOURTEEN',
      line: 'Signals from one press',
      says: ['But the books see a crowd.', { text: 'One press gave fourteen signals.', fact: 'signals' }],
      link: 'but the bell sends more than one signal',
    },
    {
      id: 'bell',
      job: 'turn',
      picture: 'giant',
      with: { thing: 'bell', print: 'DINGDONG', sky: 'dawn' },
      title: 'DINGDONG',
      line: 'Counts rings, once each',
      says: [
        { text: 'So Dingdong listens to the bell.', fact: 'one' },
        { text: 'It counts how often somebody rings a desk bell, one stroke for each press.', fact: 'one' },
      ],
      link: 'so somebody has to count what was meant',
    },
    {
      id: 'hole',
      job: 'turn',
      picture: 'planks',
      with: {
        state: 'wrong',
        code: 'export function ring(now) {\n  last = now;\n  return ++count;\n}',
        line: 2,
        gap: true,
        fix: '  if (now - last < GAP) return count;',
        loses: 'RINGS',
      },
      title: 'NO GAP',
      line: 'Every signal counts',
      says: ['Without a rule it counts what it hears.', { text: 'So a signal that comes too soon is counted, though the metal still shakes.', fact: 'gap' }],
      link: 'so it looks at the time between two signals',
    },
    {
      id: 'board',
      job: 'proof',
      picture: 'board',
      with: { heading: 'ONE DAY', rows: ['14 SIGNALS', '1 RING', '40 PRESSES', '40 RINGS'] },
      title: 'COUNTED',
      says: [{ text: 'It was tried with forty presses, and there were forty rings on the board.', fact: 'forty' }, 'The numbers came out right.'],
      link: 'but does it hold for a whole day',
    },
    {
      id: 'found',
      job: 'part',
      picture: 'planks',
      with: { state: 'found' },
      title: 'HERE',
      line: 'Nobody asks how long ago',
      says: ['The place is easy to see.', { text: 'Nobody asks how long ago the last one was.', fact: 'one' }],
      link: 'so the hole has a place',
    },
    {
      id: 'mended',
      job: 'part',
      picture: 'planks',
      with: { state: 'mended' },
      title: 'ONE LINE',
      line: 'Closer than 80 ms is one press',
      says: [
        { text: 'One line goes in.', fact: 'one' },
        { text: 'Now each press ends as a single ring in the books.', fact: 'one' },
      ],
      link: 'so one line is enough',
    },
    {
      id: 'leave',
      job: 'return',
      picture: 'depart',
      with: {},
      line: 'Counts how often somebody rings',
      says: ['The guest is one guest again, and the night train goes on.'],
      link: 'so the journey can end',
    },
  ],
};
let dir = '';
const home = process.env.LANTERNIST_HOME;
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'lanternist-p-'));
  process.env.LANTERNIST_HOME = join(dir, 'home');
  for (const [f, t] of Object.entries(PROJECT)) {
    mkdirSync(join(dir, f, '..'), { recursive: true });
    writeFileSync(join(dir, f), t);
  }
});
afterAll(async () => {
  await flow.closeStage();
  process.env.LANTERNIST_HOME = home;
  rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
});
const step = () => loadState(new Film(dir)).step;

describe('the ready pictures', () => {
  it('each has words, an example that its own data accepts, a time and noises', () => {
    for (const [name, p] of Object.entries(PICTURES)) {
      if (name === 'own') continue;
      const ex = p.like
          .split(/ +or +[{"]/)[0]!
          .replace(/, …|… /g, '')
          .replace(/(\w+\|)+/g, '')
          .replace(/'/g, '"'),
        d = p.data.safeParse(JSON.parse(ex.match(/\{.*\}/s)?.[0] ?? '{}', (_, v) => (Array.isArray(v) && v.length === 1 ? [v[0], v[0], v[0]] : v)));
      expect(d.success, `${name}: ${p.like} ${d.success ? '' : d.error.issues.map((x) => `${x.path.join('.')} ${x.message}`).join('; ')}`).toBe(true);
      expect(p.says.length).toBeGreaterThan(30);
    }
    expect(Object.keys(GIANTS).length).toBeGreaterThan(15);
    expect(lettersThere()).toBe(true);
    expect(Object.keys(HEADS)).toContain('Limelight');
  });
  it('turns the number of a sentence into its second, and follows a voice', () => {
    const s = { ...STORY, scenes: STORY.scenes.map((x) => ({ ...x, says: x.says.map((q) => (typeof q === 'string' ? { text: q } : q)) })) } as unknown as Story,
      look = lookOf(ROUTE as never),
      a = layOut(s, look, FACTS as never),
      n = s.scenes.reduce((k, x) => k + x.says.length, 0),
      b = layOut(s, look, FACTS as never, Array(n).fill(3)),
      gate = (q: typeof a) => (q.shots.crowd as { with?: { at: number }; at?: number }).at ?? (q.shots.crowd as { with: { at: number } }).with.at;
    expect(gate(a)).toBeCloseTo(a.script.scenes[1]!.says[1]!.at, 1);
    expect(gate(b)).toBeGreaterThan(gate(a));
    expect(b.script.scenes[1]!.beats).toBeGreaterThan(a.script.scenes[1]!.beats);
  });
  it('puts a field that landed beside the data into it', () => {
    const d = loosen({ scenes: [{ id: 'a', picture: 'gate', sign: 'STOP', on: 2 }] }) as { scenes: { with: { sign: string; on: number } }[] };
    expect(d.scenes[0]!.with).toEqual({ sign: 'STOP', on: 2 });
  });
  it('takes the old ways only for a wish that asks for their look', () => {
    for (const w of ['a film about our language model', 'show the 3d printer queue', 'for people who print invoices', 'one minute, no voice', ''])
      expect(flow.asksOther(w), w).toBe(false);
    for (const w of ['a real studio with solid things', 'in ink on paper', 'as a clay animation', 'cut-outs, please', 'made of cut paper'])
      expect(flow.asksOther(w), w).toBe(true);
  });
  it('reads numbers as a voice says them', () => {
    expect(figured('two point eight nine to one')).toBe('2.89 to one');
    expect(figured('four and a half')).toBe('4.5');
    expect(figured('a point nine people missed')).toBe('a point nine people missed');
  });
});

describe('a film of posters from beginning to end', () => {
  it('goes from the facts straight to one route', async () => {
    expect(flow.start(dir, 'short').text).toContain('Step 1 of 6');
    const a = await flow.submit(dir, FACTS);
    expect(a.failed, a.text).toBeFalsy();
    expect(a.text).toContain('Step 2 of 6');
    const bad = await flow.submit(dir, { ...ROUTE, traveller: { kind: 'paper', is: 'nothing on it' } });
    expect(bad.text).toContain('Nothing real stands on it');
    const b = await flow.submit(dir, ROUTE);
    expect(b.failed, b.text).toBeFalsy();
    expect(b.text).toContain('Step 3 of 6');
  });
  it('refuses a number without a source, a picture twice and a list of comparisons', async () => {
    const s = structuredClone(STORY) as { scenes: { with: Record<string, unknown>; picture: string; line?: string }[] };
    s.scenes[4]!.with = { heading: 'ONE DAY', rows: ['14 SIGNALS', '977 GUESTS', '1 RING'] };
    s.scenes[2] = { ...s.scenes[2]!, picture: 'gate', with: { sign: 'AGAIN' } };
    const a = await flow.submit(dir, s);
    expect(a.failed).toBe(true);
    expect(a.text).toContain('977');
    expect(a.text).toContain('twice');
  });
  it('prints every scene as soon as the story holds', async () => {
    const a = await flow.submit(dir, STORY);
    expect(a.failed, a.text).toBeFalsy();
    expect(step()).toBe('shots');
    expect(a.pictures?.length).toBeGreaterThan(0);
    for (const x of STORY.scenes) expect(existsSync(join(dir, 'film/build/looks', `${x.id}.jpg`)), x.id).toBe(true);
  }, 120_000);
  it('changes one scene and leaves the others alone', async () => {
    const seen = Object.fromEntries(STORY.scenes.map((x) => [x.id, 'The poster shows one clear thing under a large sky']));
    const { bell: _, ...rest } = seen;
    await flow.submit(dir, { seen: rest, change: { bell: { with: { sky: 'noon' } } } });
    const f = new Film(dir),
      s = loadState(f);
    expect(JSON.parse(readFileSync(f.path('story.json'), 'utf8')).scenes[2].with).toMatchObject({ thing: 'bell', sky: 'noon' });
    expect(Object.keys(s.kept).sort()).toEqual(Object.keys(rest).sort());
  }, 120_000);
  it('draws a poster of its own from the very example on the card', async () => {
    const f = new Film(dir);
    writeFileSync(f.path('shots', 'bell.mjs'), readFileSync(new URL('../src/cards/own.md', import.meta.url), 'utf8').match(/```js\n([\s\S]*?)```/)![1]!);
    const a = await flow.submit(dir, { change: { bell: { picture: 'own', with: null } } });
    expect(a.text).not.toMatch(/is not defined|is not a function|TypeError|cannot be read/);
    expect(JSON.parse(readFileSync(f.path('story.json'), 'utf8')).scenes[2].picture).toBe('own');
    const b = await flow.look(dir, { scene: 'bell', seconds: [1, 3] });
    expect(b.failed, b.text).toBeFalsy();
    expect(b.pictures?.length).toBeGreaterThan(0);
    writeFileSync(join(tmpdir(), 'lanternist-own.jpg'), b.pictures![0]!.jpeg);
  }, 120_000);
});
