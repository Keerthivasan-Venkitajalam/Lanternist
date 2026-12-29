// The whole way, from a small project to a filmed draft, with real files, a real browser and real ffmpeg.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as flow from '../src/flow.ts';
import { Film } from '../src/film.ts';
import { loadState } from '../src/state.ts';
import { CONCEPTS, FACTS, LOOK, PROJECT, SCORE, SCRIPT, shotFor } from './sample.ts';

let dir = '';
const step = () => loadState(new Film(dir)).step;
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'lanternist-'));
  process.env.LANTERNIST_HOME = join(dir, 'home');
  for (const [f, t] of Object.entries(PROJECT)) {
    mkdirSync(join(dir, f, '..'), { recursive: true });
    writeFileSync(join(dir, f), t);
  }
});
afterAll(() => flow.closeStage());

describe('a film', () => {
  it('cannot reach anything but its own folder', async () => {
    const { Theatre } = await import('../src/browser.ts');
    const d = mkdtempSync(join(tmpdir(), 'lanternist-s-')),
      f = new Film(d);
    f.write('look.json', LOOK);
    f.write('script.json', { title: 'x', bpm: 60, scenes: [{ id: 'a', beats: 4, job: 'open', sees: '', changes: '', says: [], words: [], cues: [] }] });
    f.write('shots/a.mjs', 'export default { camera: [[0, { at: [0, 0, 0], wide: 2 }]] }');
    f.write(
      'world.mjs',
      `export default async () => {
        const tried = {};
        const t = async (k, f) => { try { tried[k] = await f(); } catch { tried[k] = 'closed'; } };
        await t('web', async () => (await fetch('https://example.com/', { mode: 'no-cors' })).type);
        await t('above', async () => (await fetch('/film/../package.json')).status);
        await t('encoded', async () => (await fetch('/film/%2e%2e%2fsecret.txt')).status);
        await t('socket', () => new Promise((ok, no) => { const s = new WebSocket('wss://example.com'); s.onopen = () => ok('open'); s.onerror = no; }));
        throw new Error(JSON.stringify(tried));
      };`,
    );
    writeFileSync(join(d, 'secret.txt'), 'x');
    const th = new Theatre(f);
    const e = (await th.open().then(
      () => null,
      (x) => x,
    )) as Error;
    await th.close();
    expect(e.message).toContain('"web":"closed"');
    expect(e.message).toContain('"above":404');
    expect(e.message).toContain('"encoded":404');
    expect(e.message).toContain('"socket":"closed"');
  });
});
describe('what a scene is told about itself', () => {
  const make = (world: string, shot: string) => {
    const f = new Film(mkdtempSync(join(tmpdir(), 'lanternist-q-')));
    f.write('look.json', LOOK);
    f.write('script.json', { title: 'x', bpm: 60, scenes: [{ id: 'a', beats: 4, job: 'open', sees: '', changes: '', says: [], words: [], cues: [] }] });
    f.write('world.mjs', world);
    f.write('shots/a.mjs', shot);
    return f;
  };
  it('the camera finds a thing where the scene has moved it, and sees how small real text is', async () => {
    const { Theatre } = await import('../src/browser.ts'),
      th = new Theatre(
        make(
          "export default (kit) => { const page = kit.listing('const GAP = 80;\\nreturn count;', 1); page.position.y = 0.5; kit.add(page); return { page }; }",
          'export default { breath: 0, camera: (w, kit) => [[0, kit.see(w.page, { fill: 0.6, yaw: 0, pitch: 0 })], [4, kit.see(w.page, { fill: 0.05, yaw: 0, pitch: 0 })]], subject: (w) => w.page, play(t, w) { w.page.position.x = 5; } }',
        ),
      );
    await th.open();
    const near = (await th.shoot({ times: [0], width: 640, samples: 8, measure: true })).info,
      far = (await th.shoot({ times: [3.99], width: 640, samples: 8, measure: true })).info;
    await th.close();
    expect(near.subject!.inside).toBeGreaterThan(0.99);
    expect(near.subject!.x + near.subject!.w / 2).toBeCloseTo(0.5, 1);
    expect(near.prints![0]!.text).toBe('const GAP = 80;');
    expect(near.prints![0]!.high).toBeGreaterThan(0.022);
    expect(far.prints![0]!.high).toBeLessThan(0.022);
  });
  it('one thing in two groups is an error, not a hole in the picture', async () => {
    const { Theatre } = await import('../src/browser.ts'),
      th = new Theatre(
        make(
          "export default (kit) => { const b = kit.box(1, 1, 1, kit.surface('wood')); const one = kit.group(b); const two = kit.group(b); kit.add(one, two); return { one }; }",
          'export default { camera: [[0, { at: [0, 0, 0], wide: 2 }]] }',
        ),
      );
    await expect(th.open()).rejects.toThrow(/already belongs to another group/);
    await th.close();
  });
});
describe('a film from beginning to end', () => {
  it('begins with a look at the project', () => {
    const a = flow.start(dir);
    expect(a.text).toContain('src/bell.js');
    expect(a.text).toContain('Step 1 of 10');
    expect(flow.start(dir).text).toContain('goes on from there');
  });
  it('refuses a quotation that is not in the file, and a category instead of a rule', async () => {
    const lie = structuredClone(FACTS);
    lie.facts[0]!.quote = 'rings a million times a second';
    const a = await flow.submit(dir, lie);
    expect(a.failed).toBe(true);
    expect(a.text).toContain('The quotation is not in');
    const b = await flow.submit(dir, { ...FACTS, mechanism: { ...FACTS.mechanism, decision: 'A platform for bells' } });
    expect(b.text).toContain('category');
    expect(step()).toBe('facts');
  });
  it('takes true facts', async () => {
    const a = await flow.submit(dir, FACTS);
    expect(a.text).toContain('Step 2 of 10');
    expect(a.text).toContain('Drawn for you');
  });
  it('sends twelve ideas through two rounds of pairs', async () => {
    const a = await flow.submit(dir, { concepts: CONCEPTS });
    expect(a.failed, a.text).toBeUndefined();
    for (const name of ['contest', 'final']) {
      expect(step()).toBe(name);
      const pairs = [...flow.next(dir).text.matchAll(/a = "([^"]+)":[\s\S]*?b = "([^"]+)":/g)].map((m) => ({ a: m[1]!, b: m[2]! }));
      expect((await flow.submit(dir, { results: [] })).failed).toBe(true);
      const like = (x: string) => (x === 'desk-bell' ? 9 : x.length % 5);
      const r = await flow.submit(dir, { results: pairs.map((p) => ({ ...p, winner: like(p.a) >= like(p.b) ? p.a : p.b, why: 'it is truer' })) });
      expect(r.failed, r.text).toBeUndefined();
    }
    expect(loadState(new Film(dir)).concept).toBe('desk-bell');
  });
  it('refuses the look every model begins with, and takes one with a reason', async () => {
    const usual = { ...LOOK, ground: '#f5efe2', ink: '#1f1b17', quiet: '#5b5248', accent: '#b5432a', fonts: { ...LOOK.fonts, head: 'Fraunces' } };
    expect((await flow.submit(dir, usual)).text).toContain('every model does this first');
    const a = await flow.submit(dir, LOOK);
    expect(a.failed, a.text).toBeUndefined();
  });
  it('refuses advertising and takes the script', async () => {
    const bad = structuredClone(SCRIPT);
    bad.scenes[0]!.says[0]!.text = 'Introducing the revolutionary bell!';
    expect((await flow.submit(dir, bad as never)).text).toContain('advertising word');
    const a = await flow.submit(dir, SCRIPT as never);
    expect(a.failed, a.text).toBeUndefined();
    expect(readFileSync(join(dir, 'film/voice.txt'), 'utf8')).toContain('Somebody rings');
  });
  it('shows every thing of the world by itself, and wants the hero improved once', async () => {
    cpSync('examples/kit/world.mjs', join(dir, 'film/world.mjs'));
    const a = await flow.submit(dir, {});
    expect(a.failed, a.text).toBeUndefined();
    expect(a.pictures).toHaveLength(1);
    expect(a.text).toContain('1. hero');
    const b = await flow.submit(dir, { seen: 'a brass desk bell on a dark foot, I made the rim thicker' });
    expect(b.text).toContain('film/shots/');
  });
  it('tells where a broken shot is broken, and keeps good ones after a second take', async () => {
    const [first] = SCRIPT.scenes,
      file = join(dir, 'film/shots', `${first!.id}.mjs`);
    mkdirSync(join(dir, 'film/shots'), { recursive: true });
    writeFileSync(file, 'export default { camera: (w) => [[0, { at: w.bell, fill: 0.5 }]],\n play(t, w) { w.nothing.position.x = 1; } }');
    const a = await flow.submit(dir, {}, first!.id);
    expect(a.failed).toBe(true);
    expect(a.text).toMatch(/shots.*mjs:2/);
    for (const s of SCRIPT.scenes)
      for (const take of [1, 2]) {
        writeFileSync(join(dir, 'film/shots', `${s.id}.mjs`), shotFor(s.id, take));
        const r = await flow.submit(dir, take === 2 ? { seen: 'a brass bell in the middle that is pressed and leaves a stroke' } : {}, s.id);
        if (take === 2) expect(r.text, r.text).toContain('is kept');
      }
    expect(step()).toBe('sound');
  }, 120000);
  it('writes the music and mixes it', async () => {
    expect((await flow.submit(dir, { score: { chords: [9], scenes: {} } })).failed).toBe(true);
    const a = await flow.submit(dir, { score: SCORE, voice: 'none' });
    expect(a.failed, a.text).toBeUndefined();
    expect(existsSync(join(dir, 'film/build/sound.wav'))).toBe(true);
    expect(a.text).toContain('call `render`'.replace('call', 'Call'));
  }, 60000);
  it('films a draft, measures it, and asks a stranger', async () => {
    expect(flow.render(dir, 'final').failed).toBe(true);
    await flow.closeStage();
    await flow.filming(dir, 'draft');
    const a = await flow.status(dir, 1);
    expect(a.pictures!.length).toBeGreaterThan(0);
    expect(a.text).toContain('Step 10 of 10');
    const ids = SCRIPT.scenes.map((s) => s.id),
      r = await flow.submit(dir, {
        does: 'It counts how often somebody rings',
        does_not: 'It does not say who',
        remember: 'the bell that shakes',
        bored: { scene: ids[1], why: 'long' },
        advert: 'none',
        untrue: 'none',
        by: 'myself',
        weakest: ids.slice(0, 3).map((scene) => ({ scene, why: 'too far away', change: 'move the camera closer to the button' })),
      });
    expect(r.text).toContain('go back to the bench');
    expect(step()).toBe('shots');
    // A second review that finds weak places does not let go either, unless it says why the film can go out.
    const f = new Film(dir),
      now = loadState(f);
    f.write('state.json', { ...now, step: 'review' });
    const weak = {
      does: 'It counts how often somebody rings',
      does_not: 'It does not say who',
      remember: 'the bell that shakes',
      bored: { scene: ids[1], why: 'long' },
      advert: 'none',
      untrue: 'none',
      by: 'myself',
      weakest: ids.slice(0, 3).map((scene) => ({ scene, why: 'too far away', change: 'move the camera closer to the button' })),
    };
    expect((await flow.submit(dir, weak)).text).toContain('go back to the bench');
    f.write('state.json', { ...loadState(f), step: 'review' });
    expect((await flow.submit(dir, { ...weak, good_enough: 'the bell reads well at every size' })).text).toContain('Everything is approved');
    expect(flow.why(f)).toContain('Weak places that are left');
  }, 180000);
});
