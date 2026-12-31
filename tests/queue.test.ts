// The row of a queue: true lengths, and the same row wherever it comes back.
import { describe, expect, it } from 'vitest';
import { rowOf } from '../kit/plates.ts';
import { PICTURES, readData, type Story } from '../src/steps/story.ts';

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
