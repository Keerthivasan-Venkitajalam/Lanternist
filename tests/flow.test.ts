// The whole way, from a small project to a filmed draft, with real files, a real browser and real ffmpeg.
import { cpSync, existsSync, mkdirSync, mkdtempSync as realTemp, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
const made: string[] = [];
const mkdtempSync = (p: string) => {
  const d = realTemp(p);
  made.push(d);
  return d;
};
afterAll(async () => {
  await flow.closeStage();
  for (const d of made) rmSync(d, { recursive: true, force: true, maxRetries: 3 });
});

describe('a film from beginning to end', () => {
  it('begins with a look at the project', () => {
    const a = flow.start(dir, 'a real studio with solid things');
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
  it('takes a fact that was found later, and only with its quotation', async () => {
    const f = { id: 'later', says: 'It counts one ring', file: 'test/run.log', quote: '1 ring counted', number: '1' };
    expect((await flow.submit(dir, { more_facts: [{ ...f, quote: 'nobody wrote this' }] })).failed).toBe(true);
    expect((await flow.submit(dir, { more_facts: [f] })).text).toContain('1 more fact,');
    expect(step()).toBe('concepts');
    // Together with "back" the facts are not lost, whatever becomes of going back.
    await flow.submit(dir, { more_facts: [{ ...f, id: 'both' }], back: 'look' });
    expect(readFileSync(join(dir, 'film', 'facts.json'), 'utf8')).toContain('"both"');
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
    const seen = { seen: 'a brass desk bell on a dark foot, I made the rim thicker' },
      world = join(dir, 'film/world.mjs');
    // Nothing was changed, and then nobody has looked at the change yet.
    expect((await flow.submit(dir, seen)).text).toContain('is the same as before');
    writeFileSync(world, readFileSync(world, 'utf8').replace('[0.205, 0.008]', '[0.209, 0.012]'));
    expect((await flow.submit(dir, seen)).text).toContain('Look at the picture');
    expect((await flow.submit(dir, seen)).text).toContain('film/shots/');
  });
  it(
    'tells where a broken shot is broken, and keeps good ones after a second take',
    async () => {
      const [first] = SCRIPT.scenes,
        file = join(dir, 'film/shots', `${first!.id}.mjs`);
      mkdirSync(join(dir, 'film/shots'), { recursive: true });
      writeFileSync(file, 'export default { camera: (w) => [[0, { at: w.bell, fill: 0.5 }]],\n play(t, w) { w.nothing.position.x = 1; } }');
      const a = await flow.submit(dir, {}, first!.id);
      expect(a.failed).toBe(true);
      expect(a.text).toMatch(/shots.*mjs:2/);
      const saw = 'a brass bell in the middle that is pressed and leaves a stroke',
        ids = SCRIPT.scenes.map((x) => x.id);
      // One by one, and three together.
      for (const group of [ids.slice(0, 1), ids.slice(1, 4), ids.slice(4, 5), ids.slice(5)]) {
        const hand = (text: string) =>
          group.length === 1
            ? flow.submit(dir, text ? { seen: text } : {}, group[0])
            : flow.submit(dir, { scenes: Object.fromEntries(group.map((x) => [x, text])) });
        for (const take of [1, 2]) {
          for (const id of group) writeFileSync(join(dir, 'film/shots', `${id}.mjs`), shotFor(id, take));
          const r = await hand(take === 2 ? saw : '');
          expect(r.pictures).toHaveLength(Math.min(4, group.length));
          // Nobody can have seen pictures that were not made yet.
          if (take === 2) expect(r.text.match(/these pictures are new/g)).toHaveLength(Math.min(4, group.length));
        }
        const kept = await hand(saw);
        expect(kept.text.match(/is kept/g), kept.text).toHaveLength(group.length);
        if (group.length > 1) expect(kept.text.match(/# Step /g) ?? []).toHaveLength(step() === 'shots' ? 0 : 1);
      }
      expect(step()).toBe('sound');
    },
    process.env.CI ? 1200000 : 120000,
  );
  it(
    'writes the music and mixes it',
    async () => {
      expect((await flow.submit(dir, { score: { chords: [9], scenes: {} } })).failed).toBe(true);
      const a = await flow.submit(dir, { score: SCORE, voice: 'none' });
      expect(a.failed, a.text).toBeUndefined();
      expect(existsSync(join(dir, 'film/build/sound.wav'))).toBe(true);
      expect(a.text).toContain('call `render`'.replace('call', 'Call'));
    },
    process.env.CI ? 1200000 : 60000,
  );
  it(
    'films a draft, measures it, and asks a stranger',
    async () => {
      expect((await flow.render(dir, 'final')).failed).toBe(true);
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
        weakest: ids.slice(0, 3).map((scene) => ({ scene, why: 'the light is flat', change: 'move the camera closer to the button' })),
      };
      const old = { ...weak, weakest: weak.weakest.map((w) => ({ ...w, why: 'too far away' })) };
      expect((await flow.submit(dir, old)).text).toContain('word for word');
      expect((await flow.submit(dir, weak)).text).toContain('go back to the bench');
      f.write('state.json', { ...loadState(f), step: 'review' });
      const last = weak.weakest.map((w) => ({ ...w, why: 'a little slow' }));
      expect((await flow.submit(dir, { ...weak, weakest: last, good_enough: 'the bell reads well at every size' })).text).toContain('Everything is approved');
      expect(flow.why(f)).toContain('Weak places that are left');
      const page = readFileSync(join(dir, 'film/board.html'), 'utf8');
      expect(page).toContain('build/draft.mp4');
      expect(page).toContain('build/looks/desk.jpg');
    },
    process.env.CI ? 1200000 : 180000,
  );
});
