// Everything that once stopped a film without a good reason, one test for each.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkScript } from '../src/check-script.ts';
import { Film, folderOf, type Script } from '../src/film.ts';
import { next, readJob, start, status, submit, tidy } from '../src/flow.ts';
import { again, ffmpeg, shaky } from '../src/gauge.ts';
import { scout, tell } from '../src/scout.ts';
import { loadState } from '../src/state.ts';
import type { Facts } from '../src/steps/facts.ts';
import { pathOf } from '../src/tools.ts';
import { wordsOf } from '../src/words.ts';
import { FACTS, SCRIPT } from './sample.ts';

const made: string[] = [];
const place = (files: Record<string, string> = {}) => {
  const d = mkdtempSync(join(tmpdir(), 'lanternist-b-'));
  made.push(d);
  for (const [f, t] of Object.entries({ 'a.js': 'export const a = 1;\n', ...files })) {
    mkdirSync(join(d, f, '..'), { recursive: true });
    writeFileSync(join(d, f), t);
  }
  return d;
};
const said = async (work: () => unknown) => {
  try {
    return ((await work()) as { text: string }).text;
  } catch (e) {
    return (e as Error).message;
  }
};
afterAll(() => {
  for (const d of made) rmSync(d, { recursive: true, force: true });
});
describe('the folder', () => {
  it('leaves a folder film/ alone that belongs to the project', () => {
    const d = place({ 'film/reel.txt': 'mine', 'film/.gitignore': 'mine' });
    expect(start(d, undefined, false, { form: 'pages' }).text).toContain('lanternist-film');
    expect(readFileSync(join(d, 'film/.gitignore'), 'utf8')).toBe('mine');
    expect(folderOf(d)).toBe('lanternist-film');
    expect(scout(d).files).toBe(3);
    expect(existsSync(join(d, 'film/state.json'))).toBe(false);
  });
  it('takes a path the way agents write it', () => {
    expect(pathOf(' "/a b" ')).toBe('/a b');
    expect(pathOf('~/x')).not.toContain('~');
    if (process.platform === 'win32') {
      expect(pathOf('/c/Users/x')).toBe('C:/Users/x');
      expect(pathOf('/tmp/lanternist-none/x')).toBe(join(tmpdir(), 'lanternist-none/x'));
      expect(pathOf('file:///C:/a%20b')).toBe('C:\\a b');
    }
  });
  it('says what is wrong with a file, and with no film', async () => {
    const d = place();
    expect(await said(() => next(join(d, 'a.js')))).toContain('is a file');
    for (const f of [() => next(d), () => submit(d, {}), () => status(d, 0)]) expect(await said(f)).toContain('Call start first');
  });
});
describe('files that were damaged', () => {
  it('state.json comes back from the last good one, with or without a mark at its beginning', () => {
    const d = place();
    start(d, undefined, false, { form: 'pages' });
    const f = new Film(d),
      good = readFileSync(f.path('state.json'), 'utf8');
    writeFileSync(f.path('state.json'), `\ufeff${good}`);
    expect(loadState(f).step).toBe('facts');
    for (const bad of ['', '{"film": "x', '{}', '[]', 'null']) {
      writeFileSync(f.path('state.json'), bad);
      expect(loadState(f).step, bad).toBe('facts');
    }
    rmSync(f.path('build/state-last.json'));
    expect(() => loadState(f)).toThrow('cannot be read any more');
  });
  it('half a job is no job, and a job that stopped writing is dead', async () => {
    const d = place();
    start(d, undefined, false, { form: 'pages' });
    const f = new Film(d),
      j = f.path('build/job.json');
    writeFileSync(j, '{"state": "work');
    expect(readJob(f)).toBeNull();
    writeFileSync(j, JSON.stringify({ state: 'working', what: 'x', share: 0.3, pid: process.pid, quality: 'draft', print: '' }));
    expect(await said(() => status(d, 0))).toContain('Ask again');
    const old = new Date(Date.now() - 600000);
    utimesSync(j, old, old);
    expect(await said(() => status(d, 0))).toContain('Call render again');
    writeFileSync(j, JSON.stringify({ state: 'done', what: '', share: 1, pid: 1, quality: 'draft', print: '', files: [join(d, 'gone.mp4')] }));
    expect(await said(() => status(d, 0))).toContain('not there any more');
  });
  it('a script without its lists is still read, an empty one is explained', () => {
    const d = place();
    start(d, undefined, false, { form: 'pages' });
    const f = new Film(d);
    writeFileSync(f.path('script.json'), '{}');
    expect(() => f.script).toThrow('script-last.json');
    writeFileSync(f.path('script.json'), JSON.stringify({ bpm: 90, scenes: [{ id: 'a', beats: 4 }] }));
    expect(f.script.scenes[0]!.says).toEqual([]);
  });
});
describe('what the judges said', () => {
  const told = (texts: string[]) => {
    const s = structuredClone(SCRIPT) as unknown as Script;
    for (const x of s.scenes) for (const p of x.says) p.text = texts.shift() ?? 'It waits for the bell.';
    const times = s.scenes.map((x, i) => ({
      id: x.id,
      seconds: x.beats * 0.5,
      start: s.scenes.slice(0, i).reduce((a, q) => a + q.beats * 0.5, 0),
    }));
    return checkScript(s, FACTS as unknown as Facts, times).faults.map((f) => f.says);
  };
  it('a voice of short pieces goes back, one with two longer sentences does not', () => {
    expect(told([]).some((x) => x.startsWith('The voice is clipped'))).toBe(true);
    const long = 'It waits until the metal is still, and then it counts.';
    expect(told([long, 'Short one.', long]).some((x) => x.startsWith('The voice is clipped'))).toBe(false);
  });
  it('an evidence that is too short is told how long it has to be, once', async () => {
    const d = place();
    start(d, undefined, false, { form: 'pages' });
    const t = await said(() => submit(d, { limits: [{ id: 'a', says: 'x', file: 'a.js', quote: 'a' }] }));
    expect(t).toContain('at least 3 letters');
    expect(new Set(t.split('\n').filter((x) => x.startsWith('✗'))).size).toBe(t.split('\n').filter((x) => x.startsWith('✗')).length);
  });
});
describe('answers', () => {
  it('are unwrapped, also when a part is a text', () => {
    expect(tidy({ data: { facts: { product: 'x', facts: '[1]' } } })).toEqual({ product: 'x', facts: [1] });
    expect(tidy({ look: '{"ink":"#000000"}' })).toEqual({ ink: '#000000' });
    expect(tidy({ scene: 'open', finished: true })).toEqual({ scene: 'open', finished: true });
  });
  it('that miss something are told where the film is and what arrived', async () => {
    const d = place();
    start(d, undefined, false, { form: 'pages' });
    const t = await said(() => submit(d, { aspect: '16:9' }));
    expect(t).toContain('at the step "facts"');
    expect(t).toContain('You sent: aspect');
  });
});
describe('the project', () => {
  it('shows nothing that is secret', () => {
    const long = 'x'.repeat(300),
      s = scout(
        place({
          'service-account.json': long,
          'token.txt': long,
          'config.yaml': `password: hunter2hunter2\n${long}`,
          'cases.json': `{"a":"${long}"}`,
        }),
      );
    expect(s.data).toEqual(['cases.json']);
  });
  it('is seen from the top, and described in short', () => {
    const many = Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`aaa/deep/${i}.txt`, 'x']));
    const s = scout(place({ ...many, 'zsrc/core.js': 'x\n'.repeat(500), 'package.json': `\ufeff{"name":"pp","description":"${'d'.repeat(20000)}"}` }));
    expect(s.name).toBe('pp');
    expect(s.code[0]!.file).toBe('zsrc/core.js');
    expect(tell(s).length).toBeLessThan(2000);
  });
});
it('counts words in Tamil and in scripts without spaces', () => {
  expect(wordsOf('இது ஒரு நல்ல படம்')).toHaveLength(4);
  expect(wordsOf('这个工具检查发票是否正确').length).toBeGreaterThan(4);
  expect(wordsOf("It's a test, really")).toHaveLength(4);
});
describe('a computer that is short of memory', () => {
  it('is asked again, but only for what can pass', async () => {
    let n = 0;
    expect(await again(async () => (++n < 3 ? Promise.reject(new Error('spawn UNKNOWN')) : 'ok'))).toBe('ok');
    n = 0;
    await expect(
      again(async () => {
        n++;
        throw new Error('No such file');
      }),
    ).rejects.toThrow('No such file');
    expect(n).toBe(1);
    expect(shaky(new Error('spawn ffmpeg ENOENT'))).toBe(false);
  });
  it('never has more than two of ffmpeg to carry, and gets all of them done', async () => {
    const r = await Promise.all(
      Array.from({ length: 8 }, () => ffmpeg(['-f', 'lavfi', '-i', 'color=red:s=8x8:d=0.1', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'])),
    );
    expect(r.every((b) => b.length === 64)).toBe(true);
  });
});
