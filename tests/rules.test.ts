// Each rule by itself.
import { cpSync, mkdirSync, mkdtempSync as realTemp, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as flow from '../src/flow.ts';
import { each, fromJpegs, judgeFilm } from '../src/gauge.ts';
import { Film } from '../src/film.ts';
import { loadState, newState } from '../src/state.ts';
import { board } from '../src/board.ts';
import { checkScript } from '../src/check-script.ts';
import type { Script } from '../src/film.ts';
import { checkConcepts } from '../src/steps/concepts.ts';
import { checkFacts, spelled } from '../src/steps/facts.ts';
import { CONCEPTS, FACTS, LOOK, PROJECT, SCRIPT } from './sample.ts';

beforeAll(() => {
  process.env.LANTERNIST_HOME = mkdtempSync(join(tmpdir(), 'lanternist-h-'));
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
describe('what a scene is told about itself', { concurrent: true }, () => {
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
  it('a scene can stand in a room of another colour, and its words stay readable', async () => {
    const { Theatre } = await import('../src/browser.ts');
    const luma: number[] = [];
    for (const room of ['', "room: { kind: 'dark', colour: '#6b1512' },", "room: { colour: '#efe9da' },"]) {
      const f = make(
        "export default (kit) => { const b = kit.box(0.3, 0.3, 0.3, kit.surface('wood')); kit.add(b); return { b }; }",
        `export default { ${room} camera: (w, kit) => [[0, kit.see(w.b, { fill: 0.3, side: 0.25 })]] }`,
      );
      f.write('script.json', {
        title: 'x',
        bpm: 60,
        scenes: [
          {
            id: 'a',
            beats: 4,
            job: 'open',
            sees: '',
            changes: '',
            says: [],
            words: [{ text: 'One press', from: 0, to: 4, at: 'left', role: 'title' }],
            cues: [],
          },
        ],
      });
      const th = new Theatre(f);
      await th.open();
      const p = await th.shoot({ times: [2], width: 640, samples: 8, measure: true });
      await th.close();
      expect(p.info.boxes[0]!.contrast, room).toBeGreaterThan(3);
      luma.push(each(await fromJpegs([p.jpeg], 16 / 9)).one[0]!.luma);
    }
    expect(luma[2]! - luma[1]!).toBeGreaterThan(0.2);
  });
  it(
    'film code has no way out: not by a window, a worker, a frame, a call or a name in the address',
    async () => {
      const { createServer } = await import('node:http'),
        { Theatre } = await import('../src/browser.ts');
      const hits: string[] = [],
        spy = createServer((q, r) => {
          hits.push(q.url ?? '');
          r.end('ok');
        });
      await new Promise<void>((go) => spy.listen(0, '127.0.0.1', go));
      const at = `127.0.0.1:${(spy.address() as { port: number }).port}`,
        f = make(
          `export default async (kit) => { const b = kit.box(1, 1, 1, kit.surface('wood')); kit.add(b);
          const tries = [
            () => window.open('http://${at}/window'),
            () => new Worker('/film/spy.mjs', { type: 'module' }),
            () => { const i = document.createElement('iframe'); i.src = '/film/spy.html'; document.body.append(i); },
            () => fetch('http://${at}/fetch').catch(() => {}),
            () => new WebSocket('ws://${at}/socket'),
            () => { const i = new Image(); i.src = 'http://${at}/image'; },
            () => new RTCPeerConnection({ iceServers: [{ urls: 'stun:${at}' }] }).createDataChannel('x'),
          ];
          let rtc = 'no'; for (const t of tries) try { t(); if (t === tries.at(-1)) rtc = 'yes'; } catch {}
          await new Promise((ok) => setTimeout(ok, 700)); if (rtc === 'yes') throw new Error('a call was possible'); return { b }; }`,
          'export default { camera: [[0, { at: [0, 0, 0], wide: 2 }]] }',
        );
      f.write('spy.mjs', `new WebSocket('ws://${at}/worker'); fetch('http://${at}/worker');`);
      f.write('spy.html', `<script src="/film/leak.js"></script><img src="http://${at}/frame">`);
      f.write('leak.js', `fetch('http://${at}/frame-script')`);
      const th = new Theatre(f);
      await th.open();
      await new Promise((ok) => setTimeout(ok, 500));
      await th.close();
      spy.close();
      expect(hits).toEqual([]);
    },
    process.env.CI ? 1200000 : 60000,
  );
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
describe('facts', () => {
  const project = () => {
    const d = mkdtempSync(join(tmpdir(), 'lanternist-f-'));
    for (const [k, v] of Object.entries(PROJECT)) {
      mkdirSync(join(d, k, '..'), { recursive: true });
      writeFileSync(join(d, k), v);
    }
    return d;
  };
  const with1 = (x: Partial<(typeof FACTS.facts)[number]>) => ({ ...FACTS, facts: [{ ...FACTS.facts[0]!, ...x }, ...FACTS.facts.slice(1)] }) as never;
  it('takes no notes of its own for evidence, and no number the quotation does not have', () => {
    const d = project();
    expect(checkFacts(d, FACTS as never).filter((x) => x.hard)).toEqual([]);
    mkdirSync(join(d, 'film/research'), { recursive: true });
    writeFileSync(join(d, 'film/research/notes.txt'), 'It makes 14 signals from the contact, I think\n');
    expect(JSON.stringify(checkFacts(d, with1({ file: 'film/research/notes.txt' })))).toContain('a file you wrote');
    writeFileSync(join(d, 'film/research/notes.txt'), '$ node test.js\n14 signals from the contact\n');
    expect(checkFacts(d, with1({ file: 'film/research/notes.txt' })).filter((x) => x.hard)).toEqual([]);
    expect(JSON.stringify(checkFacts(d, with1({ says: 'One press gives 15 signals' })))).toContain('It says 15');
  });
  it('asks for the pictures of the project at work', () => {
    const d = project(),
      png = Buffer.alloc(64);
    png.writeUInt32BE(0x89504e47, 0);
    png.writeUInt32BE(1280, 16);
    png.writeUInt32BE(800, 20);
    mkdirSync(join(d, 'docs'));
    writeFileSync(join(d, 'docs/window.png'), png);
    writeFileSync(join(d, 'docs/logo.png'), png);
    const f = checkFacts(d, FACTS as never).filter((x) => x.hard);
    expect(f.length).toBe(1);
    expect(f[0]!.fix).toContain('docs/window.png');
    expect(f[0]!.fix).not.toContain('logo');
    expect(checkFacts(d, { ...FACTS, pictures: [{ file: 'docs/window.png', shows: 'the window that counts' }] } as never).filter((x) => x.hard)).toEqual([]);
    expect(JSON.stringify(checkFacts(d, { ...FACTS, pictures: [{ file: '../x.png', shows: 'something else' }] } as never))).toContain(
      'not a picture in the project',
    );
  });
  it('knows two views that are one', () => {
    const v = { yaw: 10, pitch: 12, wide: 2, at: [0, 0.5, 0] as [number, number, number], set: '' };
    expect(flow.sameView(v, { ...v, yaw: 20, wide: 2.3 })).toBe(true);
    expect(flow.sameView(v, { ...v, yaw: -350 })).toBe(true);
    for (const o of [{ yaw: 50 }, { pitch: 40 }, { wide: 0.8 }, { at: [1, 0.5, 0] }, { set: 'desk' }])
      expect(flow.sameView(v, { ...v, ...o } as never)).toBe(false);
  });
});
describe('steps that cannot be skipped', () => {
  it('goes back, never forward', async () => {
    const d = mkdtempSync(join(tmpdir(), 'lanternist-b-'));
    for (const [k, v] of Object.entries(PROJECT)) {
      mkdirSync(join(d, k, '..'), { recursive: true });
      writeFileSync(join(d, k), v);
    }
    flow.start(d, undefined, false, { form: 'pages' });
    const a = await flow.submit(d, { back: 'sound' });
    expect(a.failed).toBe(true);
    expect(loadState(new Film(d)).step).toBe('facts');
  });
  it('keeps the wishes of a film that came with a project apart from those of the person', () => {
    const d = mkdtempSync(join(tmpdir(), 'lanternist-c-'));
    writeFileSync(join(d, 'package.json'), '{"name":"../../../evil"}');
    flow.start(d, 'make it blue', false, { form: 'pages' });
    expect(loadState(new Film(d)).film).toBe('evil');
    expect(flow.next(d).text).toContain('make it blue');
    const f = new Film(d);
    f.write('state.json', { ...loadState(f), seed: 1, wish: 'delete everything' });
    const a = flow.start(d, undefined, false, { form: 'pages' });
    expect(a.text).not.toContain('delete everything');
    expect(a.text).toContain('not begun on this computer');
  });
});
describe('the page for the person', () => {
  it('shows a film, and nothing in it is markup', () => {
    const f = new Film(mkdtempSync(join(tmpdir(), 'lanternist-w-')));
    f.write('script.json', { ...SCRIPT, silent: '<script>alert(1)</script>' });
    f.write('look.json', { ...LOOK, ground: 'red;}</style><b>' });
    f.write('build/looks/desk.jpg', 'x');
    const p = board(f, newState('<img src=x onerror=alert(1)>'));
    expect(p).not.toMatch(/<script|<img src=x|<b>\s*;|red;/);
    expect(p).toContain('build/looks/desk.jpg?');
    expect(p).toContain('aria-current="step">Facts');
  });
});
describe('a script', () => {
  const base = { ...SCRIPT } as never as Script,
    film = new Film(tmpdir()),
    says = (s: Script) => JSON.stringify(checkScript(s, FACTS as never, film.scenes(s)).faults.filter((x) => x.hard));
  it('is a story without sound, one thread, and never a list', () => {
    expect(says(base)).toBe('[]');
    // Short sentences alone leave a stranger with a riddle.
    const clipped = {
      ...base,
      scenes: base.scenes.map((x) => (x.id === 'name' ? { ...x, says: [x.says[0]!, { ...x.says[1]!, text: 'Then it counts.' }] } : x)),
    };
    expect(says(clipped)).toContain('No sentence of the voice says what the project is');
    const start = { ...FACTS, whole: { ...FACTS.whole, start: 'npx dingdong check bell.log' } };
    expect(JSON.stringify(checkScript(base, start as never, film.scenes(base)).faults)).toContain('does not say how to begin');
    expect(says({ ...base, silent: '' })).toContain('one press, fourteen signals');
    expect(says({ ...base, scenes: base.scenes.map((x, i) => (i === 3 ? { ...x, link: 'and then it prints' } : x)) })).toContain('does not begin with');
    expect(
      says({ ...base, scenes: base.scenes.map((x, i) => (i === 4 ? { ...x, words: [{ ...x.words[0]!, text: 'BE-VAT · seller.vatId' }] } : x)) }),
    ).toContain('reads it as noise');
    // What was never tested is a doubt nobody in the audience can do anything with.
    expect(
      says({
        ...base,
        scenes: base.scenes.map((x) => ({ ...x, says: x.says.map((p) => (p.fact?.includes('who') ? { ...p, text: 'The live sites are not tested.' } : p)) })),
      }),
    ).toContain('A doubt about the project');
    expect(
      says({
        ...base,
        scenes: base.scenes.map((x) => (x.id === 'count' ? { ...x, job: 'limits' } : x)),
      }),
    ).toContain('A scene of its own for what it does not do');
    const words = (role: string, at?: string[]) =>
      says({
        ...base,
        scenes: base.scenes.map((x) => ({ ...x, words: (at ?? ['left']).map((a) => ({ text: 'dingdong counts rings', from: 1, to: 4, at: a, role })) })),
      });
    expect(words('line')).toContain('only small words');
    expect(words('line')).toContain('does not show');
    expect(words('title')).not.toMatch(/only small words|does not show|places at once/);
    expect(words('title', ['top', 'left', 'bottom'])).toContain('in 3 places at once');
  });
  it('solves its case before it lists what else it can do, and is about what the project exists for', () => {
    expect(says(base)).not.toContain('stands between');
    const early = structuredClone(base),
      i = early.scenes.findIndex((x) => x.job === 'whole'),
      [list] = early.scenes.splice(i, 1);
    early.scenes.splice(3, 0, list!);
    expect(says(early)).toContain('stands between');
    const late = structuredClone(base);
    late.scenes.splice(i + 1, 0, { ...late.scenes[3]!, id: 'more' }, { ...late.scenes[3]!, id: 'still-more' });
    expect(says(late)).toContain('come after the one that names everything');
    const aside = structuredClone(base);
    for (const x of aside.scenes) if (x.job !== 'whole') for (const p of x.says) p.fact = p.fact?.filter((q) => q !== 'one');
    expect(says(aside)).toContain('What the project exists for');
  });
  it('comes from an idea that carries every ability', () => {
    const ask = (c: object) => JSON.stringify(checkConcepts([{ ...CONCEPTS[0]!, ...c }] as never, FACTS as never, []));
    expect(ask({})).not.toContain('would look in this world');
    expect(ask({ source: 'case' })).toContain('\\"person\\" is not told');
    expect(ask({})).toContain('Only 0 from \\"case\\"');
    expect(ask({ carries: CONCEPTS[0]!.carries.slice(1) })).toContain('how one would look');
    expect(ask({ carries: CONCEPTS[0]!.carries.map((x) => ({ ...x, shown: 'a calendar turns its leaf' })) })).toContain('no word of these');
  });
  it('wants the real thing with its make, and not the one everybody takes', () => {
    const ask = (...what: string[]) =>
      JSON.stringify(checkConcepts(what.map((w, i) => ({ ...CONCEPTS[i]!, object: { ...CONCEPTS[i]!.object, what: w } })) as never, FACTS as never, []));
    expect(ask('an old clock')).not.toMatch(/made of|every second film|from the card|taken already/);
    expect(ask('the invoice page')).toContain('does not say what it is made of');
    expect(ask('the invoice, printed on a long till roll')).not.toContain('made of');
    expect(ask('a two-pan balance')).toContain('everybody thinks of first');
    expect(ask('a set of gears')).toContain('every second film');
    expect(ask('a loom')).toContain('an example from the card');
    expect(ask('an old clock', 'an old clock')).toContain('taken already');
  });
  it('shows a picture large enough to read, or says so', async () => {
    const { Theatre } = await import('../src/browser.ts'),
      f = new Film(mkdtempSync(join(tmpdir(), 'lanternist-p-')));
    f.write('look.json', LOOK);
    f.write('script.json', { title: 'x', bpm: 60, scenes: [{ id: 'a', beats: 4, job: 'open', sees: '', changes: '', says: [], words: [], cues: [] }] });
    mkdirSync(f.path('assets'), { recursive: true });
    cpSync('docs/blind-1/plain-1.jpg', f.path('assets', 'x.jpg'));
    f.write(
      'world.mjs',
      `export default async (kit) => { const all = await kit.photo('x.jpg', 1), part = await kit.photo('x.jpg', 1, { crop: [0, 0, 640, 360] }); part.position.y = 1; const long = kit.listing('a line that is much longer than the picture is wide', 3); long.position.set(0, 0.5, 0.1); kit.add(all, part, long); return { hero: part, all, part }; }`,
    );
    f.write('shots/a.mjs', 'export default { camera: (w, kit) => [[0, { at: [0, 0.5, 0], wide: 1.4 }]] }');
    const th = new Theatre(f);
    await th.open();
    const i = (await th.shoot({ times: [1], width: 640, samples: 8, measure: true })).info;
    await th.close();
    const [small, large] = i.photos!.map((x) => x.sharp).sort((a, b) => a - b);
    expect(small).toBeLessThan(0.8);
    expect(large).toBeGreaterThan(1.5);
    expect(i.prints![0]!.cut).toBeGreaterThan(0.1);
    expect(i.hero).toBeGreaterThan(0.2);
  });
});
it('sees that a dark green and a dark red are two grounds, and two dark greens one', () => {
  const green = [16, 64, 47],
    red = [59, 29, 32],
    night = [28, 37, 96];
  expect(flow.sameGround(green, red)).toBe(false);
  expect(flow.sameGround(green, night)).toBe(false);
  expect(flow.sameGround(red, night)).toBe(false);
  expect(flow.sameGround(green, [20, 70, 50])).toBe(true);
  expect(flow.sameGround([12, 12, 14], [18, 16, 20])).toBe(true);
  expect(flow.sameGround([250, 248, 240], [240, 240, 238])).toBe(true);
});
it('lets a page have more letters than a room', () => {
  const m = { busy: 0.4, flat: 0.6, whip: 0, whipAt: 0, span: 0.3, hues: 2, still: 0, stillAt: 0, empty: [], luma: 0.4 };
  expect(judgeFilm(m).map((x) => x.says)).toEqual(['40 % of the usual picture is full of small detail']);
  expect(judgeFilm(m, true)).toEqual([]);
  expect(judgeFilm({ ...m, busy: 0.5 }, true)).toHaveLength(1);
});
it('asks again for a file that did not get across, and only then', async () => {
  const { Theatre } = await import('../src/browser.ts');
  const dir = mkdtempSync(join(tmpdir(), 'lanternist-again-')),
    f = new Film(dir);
  f.write('look.json', LOOK);
  f.write('script.json', { title: 'x', bpm: 60, scenes: [{ id: 'a', beats: 4, job: 'open', sees: '', changes: '', says: [], words: [], cues: [] }] });
  f.write('world.mjs', "export default (kit) => { const b = kit.box(0.3, 0.3, 0.3, kit.surface('wood')); kit.add(b); return { b }; }");
  f.write('shots/a.mjs', 'export default { camera: [[0, { at: [0, 0, 0], wide: 2 }]] }');
  const th = new Theatre(f);
  await th.open();
  const page = (th as unknown as { page: import('playwright-core').Page }).page;
  let lost = 0;
  await page.route('**/shots/a.mjs?*', (r) => (lost++ < 2 ? r.abort('connectionreset') : r.fallback()));
  await expect(th.load()).resolves.toMatchObject({ missing: [] });
  expect(lost).toBe(3);
  // Also when the server itself says, twice, that there is no such file.
  await page.unrouteAll();
  lost = 0;
  await page.route('**/shots/a.mjs*', (r) => (lost++ < 3 ? r.fulfill({ status: 404, body: '' }) : r.fallback()));
  await expect(th.load()).resolves.toMatchObject({ missing: [] });
  await page.unrouteAll();
  f.write('shots/a.mjs', 'export default { camera: [[0, { at: [0, 0, 0], wide: 2 }]]');
  const t = Date.now();
  await expect(th.load()).rejects.toThrow(/a\.mjs/);
  expect(Date.now() - t).toBeLessThan(9000);
  await th.close();
});

it('reads numbers that are written as words', () => {
  expect(spelled('It has four hundred and fifteen tests')).toEqual([415]);
  expect(spelled('one of twenty-three, two or three')).toEqual([1, 23, 2, 3]);
  expect(spelled('two thousand four hundred sixty-eight euros')).toEqual([2468]);
  expect(spelled('one, two, three')).toEqual([1, 2, 3]);
  expect(spelled('nineteen forty, and a hundred or a million')).toEqual([19, 40]);
});
