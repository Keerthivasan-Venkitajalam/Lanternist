// A shot that is a page: real html, laid out by the browser, photographed and measured.
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { Theatre } from '../src/browser.ts';
import { Film } from '../src/film.ts';
import { each, fromJpegs } from '../src/gauge.ts';
import { posters } from '../src/posters.ts';
import { dimensions } from '../src/scout.ts';
import { LOOK, SCRIPT } from './sample.ts';

const dir = mkdtempSync(join(tmpdir(), 'lanternist-p-')),
  first = SCRIPT.scenes[0]!,
  put = (play: string, more = '') =>
    writeFileSync(
      join(dir, 'film', 'shots', `${first.id}.mjs`),
      `export default { page: { html: '<table data-hero><tr id="a"><td>one ring</td></tr><tr id="b"><td>two</td></tr></table><p id="n" class="display">0</p><h2 class="title fixed" data-word="0"></h2>${more}', css: '.stage{background:#fff;color:#111} table{margin:300px 200px 40px;font-size:60px} p{margin-left:200px} h2{position:absolute;right:80px;bottom:80px}', play(t, p, w, kit) { ${play} } } };`,
    );
let th: Theatre;
beforeAll(async () => {
  mkdirSync(join(dir, 'film', 'shots'), { recursive: true });
  writeFileSync(join(dir, 'film', 'look.json'), JSON.stringify(LOOK));
  writeFileSync(
    join(dir, 'film', 'script.json'),
    JSON.stringify({ ...SCRIPT, scenes: [{ ...first, words: [{ text: 'Counted once', from: 0, to: 60, role: 'title' }] }] }),
  );
  writeFileSync(join(dir, 'film', 'world.mjs'), 'export default () => ({});');
  put(
    "p.arrive(t, 'tr', 0.2); p.count(t, '#n', 1, 2, 1400); if (t > 1.5) p.$('#a').remove(); p.mark('#b', t / 2); p.camera(t, [[0, {}], [3, { at: '#b', fill: 0.5 }]]);",
  );
  th = new Theatre(new Film(dir));
  await th.open();
});
afterAll(async () => {
  await th.close();
  rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
});
const at = (t: number) => th.shoot({ times: [t], width: 640, samples: 1, measure: true });
it('is the same picture whenever it is asked for', async () => {
  const a = await at(1),
    late = await at(2.9),
    b = await at(1);
  expect(late.jpeg.equals(a.jpeg)).toBe(false);
  // The browser may round the edge of a leaning letter another way. Nobody can see 1 of 255.
  const { rgb, w, h } = await fromJpegs([a.jpeg, b.jpeg], 16 / 9),
    half = w * h * 3;
  let most = 0;
  for (let i = 0; i < half; i++) most = Math.max(most, Math.abs(rgb[i]! - rgb[half + i]!));
  expect(most).toBeLessThan(4);
});
it('knows what can be read, how large, and what a running number says in the end', async () => {
  const { info } = await at(1.3),
    all = info.prints!.map((x) => x.text);
  expect(all).toEqual(expect.arrayContaining(['one ring', 'two', '1,400', 'Counted once']));
  expect(info.boxes.find((x) => x.text === 'Counted once')!.contrast).toBeGreaterThan(10);
  expect(info.hero).toBeGreaterThan(0.05);
});
it('gives a picture for a link and one for a feed, and leaves no browser behind', async () => {
  mkdirSync(join(dir, 'film', 'out'), { recursive: true });
  const two = await posters(new Film(dir), 'x', 'Dingdong');
  expect(two.map((f) => dimensions(f))).toEqual([
    [1200, 630],
    [1080, 1350],
  ]);
  const left = readdirSync(join(tmpdir(), 'lanternist-browsers')).filter((d) => d.startsWith(`${process.pid}-`));
  expect(left).toHaveLength(1);
});
it('says what is wrong with a selector, a script and a picture that is not there', async () => {
  put("p.arrive(t, '.rows', 0);");
  await th.load();
  await expect(at(1)).rejects.toThrow(/nothing in the html is ".rows"/);
  put('', '<img src="assets/none.png">');
  await expect(th.load()).rejects.toThrow(/none\.png is not there/);
});
it('tells the ground, what is faded, and whether the page is seen from an angle', async () => {
  put("p.put('td', { fade: 0.2 });");
  await th.load();
  const flat = (await at(1)).info;
  expect(flat.ground).toBe('rgb(255, 255, 255)');
  expect(flat.faint![0]).toBe(2);
  expect(flat.deep).toBe(false);
  put("p.camera(t, [[0, { nod: 40, yaw: -15 }]]); p.lift('td', 1);");
  await th.load();
  const deep = await at(1);
  expect(deep.info.deep).toBe(true);
  expect(deep.jpeg.length).toBeGreaterThan(1000);
  if (process.env.SHOW) writeFileSync(process.env.SHOW, deep.jpeg);
});
it('measures letters in an svg at the size its viewBox gives them, and keeps the ink of the look', async () => {
  put('', '<svg width="800" height="400" viewBox="0 0 200 100"><text x="10" y="50" font-size="20">Riverside</text></svg>');
  await th.load();
  expect((await at(1)).info.prints!.find((x) => x.text === 'Riverside')!.high).toBeCloseTo(80 / 1080, 2);
});
it('lets text be pale on purpose, and says when the hero has no size', async () => {
  put(
    '',
    '<p class="line" data-faint style="color:#ddd;font-size:40px">pale because it is the fault</p><p class="line" style="color:#ddd;font-size:40px">pale by mistake</p>',
  );
  await th.load();
  const i = (await th.shoot({ times: [1], width: 960, samples: 4, measure: true })).info,
    texts = i.boxes.map((x) => x.text);
  expect(texts).toContain('pale by mistake');
  expect(texts).not.toContain('pale because it is the fault');
  expect(i.hollow).toBeUndefined();
  writeFileSync(
    join(dir, 'film', 'shots', `${first.id}.mjs`),
    'export default { page: { html: \'<div data-hero style="width:0;height:0"><p style="font-size:60px">there</p></div>\', css: ".stage{background:#fff}", play() {} } };',
  );
  await th.load();
  expect((await th.shoot({ times: [1], width: 960, samples: 4, measure: true })).info.hollow).toBe(true);
});
it('puts a light on one part, goes through things in an order, and shows what is said', async () => {
  put(
    "p.light(t, [[0, {}], [1, { at: '#a' }]]); if (t > 3) p.$('#n').textContent = p.follow(t, [p.$('#b'), p.$('#a')], 3, { every: 1 });",
    '<p data-voice></p><div data-wave style="width:400px"></div>',
  );
  await th.load();
  const on = async (t: number) => (await th.shoot({ times: [t], width: 640, samples: 1, measure: true })).info,
    before = await on(0.5),
    lit = await on(2.5),
    later = await on(4.8);
  expect(before.lit).toBeUndefined();
  expect(lit.lit).toBe(true);
  // What stands in the dark is not measured as words that somebody has to read.
  expect(before.boxes.map((x) => x.text)).toContain('two');
  expect(lit.boxes.map((x) => x.text)).not.toContain('two');
  expect(lit.boxes.map((x) => x.text)).toContain('one ring');
  expect(later.prints!.map((x) => x.text)).toContain('1');
  expect(lit.prints!.map((x) => x.text).join()).toContain('You hear it once.');
});
it('writes down what the machine says, takes a sheet apart, and tells where it stands', async () => {
  put(
    "const i = p.follow(t, [p.$('#b'), p.$('#a')], 1, { every: 1 }); p.log('#log', ['two', 'one'], i); if (t > 2.9) p.apart('#a', '#b', 1);",
    '<div id="log" data-log></div>',
  );
  await th.load();
  const at2 = (await th.shoot({ times: [2.5], width: 640, samples: 1, measure: true })).info,
    first = (await th.shoot({ times: [1.2], width: 640, samples: 1, measure: true })).info;
  const says = (x: typeof at2) => x.prints!.map((q) => q.text).join(' ');
  expect(says(first)).toContain('1');
  expect(says(at2)).toMatch(/2 ?one/);
  // A light nobody can see is no light: the least it does is one half.
  put("p.light(t, [[0, { at: '#a', dim: 0.05 }]]);");
  await th.load();
  expect((await th.shoot({ times: [2], width: 640, samples: 1, measure: true })).info.lit).toBe(true);
});
it('lets one thing become another, the same way every time, and shows neither twice', async () => {
  put("p.become(t, '#a', '#b', 1, { seconds: 2 }); if (t > 2.9) p.beam(t, '#n', '#b', 2.9);");
  await th.load();
  const at = (t: number) => th.shoot({ times: [t], width: 640, samples: 1, measure: true }),
    before = await at(0.9),
    way = await at(2),
    again = await at(2),
    after = await at(4);
  const says = (x: typeof way) => (x.info.prints ?? []).map((q) => q.text).join(' | ');
  expect(says(before)).toContain('one ring');
  expect(says(before)).not.toMatch(/(^|\| )two/);
  expect(says(after)).toContain('two');
  expect(says(after)).not.toContain('one ring');
  expect(before.info.did).toBeUndefined();
  expect(after.info.did).toEqual(['become', 'beam']);
  expect(way.jpeg.equals(before.jpeg)).toBe(false);
  // The same second is the same picture, whoever draws it and when.
  expect(again.jpeg.equals(way.jpeg)).toBe(true);
});
it('lets things pass in the depth of the room, one in front', async () => {
  put("p.parade(t, '.k', 0, { every: 1 });", '<div class="parade"><div class="glass k">first</div><div class="glass k">second</div></div>');
  await th.load();
  const at = async (t: number) => (await th.shoot({ times: [t], width: 640, samples: 1, measure: true })).info.prints!,
    high = (l: Awaited<ReturnType<typeof at>>, s: string) => l.find((x) => x.text === s)!.high;
  const a = await at(0.2),
    b = await at(1.4);
  expect(high(a, 'first')).toBeGreaterThan(high(a, 'second'));
  expect(high(b, 'second')).toBeGreaterThan(high(b, 'first'));
});
it('says how a picture is built, fills the room with a mood, and never shows a sum that is wrong', async () => {
  put(
    "p.$('table').style.display = 'none'; p.count(t, '#m', 0, 2, 2468.56, { digits: 2 }); p.mood(t, [[0, null], [1, '#c02020']]);",
    '<div class="middle"><div class="huge" id="m"></div></div>',
  );
  await th.load();
  const at = (t: number) => th.shoot({ times: [t], width: 640, samples: 1, measure: true });
  const half = await at(0.9),
    full = await at(2.5);
  expect(half.info.shape).toBe('middle');
  // What is measured is what it says in the end, also on the way.
  expect(half.info.prints!.some((x) => x.text === '2,468.56')).toBe(true);
  expect(full.info.did).toEqual(['mood']);
  expect(full.info.ground).toBe(half.info.ground);
  put(
    '',
    '<div class="sheet" data-hero style="position:absolute;left:60px;top:60px;width:700px;height:900px"></div><h2 class="title" style="position:absolute;left:1100px;top:300px">Words</h2>',
  );
  await th.load();
  expect((await at(1)).info.shape).toBe('beside');
});
it('makes a thing out of light, also a logo drawn as svg', async () => {
  const svg = '<svg id="logo" width="300" height="300" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="#30c080"/></svg>';
  put("p.gather(t, '#logo', 0.5, { seconds: 2 });", svg);
  await th.load();
  const at = async (t: number) => (await th.shoot({ times: [t], width: 640, samples: 1 })).jpeg;
  const [none, way, there] = [await at(0.2), await at(1.4), await at(3)];
  expect(way.length).toBeGreaterThan(none.length * 1.15);
  expect(there.equals(none)).toBe(false);
});
it('makes many out of one in a single call, brings each to the front, and lets somebody check them', async () => {
  const cards =
    '<div class="sheet one" style="position:absolute;left:600px;top:200px;width:600px;height:600px">whole</div><div class="parade">' +
    ['uno', 'due', 'tre'].map((x) => `<div class="glass c" style="width:400px;height:500px">${x}</div>`).join('') +
    '</div>';
  put("p.$('table').style.display = 'none'; const i = p.spread(t, '.one', '.c', 0, { every: 1 }); p.$('#n').textContent = String(i);", cards);
  await th.load();
  const at = async (t: number) => (await th.shoot({ times: [t], width: 640, samples: 1, measure: true })).info;
  expect((await at(0)).prints!.some((x) => x.text === 'whole')).toBe(true);
  const says = (await at(5)).prints!;
  expect(says.some((x) => x.text === 'whole')).toBe(false);
  expect(says.find((x) => x.text === 'due')!.high).toBeGreaterThan(says.find((x) => x.text === 'uno')!.high);
  expect((await at(8)).did).toContain('spread');
  put(
    "p.$('table').style.display = 'none'; p.$('#n').textContent = String(p.approve(t, '.c', 0, { seconds: 2 }));",
    `<div style="display:flex;gap:60px">${'<div class="glass c" style="width:300px;height:300px"></div>'.repeat(3)}</div>`,
  );
  await th.load();
  const n = async (t: number) => (await at(t)).prints!.filter((x) => /^[0-3]$/.test(x.text)).map((x) => x.text);
  expect([await n(0), await n(1.1), await n(2.4)]).toEqual([['0'], ['2'], ['3']]);
});
it('counts white boxes, which is what a slide is made of', async () => {
  put(
    "p.$('table').style.display = 'none';",
    '<div class="stage-like">' +
      [0, 1, 2].map((i) => `<div style="position:absolute;left:${100 + i * 600}px;top:100px;width:500px;height:400px;background:#fff"></div>`).join('') +
      '</div>',
  );
  await th.load();
  expect((await th.shoot({ times: [1], width: 640, samples: 1, measure: true })).info.whites).toBe(3);
});
it('builds an object from solids, says where its points are, and sends the grains through it', async () => {
  const solids =
    '[{ lathe: [[14,-190],[92,-120],[108,20],[190,170]] }, { box: [300, 20, 40], at: [0, -200, 0], turn: 8 }, { rod: [[0,-150,0],[0,160,0]] }, { plate: [[0,-60],[50,40],[-50,40]], deep: 20 }]';
  put(
    `const at = p.object(t, ${solids}, { at: [960, 500], yaw: 0, nod: 0, draw: kit.ease(t, 0, 1) }); const [x, y] = at([0, 100, 0]); p.$('#n').textContent = Math.round(x) + ' ' + Math.round(y); p.become(t, '#a', '#b', 2, { by: [x, y], seconds: 2 });`,
  );
  await th.load();
  const at = (t: number) => th.shoot({ times: [t], width: 640, samples: 1, measure: true });
  const [none, there, way] = [await at(0), await at(1.5), await at(3)];
  expect(there.info.prints!.some((x) => x.text === '960 600')).toBe(true);
  expect(there.info.did).toEqual(['object']);
  expect(there.jpeg.equals(none.jpeg)).toBe(false);
  expect(way.info.did).toContain('become');
  put('p.object(t, [{ ball: 3 }], { at: [0, 0] });');
  await th.load();
  await expect(at(1)).rejects.toThrow(/lathe, box, plate or rod/);
});
it('stands a real thing in the page: turned by its parts, the same whenever it is asked for, and no words may lie on it', async () => {
  const world = (body: string) => writeFileSync(join(dir, 'film', 'world.mjs'), body);
  world(
    `export default (kit) => { const { group, box, surface, place } = kit, t = group(place(box(1, 1, 1, surface('brass', '#d8a94a')), [0, 0.5, 0])); t.knob = place(box(0.2, 0.2, 0.2, surface('plastic', '#f00')), [0, 1.1, 0]); t.add(t.knob); return { t }; };`,
  );
  const place = '<div class="obj" style="position:absolute;left:900px;top:200px;width:600px;height:700px"></div>';
  put(
    "w.t.knob.position.x += 0.3 * kit.ease(t, 1, 2); const q = p.solid(t, '.obj', w.t, { yaw: 0, pitch: 0 })([0, 0.6, 0]); p.$('#n').textContent = q.map(Math.round).join(' ');",
    place,
  );
  await th.load();
  const a = await at(0.5),
    moved = await at(2.5),
    b = await at(0.5);
  expect(moved.jpeg.equals(a.jpeg)).toBe(false);
  // What moved is put back by itself.
  expect(b.jpeg.equals(a.jpeg)).toBe(true);
  expect(a.info.did).toContain('object');
  expect(a.info.stood).toBeGreaterThan(0.6);
  expect(a.info.prints!.some((x) => x.text === '1200 550')).toBe(true);
  expect(a.info.laid).toBeUndefined();
  put("p.solid(t, '.obj', w.t, {});", `${place}<h2 style="left:1000px;top:400px;bottom:auto;font-size:90px">A headline</h2>`);
  await th.load();
  expect((await at(1)).info.laid).toBe('A headline');
  put("p.solid(t, '.obj', w.nothing, {});", place);
  await th.load();
  await expect(at(1)).rejects.toThrow(/needs a thing from world.mjs/);
  // The same thing in a real place: the camera travels, and the engine knows where the thing is.
  world(
    `export default (kit) => { const { box, surface, place } = kit, t = place(box(1, 1, 1, surface('brass', '#d8a94a')), [0, 0.5, 0]), s = place(box(0.2, 0.2, 0.05, surface('paper')), [-3, 0.5, 0.8]); kit.set('desk', t, s); return { t, s }; };`,
  );
  put(
    "w.s.position.x = -3 + 3 * kit.ease(t, 1, 2); p.room(t, [[0, kit.see(w.t, { fill: 0.8, yaw: 0, pitch: 0 })], [3, kit.see(w.t, { fill: 0.6, yaw: 0, pitch: 0 })]], { set: 'desk', room: { kind: 'cove', colour: '#e9eaec' }, thing: w.t, through: w.s });",
    '',
  );
  await th.load();
  const near = (await at(0.5)).info,
    done = (await at(2.5)).info;
  expect(near.did).toEqual(expect.arrayContaining(['room', 'object']));
  expect(near.did).not.toContain('through');
  expect(near.stood).toBeGreaterThan(0.6);
  expect(done.did).toContain('through');
  world('export default () => ({});');
});
it('stands every page in the place of the film, unless it says no: with the example that every agent is shown', async () => {
  const world = join(dir, 'film', 'world.mjs'),
    before = readFileSync(world, 'utf8'),
    shot = join(dir, 'film', 'shots', `${first.id}.mjs`);
  writeFileSync(world, readFileSync('examples/page/world.mjs', 'utf8'));
  // Every scene of the example is filmed, as it is printed on the card.
  const scenes = readFileSync('examples/page/shots.mjs', 'utf8')
    .split(/^\/\/ film\/shots\/.*$/m)
    .slice(1);
  expect(scenes.length).toBe(4);
  for (const x of scenes) {
    writeFileSync(shot, x);
    await th.load();
    const { info } = await at(2.5);
    expect(info.did).toEqual(expect.arrayContaining(['room', 'object']));
    expect(info.stood).toBeGreaterThan(0.2);
  }
  // Words that lie on a printed thing, and words with a box painted behind them.
  const words = (left: number, css = '') =>
    `export default { page: { html: '<h2 class="title fixed" style="position:absolute;margin:0;left:${left}px;top:560px;width:600px;${css}">Two words</h2>', views: (w, kit) => kit.see(w.slip, { fill: 0.6, yaw: 0, pitch: 80, side: 0.24 }) } };`;
  for (const [text, over, boxed] of [
    [words(1250), 'Two words', undefined],
    [words(60), undefined, undefined],
    [words(60, 'background:#123;'), undefined, 'Two words'],
  ] as const) {
    writeFileSync(shot, text);
    await th.load();
    const { info } = await at(1);
    expect([info.over, info.boxed]).toEqual([over, boxed]);
  }
  // A headline across the real program, although there is glass over it. And which way \"lift\" goes.
  mkdirSync(join(dir, 'film', 'assets'), { recursive: true });
  writeFileSync(
    join(dir, 'film', 'assets', 'screen.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="640" height="400" fill="#fff"/></svg>',
  );
  writeFileSync(
    world,
    `export default async (kit) => { const pad = await kit.tablet('screen.svg', 1.6); kit.place(pad, [0, 0.03, 0], [-90, 0, 0]); kit.set('s', pad); return { pad, place: { set: 's', thing: pad, room: { kind: 'cove', colour: '#888888' } } }; };`,
  );
  const seen = async (left: number, lift: number) => {
    writeFileSync(
      shot,
      `export default { page: { html: '<h2 class="title fixed" style="position:absolute;margin:0;left:${left}px;top:500px;width:300px">Two words</h2>', views: (w, kit) => kit.see([0, 0, 0], { wide: 5, yaw: 0, pitch: 80, lift: ${lift} }) } };`,
    );
    await th.load();
    return (await at(1)).info.over;
  };
  expect(await seen(850, 0)).toBe('Two words');
  expect(await seen(40, 0)).toBeUndefined();
  expect(await seen(850, 0.35)).toBeUndefined();
  // White paper is white in the picture, black print on it black. What is put away is in nobody's way, and dark words on paper need no cloud.
  writeFileSync(
    world,
    `export default (kit) => { const s = kit.sheet(1.6, 1, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.fillRect(0, 0, W / 2, H); }); kit.place(s, [0, 0.01, 0], [-90, 0, 0]); kit.set('s', s); return { s, place: { set: 's', thing: s, light: 'studio', room: { kind: 'table', colour: '#101820' } } }; };`,
  );
  // The look of the sample is a drawing with a pen. This one is photographed.
  const look = join(dir, 'film', 'look.json');
  writeFileSync(look, JSON.stringify({ ...LOOK, medium: 'page', way: { ...LOOK.way, picture: 'film' } }));
  const sheet = async (hide: string) => {
    writeFileSync(
      shot,
      `export default { page: { html: '<h2 class="title fixed" style="position:absolute;margin:0;left:700px;top:500px;width:600px;color:#fff">Two words</h2>', views: (w, kit) => kit.see([0, 0, 0], { wide: 1.2, yaw: 0, pitch: 86 }), play(t, p, w) { ${hide} } } };`,
    );
    await th.load();
    return at(1);
  };
  const paper = await sheet('p.$("h2").remove()'),
    { rgb, w, h } = await fromJpegs([paper.jpeg], 16 / 9),
    tone = (x: number) => rgb[(Math.floor(h * 0.85) * w + Math.floor(w * x)) * 3]!;
  expect(tone(0.7)).toBeGreaterThan(222);
  expect(tone(0.3)).toBeLessThan(60);
  expect((await sheet('')).info.laid).toBe('Two words');
  expect((await sheet('w.s.visible = false')).info.laid).toBeUndefined();
  // An empty table, one with a thing on it, and a headline across a thing that stands up.
  writeFileSync(
    world,
    `export default (kit) => { const table = kit.place(kit.box(14, 0.2, 10, kit.surface('wood')), [0, -0.1, 0]), can = kit.place(kit.box(0.5, 0.6, 0.4, kit.surface('steel')), [0, 0.3, 0]); kit.set('s', table, can); return { can, place: { set: 's', light: 'studio', room: { kind: 'table', colour: '#101820' } } }; };`,
  );
  const stands = async (from: string, play = '', wide = 2) => {
    writeFileSync(
      shot,
      `export default { page: { html: '<h2 class="title fixed" style="position:absolute;margin:0;left:700px;top:500px;width:600px;color:#fff">Two words</h2>', views: (w, kit) => kit.see(${from}, { wide: ${wide}, yaw: 0, pitch: 40 }), play(t, p, w) { ${play} } } };`,
    );
    await th.load();
    const { info } = await at(1);
    return [!!info.bare, info.across, info.halved, info.taken! > 0.14];
  };
  expect(await stands('[4, 0, 0]')).toEqual([true, undefined, undefined, false]);
  expect(await stands('[0, 0.3, 0]')).toEqual([false, 'Two words', undefined, false]);
  expect((await stands('[0.25, 0.3, 0]'))[2]).toBe('Two words');
  expect((await stands('[0, 0.3, 0]', '', 1.2))[3]).toBe(true);
  expect(await stands('[0, 0.3, 0]', 'w.can.visible = false')).toEqual([true, undefined, undefined, false]);
  writeFileSync(look, JSON.stringify(LOOK));
  writeFileSync(shot, "export default { page: { html: '<p>x</p>', place: false } };");
  await th.load();
  expect((await at(1)).info.did ?? []).not.toContain('room');
  writeFileSync(shot, "export default { page: { html: '' } };");
  await th.load();
  await expect(at(1)).rejects.toThrow(/where is the camera/);
  writeFileSync(world, before);
});
it('two scenes in the same place are one take: the place never goes away between them', async () => {
  const world = join(dir, 'film', 'world.mjs'),
    script = join(dir, 'film', 'script.json'),
    files = [world, script, join(dir, 'film', 'shots', `${first.id}.mjs`)],
    second = join(dir, 'film', 'shots', 'second.mjs'),
    before = files.map((x) => readFileSync(x, 'utf8'));
  writeFileSync(world, readFileSync('examples/page/world.mjs', 'utf8'));
  writeFileSync(script, JSON.stringify({ ...SCRIPT, scenes: [first, { ...first, id: 'second' }].map((x) => ({ ...x, words: [], says: [], cues: [] })) }));
  const shot = (yaw: number) => `export default { page: { html: '', views: (w, kit) => kit.see(w.hero, { fill: 0.6, yaw: ${yaw}, pitch: 30 }) } };`;
  writeFileSync(files[2]!, shot(-30));
  writeFileSync(second, shot(30));
  await th.load();
  const cut = new Film(dir).scenes()[1]!.start,
    pics = [];
  for (const t of [cut - 0.05, cut + 0.1, cut + 0.24, cut + 0.4, cut + 0.9]) pics.push((await th.shoot({ times: [t], width: 640, samples: 8 })).jpeg);
  const { one } = each(await fromJpegs(pics, 16 / 9)),
    light = one.map((x) => x.luma);
  expect(Math.max(...light) - Math.min(...light)).toBeLessThan(0.12);
  files.forEach((x, i) => {
    writeFileSync(x, before[i]!);
  });
  rmSync(second);
});
it('takes what a shot imports as it is now, not as it was', async () => {
  const other = join(dir, 'film', 'other.mjs'),
    shot = join(dir, 'film', 'shots', `${first.id}.mjs`),
    before = readFileSync(shot, 'utf8');
  writeFileSync(other, "export const word = 'first';");
  writeFileSync(shot, "import { word } from '../other.mjs';\nexport default { page: { html: `<h2>${word}</h2>`, play() {} } };");
  await th.load();
  expect((await at(1)).info.prints!.some((x) => x.text === 'first')).toBe(true);
  writeFileSync(other, "export const word = 'second';");
  await th.load();
  expect((await at(1)).info.prints!.some((x) => x.text === 'second')).toBe(true);
  writeFileSync(shot, before);
});
