import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrast, hue } from '../src/check-look.ts';
import { checkPost } from '../src/check-script.ts';
import { CLIENTS, connect } from '../src/connect.ts';
import { ffmpeg, flashes } from '../src/gauge.ts';
import { scout } from '../src/scout.ts';
import { matches, rank } from '../src/steps/concepts.ts';
import { inProject } from '../src/steps/facts.ts';
import { align, pauses } from '../src/voice.ts';
import { alike, speech, tone } from '../src/words.ts';

describe('words', () => {
  it('knows advertising, long dashes, exclamation marks and the maker', () => {
    for (const s of [
      'A seamless way to ship',
      'It works — always',
      'Try it!',
      'We built this',
      'Trusted by thousands of teams',
      "It's not just a linter, but a friend",
    ])
      expect(tone('x', s), s).not.toHaveLength(0);
    for (const s of ['The line for a small website.', 'It says who has to wait.', 'Forty presses, forty strokes.']) expect(tone('x', s), s).toHaveLength(0);
  });
  it('lets a page meet a standard, and nobody meet a product', () => {
    expect(tone('x', 'The page meets WCAG 2.1')).toHaveLength(0);
    expect(tone('x', 'Files that meet the standard')).toHaveLength(0);
    expect(tone('x', 'Meet the new way to count')).not.toHaveLength(0);
  });
  it('does not call the name of the product an advertising word', () => expect(tone('x', 'Magic counts rings', 'Magic')).toHaveLength(0));
  it('takes numbers for longer than they look', () => expect(speech('It has 2026 rules')).toBeGreaterThan(speech('It has few rules')));
  it('sees the same words behind other endings', () => expect(alike('counting signals from bells', 'the bell counts a signal')).toBeGreaterThan(0.6));
  it('finds a post that repeats the film', () =>
    expect(
      checkPost('Somebody rings a bell and the wire hears fourteen of them.', 'somebody rings a bell and the wire hears fourteen', 'Dingdong'),
    ).not.toHaveLength(0));
});
describe('the contest', () => {
  const ids = [...'abcdefghij'];
  it('lets everybody meet others, never themselves', () => {
    const m = matches(ids, [], 1);
    expect(m).toHaveLength(15);
    for (const id of ids)
      expect(
        m.some((x) => x.a === id || x.b === id),
        id,
      ).toBe(true);
    expect(m.every((x) => x.a !== x.b)).toBe(true);
  });
  it('shows each of the last pairs from both sides', () => {
    const m = matches(ids, [], 2);
    expect(m).toHaveLength(12);
    for (const x of m) expect(m.some((y) => y.a === x.b && y.b === x.a)).toBe(true);
  });
  it('puts the one that wins everywhere first', () => {
    const r = matches(ids, [], 1).map((m) => ({ ...m, winner: [m.a, m.b].sort()[0]!, why: '' }));
    expect(rank(ids, r)[0]!.id).toBe('a');
  });
});
describe('colour', () => {
  it('measures contrast like WCAG', () => expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 1));
  it('tells hue and strength', () => expect(hue('#ff0000')).toEqual({ h: 0, c: 1, l: 1 }));
});
describe('the project', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lanternist-p-'));
  mkdirSync(join(dir, 'src'));
  mkdirSync(join(dir, 'node_modules'));
  writeFileSync(join(dir, 'src', 'a.py'), 'x = 1\n');
  writeFileSync(join(dir, '.env'), 'KEY=1\n');
  writeFileSync(join(dir, 'id_rsa'), 'no\n');
  writeFileSync(join(dir, 'node_modules', 'b.js'), 'x\n');
  it('is read, but not its secrets and not what others wrote', () => {
    const s = scout(dir);
    expect(s.code.map((c) => c.file)).toEqual(['src/a.py']);
    expect(s.files).toBe(1);
  });
  it('is never left', () => {
    writeFileSync(join(dir, '..', 'lanternist-outside.txt'), 'x');
    expect(inProject(dir, '../lanternist-outside.txt')).toBeNull();
    expect(inProject(dir, 'src/a.py')).toBe('x = 1\n');
  });
});
describe('a recording', () => {
  it('is laid on the script by its pauses', () => {
    // Three phrases, with a breath in the middle of the second one that is not an end.
    const rate = 48000,
      plan: [number, number][] = [
        [0.3, 1.2],
        [1.9, 2.7],
        [2.85, 3.9],
        [4.8, 5.6],
      ],
      x = new Float32Array(rate * 6);
    for (const [a, b] of plan) for (let i = a * rate; i < b * rate; i++) x[Math.round(i)] = 0.3 * Math.sin(i * 0.05);
    const got = align(['Somebody rings a bell', 'The wire hears it fourteen times, all from one guest', 'Brass keeps shaking'], pauses(x));
    expect(got[1]!.from).toBeCloseTo(1.9, 1);
    expect(got[1]!.to).toBeCloseTo(3.9, 1);
    expect(got[2]!.from).toBeCloseTo(4.8, 1);
  });
  it('says so when there are too few pauses', () => {
    const x = new Float32Array(96000).fill(0.2);
    expect(() => align(['a', 'b', 'c'], pauses(x))).toThrow(/pause after every sentence/);
  });
});
describe('flashing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lanternist-f-')),
    clip = async (hz: number) => {
      const f = join(dir, `${hz}.mp4`);
      await ffmpeg(['-f', 'lavfi', '-i', `color=black:s=64x48:r=30:d=3,geq=lum='if(lt(mod(T*${hz},1),0.5),20,220)':cb=128:cr=128`, '-pix_fmt', 'yuv420p', f]);
      return flashes(f, 30);
    };
  it('five times a second is refused, twice is not', async () => {
    const [fast, slow] = await Promise.all([clip(5), clip(2)]);
    expect(fast.length).toBeGreaterThan(0);
    expect(slow).toHaveLength(0);
  });
});
it('every client gets lines that name the server', () => {
  for (const c of CLIENTS) expect(connect(c, 'C:/x y/cli.mjs')).toContain('mcp');
  expect(connect('claude', '/home/a/.npm/_npx/1/cli.mjs')).toContain(
    'npx -y https://github.com/Keerthivasan-Venkitajalam/Lanternist/releases/latest/download/lanternist.tgz mcp',
  );
});
