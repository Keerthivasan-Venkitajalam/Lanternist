// The row of a queue and the wall of planks: true to their data, and the same wherever they come back.
import { describe, expect, it } from 'vitest';
import { planksOf, rowOf } from '../kit/plates.ts';
import { checkHome, PICTURES, readData, type Story } from '../src/steps/story.ts';

const THINGS = [
  { name: 'WARDROBES', value: 90, show: '90 kg' },
  { name: 'SUITCASES', value: 45, show: '45 kg' },
  { name: 'SHOE BOXES', value: 9, show: '9 kg' },
];
const scene = (id: string, d: object) => ({ id, job: 'part', picture: 'queue', with: d, says: [{ text: 'One.' }, { text: 'Two.' }] });

describe('the row', () => {
  for (const tall of [false, true]) {
    const row = rowOf([90, 45, 9], tall),
      long = (k: number) => row.find((r) => r.kind === k)!.long;
    it(`is as long as its numbers (${tall ? 'tall' : 'wide'})`, () => {
      expect(long(1) / long(0)).toBeCloseTo(0.5, 5);
      expect(long(2) / long(0)).toBeCloseTo(0.1, 1);
    });
    it(`has one traveller in it, behind something, and nothing lies in anything else (${tall ? 'tall' : 'wide'})`, () => {
      const me = row.findIndex((r) => r.kind < 0);
      expect(row.filter((r) => r.kind < 0)).toHaveLength(1);
      expect(me).toBeGreaterThan(0);
      expect(row.length).toBeGreaterThan(me + 2);
      for (let i = 1; i < row.length; i++) expect(row[i - 1]!.x - row[i - 1]!.long / 2).toBeGreaterThan(row[i]!.x + row[i]!.long / 2);
    });
  }
  it('holds one kind alone, and one that is far shorter than the rest', () => {
    expect(rowOf([5], false).length).toBeGreaterThan(3);
    expect(Math.min(...rowOf([4000, 1], false).map((r) => r.long))).toBeGreaterThan(0.3);
  });
});
describe('a row that comes back', () => {
  it('is taken over from the first scene', () => {
    const { story, faults } = readData({
      title: 'x',
      scenes: [scene('a', { state: 'jam', things: THINGS, me: 'A POSTCARD', wait: '2 days' }), scene('b', { state: 'sort' })],
    } as unknown as Story);
    expect(faults).toEqual([]);
    expect(story.scenes[1]!.with).toMatchObject({ state: 'sort', things: THINGS, me: { name: 'A POSTCARD' } });
    // How long it waited belongs to the jam.
    expect(story.scenes[1]!.with).not.toHaveProperty('wait');
  });
  it('is asked for when no scene gives it', () => {
    const { faults } = readData({ title: 'x', scenes: [scene('a', { state: 'jam' })] } as unknown as Story);
    expect(faults[0]!.where).toContain('things');
  });
  it('has room for what it does after the last sentence', () => {
    const b = { say: (i: number) => i * 2, said: (i: number) => i * 2 + 1, n: 2, journey: 'rail' as const };
    expect(PICTURES.queue!.needs({ state: 'sort' }, b)).toBeGreaterThan(b.say(2) + 4);
  });
});

const CODE = 'from: Bern\nto: Lisbon\nleaves: 21:40\narrives: 09:15\nseats: 2';
const wall = (id: string, d: object) => ({ ...scene(id, d), picture: 'planks' });
const read = (...scenes: object[]) => readData({ title: 'x', scenes } as unknown as Story);
describe('the wall', () => {
  it('loses the indent its lines share and nothing else', () => {
    expect(planksOf('    a {\n      b\n\n    }', 40)).toEqual(['a {', '  b', '}']);
    expect(planksOf('x'.repeat(60), 40)[0]).toHaveLength(40);
  });
  it('is taken over from the first scene, with its fault', () => {
    const { story, faults } = read(
      wall('a', { state: 'wrong', code: CODE, line: 4, gap: true, fix: 'zone: Europe/Zurich', loses: 'ONE HOUR' }),
      wall('b', { state: 'found', note: { text: 'no zone' } }),
      wall('c', { state: 'mended' }),
    );
    expect(faults).toEqual([]);
    expect(story.scenes[2]!.with).toMatchObject({ code: CODE, line: 4, gap: true, fix: 'zone: Europe/Zurich' });
    expect(story.scenes[2]!.with).not.toHaveProperty('loses');
  });
  it('is not mended without the right line', () => {
    expect(read(wall('a', { state: 'mended', code: CODE, line: 2 })).faults).toHaveLength(1);
  });
  it('has no line behind its last one', () => {
    expect(read(wall('a', { state: 'wrong', code: CODE, line: 9 })).faults).toHaveLength(1);
  });
  it('stays the same wall', () => {
    const { story, faults } = read(wall('a', { state: 'wrong', code: CODE, line: 2 }), wall('b', { state: 'found', code: `${CODE}\nmore: 1`, line: 5 }));
    expect(faults).toEqual([]);
    expect(story.scenes[1]!.with).toMatchObject({ code: CODE, line: 2 });
  });
});

describe('the picture that stays', () => {
  const story = (...p: (string | [string, object])[]) =>
      ({
        title: 'x',
        scenes: p.map((q, i) => ({ ...scene(`s${i}`, typeof q === 'string' ? {} : q[1]), picture: typeof q === 'string' ? q : q[0] })),
      }) as unknown as Story,
    says = (s: Story) =>
      checkHome(s)
        .map((f) => f.says)
        .join(' | ');
  it('lets a film through that stays in one place', () => {
    expect(says(story('travel', 'queue', 'giant', 'queue', 'counter', 'queue', 'depart'))).toBe('');
    const at = (place: string): [string, object] => ['own', { place }];
    expect(says(story(at('shop'), at('shop'), 'giant', at('shop'), 'counter', 'depart'))).toBe('');
  });
  it('sends back a row of comparisons, two lists and a long goodbye', () => {
    expect(says(story('travel', 'gate', 'giant', 'under', 'city', 'counter', 'board', 'depart'))).toMatch(/another picture.*other pictures/);
    expect(says(story('queue', 'queue', 'queue', 'points', 'checks', 'depart'))).toContain('2 lists');
    expect(says(story('queue', 'giant', 'queue', 'queue', 'counter', 'giant', 'city', 'depart'))).toContain('3 more scenes');
  });
});
