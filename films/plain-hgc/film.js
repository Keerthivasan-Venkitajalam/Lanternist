// The film. pose(t) puts every toy where it is at second t; nothing depends on the frame before.
import * as THREE from 'three';
import { Lens, W, H } from './lens.js';
import * as T from './toys.js';
const { MONO, SANS, IVORY, INK, RED, ROW, STEP, AXIS } = T, BLUE = '#1c63a8';
const json = (f) => fetch(f).then((r) => r.json()), [TL, DATA] = await Promise.all([json('timeline.json'), json('data.json')]);
const face = new FontFace('JetBrains Mono', 'url(../hgcjepa/web/fonts/jetbrains-mono-400.woff2)'); document.fonts.add(await face.load());
await Promise.all([document.fonts.load(`40px ${SANS}`), document.fonts.load(`bold 40px ${SANS}`)]);
const C = TL.cue, B = TL.beat, PLAY = Object.fromEntries(TL.plays.map((p) => [p.id, p]));
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, s5 = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };

const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping;
const lens = new Lens(renderer), scene = new THREE.Scene(); scene.environment = T.studio(renderer); scene.fog = new THREE.Fog(0, 40, 90); scene.background = new THREE.Color();
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), T.mat.ground); ground.receiveShadow = true; scene.add(ground);
const lamp = (size) => { const l = new THREE.DirectionalLight(); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -.0004; l.shadow.normalBias = .02; l.shadow.radius = 1.5; scene.add(l, l.target); return l; };
const key = lamp(2048), dome = lamp(1024);

// ---------- the music box and its rolls
const src = DATA.good.map((l) => l.replace(/^ +/, (s) => ' '.repeat(s.length / 2)));
const box = T.makeBox(src.map((l) => [[l]])); scene.add(box.group);
const plate = (...tok) => T.plateTexture(tok), FACE = {
  good: box.plates[3].m.map, wrong: plate(['  while a '], ['<=', RED], [' x:']), fix: plate(['  while a '], ['<', BLUE], [' x:']),
  sum: box.plates[4].m.map, zero: plate(['    a += '], ['0', BLUE], [' * y + 1']),
};
const FLIPS = [[3, C.flip, 'good', 'wrong'], [4, C.land1 + .05, 'sum', 'zero'], [4, C.out1 + .1, 'zero', 'sum'], [3, C.land2 + .05, 'wrong', 'fix']];
const beatsOf = (p) => { // the drum starts, keeps time with the tune, and runs out
  if (p.id === 'X') { const lim = p.stop - p.t0, raw = (u) => (u <= p.hold ? u / B : (p.hold + (Math.exp(p.k * (u - p.hold)) - 1) / p.k) / B); return (t) => { const u = t - p.t0; return u < 0 ? -.35 * (1 - clamp((u + .7) / .7) ** 2) / B : u < lim ? raw(u) : raw(lim) + .35 * (1 - Math.exp(-(u - lim) * 9)); }; }
  const st = p.steps, end = st.at(-1), v0 = st[1][2] / (st[1][0] - st[0][0]), v1 = (end[2] - st.at(-2)[2]) / (end[0] - st.at(-2)[0]);
  return (t) => { const u = t - p.t0; if (u < 0) return -.3 * (1 - clamp((u + .6) / .6) ** 2) * v0; if (t > end[0]) { const w = clamp((t - end[0]) / 1.3); return end[2] + v1 * 1.3 * (w - w * w / 2); }
    let i = 0; while (i < st.length - 2 && st[i + 1][0] <= t) i++; return mix(st[i][2], st[i + 1][2], (t - st[i][0]) / (st[i + 1][0] - st[i][0])); };
};
const text = (i) => { const e = DATA.edits[i]; if (e.line >= 0) return e.text; const b = DATA.bug.map((l) => l.trim()), left = e.text.split('\n').map((l) => l.trim()); return 'without ' + b.find((l) => !left.includes(l)); };
const pinsOf = (p) => (p.id === 'X' ? Array.from({ length: 48 }, (_, i) => [[4, 5, 3][i % 3], Math.PI - i * STEP]) : p.steps.map(([, l, b]) => [l, Math.PI - b * 3 * STEP]));
const TAG = { good: 'while a < x:', bug: 'while a <= x:', endless: 'while a <= x:', one: text(0), two: text(1) };
for (const p of TL.plays) { p.roll3 = T.makeRoll(pinsOf(p), TAG[p.roll]); p.roll3.position.copy(AXIS); box.group.add(p.roll3); p.beats = beatsOf(p); p.rows = [0, 1, 2, 3, 4, 5, 6].map((l) => p.steps.filter((s) => s[1] === l).map((s) => s[0])); }
const WHO = [[0, 'A'], [C.wide, 'B'], [C.wrong, 'C'], [C.clear, 'X'], [C.guess1, 'D'], [C.out1 + .05, 'E'], [C.clear2, 'F'], [108, 'B2'], [C.end, 'Z']];
const last = (list, t) => { let r = list[0]; for (const e of list) if (e[0] <= t) r = e; return r[1]; };
const before = (times, t) => { let lo = 0, hi = times.length; while (lo < hi) { const m = (lo + hi) >> 1; if (times[m] <= t) lo = m + 1; else hi = m; } return lo; };

// ---------- trees and guards
const instances = (geo, m, n) => { const im = new THREE.InstancedMesh(geo, m, n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im; };
const trees = instances(T.treeGeometry(), T.mat.paint, 10), red = instances(T.soldierGeometry(RED), T.mat.paint, 300), bare = instances(T.soldierGeometry(null), T.mat.paint, 100), gold = instances(T.soldierGeometry('#f0b323', '#3a2a1c', '#191817'), T.mat.paint, 20);
const SX = 1.15, slot = (i) => -5.65 + SX * i, posts = Array.from({ length: 11 }, (_, i) => [slot(i) + .45, 5.0]);
{ const more = []; for (let z = 5; z < 34; z += 1.12) for (let x = -26; x < 27; x += SX) more.push([slot(0) + .45 + Math.round((x - slot(0)) / SX) * SX, z + (z > 5 ? .1 : 0)]);
  more.sort((p, q) => Math.hypot(p[0], (p[1] - 6) * 1.1) - Math.hypot(q[0], (q[1] - 6) * 1.1)); const has = new Set(posts.slice(0, 10).map((p) => p.map((x) => x.toFixed(2)).join())); for (const p of more) { const k = p.map((x) => x.toFixed(2)).join(); if (!has.has(k)) { has.add(k); (posts.crowd ??= posts.slice(0, 10)).push(p); } } }
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = v3(), S = v3();
const fall = (t, land) => { const u = land - t; if (u > .38) return null; if (u > 0) return { y: 30 * u * u, s: clamp((.38 - u) / .06), q: 1, w: 0 }; const a = -u, h = a < .15 ? .75 * a * (1 - a / .15) * 1.3 : 0; return { y: h, s: 1, q: 1 - .16 * Math.exp(-a * 16) * Math.cos(a * 46), w: .11 * Math.exp(-a * 7) * Math.sin(a * 34) }; };
const place = (im, i, x, y, z, { s = 1, q = 1, w = 0, yaw = 0, lean = 0 } = {}) => { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(lean, yaw, w)), S.set(s * (2 - q), s * q, s * (2 - q))); im.setMatrixAt(i, M); };
const lift = (t, go) => { const u = t - go; return u <= 0 ? 0 : 34 * u * u; };

// ---------- the seventy-five rolls
const shelf = new THREE.Group(); scene.add(shelf);
const N = 75, perm = Array.from({ length: N }, (_, i) => (i * 29 + 37) % N), rolls = DATA.edits.map((e, i) => {
  const seq = e.run.map((r) => r[0]).join('').slice(0, 48), k = perm.indexOf(i), col = k % 15, row = Math.floor(k / 15);
  return { seq, grid: [(col - 7) * 3.5, (row - 2) * 4.1 - 2], line: [i * 1.62 - 1.6, -i * 2.55 + 1.5], yaw: (T.rnd() - .5) * .8, speed: .8 + T.rnd() * 1.6, start: C.rolls + 7.2 * T.rnd() ** 1.3 - .4 };
});
const parts = [['tube', 'brass'], ['rims', 'brass'], ['knob', 'brass'], ['grooves', 'brassDark']].map(([g, m]) => { const im = new THREE.InstancedMesh(T.rollGeo[g], T.mat[m], N); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; shelf.add(im); return im; });
const pinList = rolls.flatMap((r, i) => [...r.seq].map((c, k) => ({ i, k, m: T.pinMatrix(+c, Math.PI * .94 - k * STEP) })));
const shelfPins = new THREE.InstancedMesh(T.rollGeo.pin, T.mat.pin, pinList.length); shelfPins.castShadow = true; shelfPins.frustumCulled = false; shelf.add(shelfPins);
const halo = new THREE.InstancedMesh(new THREE.SphereGeometry(.26, 24, 16).translate(.1, 0, 0), new THREE.ShaderMaterial({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 n,c,e;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalMatrix*mat3(instanceMatrix)*normal;c=instanceColor.rgb;e=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec3 n,c,e;void main(){float k=max(dot(normalize(n),normalize(e)),0.);gl_FragColor=vec4(c*(.35*pow(k,5.)+1.6*pow(k,60.)),1.);}' }), pinList.length); halo.frustumCulled = false; halo.setColorAt(0, new THREE.Color(0)); shelf.add(halo);
const tags = rolls.map((r, i) => { const m = T.mat.paint.clone(); m.vertexColors = false; m.map = T.tagTexture(text(i), 1); m.roughness = .4; const o = new THREE.Mesh(T.rollGeo.tag, m); o.castShadow = o.receiveShadow = true; shelf.add(o); return o; });
const TURN = 1.54, TAGY = new THREE.Matrix4().makeRotationY(TURN); rolls[1].start = C.rolls; rolls[1].speed = .9; rolls[1].yaw = -.17 + (C.hush - C.rolls) * .9;
const R4 = new THREE.Matrix4(), c0 = new THREE.Color(), GLOW = new THREE.Color('#9fd8ff');
function poseShelf(t) {
  const ordered = t > C.order;
  rolls.forEach((r, i) => {
    const go = s5((t - C.order - .1 - i * .021 - (i % 7) * .05) / 2.7); r.x = mix(r.grid[0], r.line[0], go); r.z = mix(r.grid[1], r.line[1], go);
    const T1 = Math.min(t, C.hush), spin = T1 > r.start ? -(T1 - r.start) * r.speed - .25 * r.speed * Math.min(0, 0) : 0; const a = mix(r.yaw + spin, -.26, go);
    R4.makeRotationY(a).setPosition(r.x, -1.95, r.z); r.m = r.m ?? new THREE.Matrix4(); r.m.copy(R4); for (const im of parts) im.setMatrixAt(i, R4);
    tags[i].matrixAutoUpdate = false; tags[i].matrix.multiplyMatrices(R4, TAGY); tags[i].matrixWorldNeedsUpdate = true;
  });
  const on = t > C.hush + 4 && t < C.front + .5; halo.visible = on;
  for (let j = 0; j < pinList.length; j++) {
    const p = pinList[j]; M.multiplyMatrices(rolls[p.i].m, p.m); shelfPins.setMatrixAt(j, M);
    if (on) { // still rolls, read by light: one pin after another, in the order the lines would run
      halo.setMatrixAt(j, M); const r = rolls[p.i], w = 64.4 + (p.i === 1 ? 0 : .9 + (Math.hypot(r.grid[0] - rolls[1].grid[0], r.grid[1] - rolls[1].grid[1]) * .085)), u = p.i === 1 ? 7 + (t - 64.6) / (B / 2) - p.k : (t - w) * 11 - p.k; const laps = ((u % 60) + 60) % 60;
      const g = t < w || t > C.front - .6 ? 0 : laps < 14 ? Math.exp(-laps / 3.6) : 0; halo.setColorAt(j, c0.copy(GLOW).multiplyScalar(g * 2.6));
    }
  }
  for (const im of parts) im.instanceMatrix.needsUpdate = true; shelfPins.instanceMatrix.needsUpdate = true; halo.instanceMatrix.needsUpdate = true; if (on) halo.instanceColor.needsUpdate = true;
}

// ---------- light
const L = {
  dawn: { k: ['#ffd9a0', 3.6], d: [-.75, .62, .42], soft: .10, s: ['#a9cbe0', 1.5], env: .95, ex: .92 },
  day: { k: ['#fff0d6', 4.1], d: [-.5, .8, .5], soft: .09, s: ['#c4dfee', 2.1], env: 1, ex: .95 },
  red: { k: ['#ff7a3c', 4.6], d: [-.85, .36, .32], soft: .07, s: ['#b0668a', 1.5], env: .85, ex: .95 },
  cold: { k: ['#b9d2f0', 2.2], d: [-.6, .7, .3], soft: .05, s: ['#7fa2c8', 1.5], env: .6, ex: .9 },
  shop: { k: ['#ffd9a6', 3.6], d: [.62, .62, .45], soft: .11, s: ['#9fc0d6', 1.4], env: .9, ex: .92 },
  moon: { k: ['#86aef5', .85], d: [.7, .5, -.45], soft: .06, s: ['#4566b8', .42], env: .2, ex: .95 },
  noon: { k: ['#ffe3ad', 5.0], d: [-.55, .7, .55], soft: .10, s: ['#d2e4ee', 2.3], env: 1.15, ex: .98 },
};
const LIGHT = [[0, 'dawn'], [7.8, 'dawn'], [7.81, 'day'], [41.5, 'day'], [47.5, 'red'], [C.slam, 'red'], [C.slam + .05, 'cold'], [50.1, 'cold'], [50.11, 'shop'], [59.7, 'shop'], [60.3, 'moon'], [70.8, 'moon'], [73.6, 'shop'], [74.2, 'shop'], [74.21, 'dawn'], [81.5, 'dawn'], [84.5, 'noon'], [94.5, 'noon'], [94.51, 'day'], [108.9, 'day'], [108.91, 'dawn'], [112.5, 'dawn'], [112.51, 'day'], [115.5, 'day'], [117.5, 'noon'], [130, 'noon']];
const col = (h) => new THREE.Color(h);
for (const l of Object.values(L)) { l.kc = col(l.k[0]); l.sc = col(l.s[0]); l.dir = v3(...l.d).normalize(); }
function light(t, lens4, focus, ext) {
  let i = 0; while (LIGHT[i + 1][0] <= t) i++; const [t0, a0] = LIGHT[i], [t1, b0] = LIGHT[i + 1], a = L[a0], b = L[b0], k = a0 === b0 ? 0 : ss(t0, t1, t);
  const dir = a.dir.clone().lerp(b.dir, k).normalize(), soft = mix(a.soft, b.soft, k), kc = a.kc.clone().lerp(b.kc, k), sc = a.sc.clone().lerp(b.sc, k), ki = mix(a.k[1], b.k[1], k), si = mix(a.s[1], b.s[1], k);
  const alb = T.mat.ground.color, bg = new THREE.Color(); for (const c of 'rgb') bg[c] = alb[c] * .93 / Math.PI * (kc[c] * ki * dir.y + sc[c] * si * .667); bg.multiplyScalar(1.3); scene.background.copy(bg); scene.fog.color.copy(bg);
  const r = Math.sqrt(lens4.c) * soft, h = 2 * Math.PI * lens4.d, side = v3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(side), set = (l, d, c, k2) => { l.color.copy(c); l.intensity = k2; l.target.position.copy(focus); l.position.copy(focus).addScaledVector(d, 60); const q = l.shadow.camera; if (q.right !== ext) { q.left = q.bottom = -ext; q.right = q.top = ext; q.near = 5; q.far = 120; q.updateProjectionMatrix(); } l.shadow.normalBias = ext * .0022; };
  set(key, dir.clone().addScaledVector(side, r * Math.cos(h)).addScaledVector(up, r * Math.sin(h)).normalize(), kc, ki);
  const q = Math.sqrt(lens4.a) * .985, o = 2 * Math.PI * lens4.b; set(dome, v3(q * Math.cos(o), Math.sqrt(1 - q * q), q * Math.sin(o)), sc, si);
  scene.environmentIntensity = 1; for (const m of Object.values(T.mat)) { m.userData.e ??= m.envMapIntensity; m.envMapIntensity = m.userData.e * mix(a.env, b.env, k); }
  return mix(a.ex, b.ex, k);
}

// ---------- shots: from one view to another. p eye, t looked at, f angle, ap lens opening, foc what is sharp
const X1 = 1.36; // where teeth and pins meet
const SHOTS = [
  [0, 3.9, { p: [3.4, 5.5, 5.2], t: [1.55, 4.75, .1], f: 25, ap: .09, foc: [X1, 4.7, .1] }, { p: [2.2, 4.4, 5.0], t: [1.35, 4.35, .1], f: 25, ap: .09, foc: [X1, 4.4, .1] }],
  [3.9, 7.8, { p: [-3.6, 4.6, 7.4], t: [-.9, 4.55, 0], f: 30, ap: .07, foc: [-.6, 4.5, 0] }, { p: [-1.6, 4.5, 9.2], t: [-.1, 4.5, 0], f: 34, ap: .05, foc: [-.4, 4.4, 0] }],
  [7.8, 12.4, { p: [-3.2, 5.2, 22.5], t: [0, 3.0, 1], f: 27, ap: .07, foc: [0, 1, 4] }, { p: [-1.0, 5.5, 20.5], t: [0, 3.1, 1], f: 27, ap: .07, foc: [0, 2, 3] }],
  [12.4, 15.4, { p: [-7.6, 2.5, 12.2], t: [-4.3, 1.75, 3], f: 32, ap: .11, foc: [-4.2, .7, 5] }, { p: [-2.2, 2.6, 12.6], t: [-.6, 1.9, 3], f: 32, ap: .11, foc: [-.6, .7, 5] }, 'lin'],
  [15.4, 22.1, { p: [5.4, 5.4, 18.4], t: [.4, 2.75, 1], f: 31, ap: .06, foc: [0, 3, 2] }, { p: [.6, 5.7, 20.2], t: [0, 3.15, 1], f: 27, ap: .06, foc: [0, 2.6, 3] }],
  [22.1, 27.4, { p: [2.2, 5.5, 9.4], t: [-.6, 4.6, 0], f: 30, ap: .06, foc: [-1.2, 4.7, 0] }, { p: [-1.2, 4.9, 7.2], t: [-1.3, 4.4, 0], f: 34, ap: .06, foc: [-1.3, 4.7, 0] }],
  [27.4, 30.6, { p: [-5.4, 5.0, 18.2], t: [0, 2.7, 1], f: 31, ap: .06, foc: [0, 3.0, 2] }, { p: [-3.8, 5.2, 18.8], t: [0, 2.7, 1], f: 31, ap: .06, foc: [0, 3, 2] }, 'lin'],
  [30.6, 37.7, { p: [2.4, 2.7, 13.4], t: [1.6, 1.9, 3], f: 31, ap: .11, foc: [2.5, .8, 5] }, { p: [7.7, 2.1, 12.6], t: [5.2, 1.35, 4], f: 29, ap: .11, foc: [6.3, .8, 5] }, 'late'],
  [37.7, 41.9, { p: [0, 4.6, 20.4], t: [0, 2.9, 1], f: 28, ap: .06, foc: [0, 2, 3] }, { p: [0, 5.2, 21.2], t: [0, 2.8, 1.5], f: 28, ap: .06, foc: [0, 1.6, 4] }],
  [41.9, 45.4, { p: [-5.2, 2.0, 14.5], t: [-.5, 1.6, 3], f: 34, ap: .09, foc: [-.6, .8, 6] }, { p: [-7.4, 3.6, 17.5], t: [-.3, 1.4, 4], f: 34, ap: .08, foc: [0, .8, 7] }],
  [45.4, 46.5, { p: [2.9, 4.9, 6.2], t: [1.2, 4.35, .1], f: 27, ap: .08, foc: [X1, 4.4, .1] }, { p: [2.6, 4.7, 5.6], t: [1.2, 4.3, .1], f: 27, ap: .08, foc: [X1, 4.4, .1] }, 'lin'],
  [46.5, 48.9, { p: [0, 10, 30], t: [0, 1.5, 6], f: 32, ap: .08, foc: [0, .6, 9] }, { p: [0, 21, 38], t: [0, 0, 9], f: 34, ap: .05, foc: [0, .6, 10] }, 'lin'],
  [48.9, 50.1, { p: [-1.3, 1.5, 12.7], t: [1.2, .75, 6], f: 30, ap: .07, foc: [.55, .6, 8.4] }, { p: [-1.15, 1.45, 12.5], t: [1.2, .75, 6], f: 30, ap: .07, foc: [.55, .6, 8.4] }],
  [50.1, 54.6, { p: [-8.5, 3.0, 16.5], t: [-3, 2.1, 0], f: 34, ap: .09, foc: [-3.5, 2, 6.2] }, { p: [3.5, 3.2, 15.5], t: [1.5, 2.1, 0], f: 34, ap: .09, foc: [2.6, 2, 6.2] }, 'lin'],
  [54.6, 59.9, { p: [10, 9, 25], t: [0, 1, 0], f: 34, ap: .12, foc: [0, 2, 2] }, { p: [0, 24, 37], t: [0, 0, -2.4], f: 35, ap: .08, foc: [0, 2, -2] }],
  [59.9, 66.0, 'near', 'near2'],
  [66.0, 68.6, { p: [-9, 5.4, 18], t: [-1, 1.8, -2], f: 36, ap: .12, foc: [-2, 2, 2] }, { p: [-6, 7.4, 21], t: [0, 1.2, -2], f: 36, ap: .10, foc: [-1, 2, 1] }],
  [68.6, 74.2, { p: [2, 17, 31], t: [2, 0, -5], f: 37, ap: .10, foc: [0, 2, -2] }, { p: [-5.4, 3.7, 14.4], t: [1.35, 2.0, -1.2], f: 30, ap: .13, foc: [-1.2, 2, 2.6] }],
  [74.2, 76.05, { p: [6.4, 5.0, 12.6], t: [1.0, 3.6, 0], f: 37, ap: .05, foc: [1.4, 3.6, 1] }, { p: [5.4, 4.8, 12.2], t: [.8, 3.5, 0], f: 37, ap: .05, foc: [1.4, 3.6, 1] }],
  [76.05, 80.9, { p: [2.6, 2.3, 17.8], t: [.2, 2.4, 2], f: 30, ap: .08, foc: [-4.9, .8, 5] }, { p: [-6.6, 1.7, 13.0], t: [-3.3, 1.55, 3], f: 30, ap: .10, foc: [-5.2, .7, 5] }, 'in'],
  [80.9, 83.0, { p: [-3.8, 4.9, 17.2], t: [.2, 2.75, 1], f: 33, ap: .06, foc: [0, 3, 2] }, { p: [-2.4, 5.0, 17.0], t: [.1, 2.75, 1], f: 33, ap: .06, foc: [0, 3, 2] }, 'lin'],
  [83.0, 85.3, { p: [4.4, 5.0, 9.6], t: [.5, 4.4, 0], f: 34, ap: .06, foc: [0, 4.5, 0] }, { p: [2.8, 4.8, 10.2], t: [.3, 4.35, 0], f: 34, ap: .06, foc: [0, 4.5, 0] }, 'lin'],
  [85.3, 87.6, { p: [1.6, 1.5, 11.8], t: [-1.4, 1.6, 3], f: 33, ap: .11, foc: [-1.4, .7, 5] }, { p: [5.6, 1.6, 12.2], t: [2.0, 1.6, 3], f: 33, ap: .11, foc: [2.4, .7, 5] }, 'lin'],
  [87.6, 94.5, { p: [-4.6, 3.4, 18.0], t: [0, 2.9, 1.5], f: 29, ap: .06, foc: [0, 2.2, 3.5] }, { p: [0, 6.2, 21.4], t: [0, 2.9, 1.5], f: 27.5, ap: .05, foc: [0, 2.2, 3.5] }],
  [94.5, 108.9, { p: [-9.5, 9.6, 21], t: [-3.0, .2, .3], f: 36, ap: .07, foc: [.5, .5, 1] }, { p: [-6.5, 13.0, 21], t: [-3.4, .0, .2], f: 35, ap: .05, foc: [.5, .5, 0] }],
  [108.9, 112.5, { p: [-3.2, 4.9, 6.6], t: [-1.4, 4.6, 0], f: 30, ap: .09, foc: [-1.6, 4.7, 0] }, { p: [2.9, 5.1, 5.2], t: [1.45, 4.55, .1], f: 27, ap: .09, foc: [X1, 4.6, .2] }],
  [112.5, 130, { p: [-5.6, 4.7, 22.6], t: [-4.6, 3.35, 1], f: 31, ap: .07, foc: [1, 2.4, 3.5] }, { p: [-4.4, 4.9, 21.6], t: [-4.3, 3.3, 1], f: 30.5, ap: .07, foc: [1, 2.4, 3.5] }],
];
{ const r = rolls[1].grid; const near = { p: [r[0] - 2.6, 3.0, r[1] + 10.6], t: [r[0] + .1, 2.3, r[1]], f: 30, ap: .11, foc: [r[0], 2.3, r[1] + 1.1] }, near2 = { p: [r[0] - .6, 3.0, r[1] + 7.6], t: [r[0] + .05, 2.3, r[1]], f: 30, ap: .11, foc: [r[0], 2.3, r[1] + 1.1] }; for (const s of SHOTS) for (const i of [2, 3]) if (s[i] === 'near') s[i] = near; else if (s[i] === 'near2') s[i] = near2; }
function camera(t) {
  let s = SHOTS[0]; for (const q of SHOTS) if (q[0] <= t) s = q; const [t0, , a, b, e] = s, t1 = s[1] > 121 ? 119.6 : s[1]; let k = clamp((t - t0) / (t1 - t0));
  k = e === 'lin' ? k : e === 'late' ? ss(0, .55, k) * .92 + .08 * k : e === 'in' ? s5(k / .5) * .94 + .06 * k : mix(k, ss(0, 1, k), .75);
  const v = (n) => v3(...a[n]).lerp(v3(...b[n]), k); return { p: v('p'), t: v('t'), foc: v('foc'), f: mix(a.f, b.f, k), ap: mix(a.ap, b.ap, k), shot: s[0] };
}

// ---------- everything at second t
let tables = '';
function pose(t, i, j) {
  const cam = camera(t), tc = Math.max(t, cam.shot), sh = cam.shot, inShelf = sh >= 50 && sh < 74, inStats = sh === 94.5; t = tc;
  shelf.visible = inShelf; box.group.visible = !inShelf && !inStats;
  let nT = 0, nR = 0, nB = 0, nG = 0;
  if (inShelf) poseShelf(t);
  if (box.group.visible) {
    let id = last(WHO, t), tp = t; if (id === 'B2') { id = 'B'; tp = PLAY.B.t0 + (t - 109.6) * .55; }
    if (id === 'X' && t < PLAY.X.t0 - .9) id = 'X'; const p = PLAY[id], b = p.beats(tp), rot = b * 3 * STEP;
    for (const q of TL.plays) q.roll3.visible = q === p; p.roll3.rotation.y = -rot; let y = 0;
    const drop = (l) => { const u = l - t; return u > 0 ? 26 * u * u : -u < .16 ? 1.1 * -u * (1 + u / .16) : 0; };
    if (id === 'D') y = t < C.out1 ? drop(C.land1) : lift(t, C.out1); if (id === 'E') y = t < 87 ? drop(C.land2) : 0; p.roll3.position.y = Math.min(y, 14);
    if (id === 'E' && t < C.out1 + .7) { const o = PLAY.D.roll3; o.visible = true; o.position.y = lift(t, C.out1); o.rotation.y = -PLAY.D.beats(t) * 3 * STEP; }
    box.big.rotation.y = -rot; box.pin.rotation.y = rot * 60 / 14; box.fan.rotation.y = rot * 60 / 14 * 2; box.key.rotation.x = rot * .5 + (t < 1 ? (1 - t) * 5 : 0);
    const shake = id === 'X' ? ss(43, 48.8, t) * (t < C.slam ? 1 : Math.exp(-(t - C.slam) * 14)) : 0;
    box.group.position.set(shake * .035 * Math.sin(t * 91), 0, shake * .03 * Math.sin(t * 77)); box.group.rotation.z = shake * .006 * Math.sin(t * 63);
    box.plates.forEach((pl, r) => {
      const hits = p.rows[r], n = before(hits, tp), was = n ? tp - hits[n - 1] : 9, next = n < hits.length ? hits[n] - tp : 9; let glow = Math.exp(-was / .16) * (was < 8 ? 1 : 0), d = 0;
      if (next < .05) d = -.075 * (1 - next / .05) ** 1.5; else d = .06 * Math.exp(-was / .16) * Math.sin(was * 150);
      if (sh === 108.9) glow = r === 3 ? ss(109.0, 109.5, t) * (1 - .6 * ss(110.8, 111.4, t)) : 0;
      pl.m.emissiveIntensity = glow * .85; if (pl.tine) pl.tine.rotation.y = -d * 1.2; pl.pivot.rotation.set(0, -d * .10, 0);
    });
    const show = { 3: 'good', 4: 'sum' };
    for (const [r, at, a, c] of FLIPS) { if (t >= at) { const k = clamp((t - at) / .42), e = s5(k); show[r] = e < .5 ? a : c; if (k < 1) box.plates[r].pivot.rotation.x = e * 2 * Math.PI; } }
    for (const r of [3, 4]) { const m = box.plates[r].m, f = FACE[show[r]]; if (m.map !== f) { m.map = m.emissiveMap = f; } }
    // guards and trees
    const z = 4.05, lands = p.land, go = id === 'C' ? C.clear : id === 'D' ? C.out1 : id === 'E' ? C.clear2 : 1e9;
    const treeAt = (n, from, gone) => { for (let q = 0; q < n; q++) { const f = fall(t, from + q * (from === C.trees2 + .15 ? .07 : .13)); if (!f) continue; const u = lift(t, gone + .05 + q * .07); if (u > 25) continue; place(trees, nT++, slot(q), f.y + u, z, { ...f, w: f.w * .5, yaw: q * 1.3, s: f.s * .64 * (1 + .06 * Math.sin(q * 5)) }); } };
    if (id === 'B' && sh < 100) treeAt(10, C.trees + .3, 1e9); if (id === 'C') treeAt(10, -50, C.clear); if (id === 'X') treeAt(10, -50, C.clear); if (id === 'E') treeAt(10, C.trees2 + .15, 1e9); if (id === 'F') treeAt(10, -50, C.clear2);
    if (id === 'Z') for (let q = 0; q < 3; q++) { const f = fall(t, 112.6 + .12 * q); if (f) place(trees, nT++, .0 + SX * q, f.y, z, { ...f, w: f.w * .5, yaw: q * 1.3, s: f.s * .64 }); }
    const guard = (x, zz, f, up = 0, extra = {}) => { if (f && up < 25 && nR < 300) place(red, nR++, x, f.y + up, zz, { ...f, ...extra }); };
    const from = { X: [PLAY.C, C.clear], F: [PLAY.E, C.clear2] }[id];
    if (from && t < from[1] + 2) from[0].land.forEach((l, q) => guard(...posts[q], { y: 0 }, lift(t, from[1] + .05 + q * .07)));
    if (sh < 100 || id === 'Z') lands.forEach((l, q) => {
      const f = fall(t, l); if (!f) return; let [x, zz] = id === 'X' ? posts.crowd[q] : posts[q], ex = { yaw: ((q * 37) % 11 - 5) * .025 };
      if (id === 'Z') [x, zz] = [SX * 1 + .45, 5.0];
      if (id === 'X' && t > C.slam && q === TOPPLE) { const u = clamp((t - C.slam - .1) / .52), k = u < 1 ? u * u * u : 1 - .10 * Math.abs(Math.sin((t - C.slam - .62) * 18)) * Math.exp(-(t - C.slam - .62) * 7); ex = { w: -k * 1.47 }; f.y = .2 * Math.min(1, k); }
      guard(x, zz, f, lift(t, go), { ...ex, w: (f.w ?? 0) + (ex.w ?? 0) });
    });
  }
  if (inStats) for (let q = 0; q < 100; q++) {
    const c = q % 10, r = Math.floor(q / 10), x = (c - 4.5) * 1.28 + 1.4, z = 4.6 - r * 1.22, when = q < 43 ? mix(C.red0, C.red1, q / 42) : q < 53 ? mix(C.gold0, C.gold1, (q - 43) / 9) : 1e9, born = 94.75 + (r + c * .3) * .05, f = fall(t, born); if (!f) continue;
    const u = clamp((t - when + .12) / .34), hop = 4 * u * (1 - u) * .8, o = { ...f, yaw: u * 2 * Math.PI, q: f.q }; const im = u < .5 ? bare : q < 43 ? red : gold; place(im, im === bare ? nB++ : im === red ? nR++ : nG++, x, f.y + hop, z, o);
  }
  trees.count = nT; red.count = nR; bare.count = nB; gold.count = nG; for (const im of [trees, red, bare, gold]) { im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true; }
  const wide = sh === 46.5, far = inShelf ? (sh === 59.9 ? 9 : sh === 66 || sh === 50.1 ? 22 : 34) : wide ? 26 : sh === 41.9 ? 15 : [0, 3.9, 22.1, 45.4, 108.9].includes(sh) ? 5.5 : 11.5;
  const focus = inShelf ? (sh === 59.9 ? v3(rolls[1].grid[0], 1, rolls[1].grid[1]) : sh === 68.6 ? v3(4, 0, -6) : v3(0, 0, 0)) : wide ? v3(0, 0, 9) : sh === 48.9 ? v3(0, 0, 7) : far < 6 ? v3(0, 4, 0) : v3(0, 1.5, 2.5);
  const ex = light(t, j, focus, far); const fogFar = inShelf ? [26, 78] : wide ? [48, 100] : [30, 75]; scene.fog.near = fogFar[0]; scene.fog.far = fogFar[1];
  return { ...cam, ex, fade: ss(.05, 1.3, t) * (1 - ss(C.total - .55, C.total - .05, t)), vig: inShelf && t > 60 && t < 72 ? .5 : .34 };
}
const TOPPLE = posts.crowd.findIndex((p) => Math.abs(p[0] - .55) < .6 && Math.abs(p[1] - 8.46) < .6);

// ---------- the panel on the box
function drawPanel(t) {
  const { g, w, h } = box.panel.userData; let id = last(WHO, t); if (id === 'B2') id = 'B'; if (id === 'E' && t < C.trees2) id = 'E'; const p = PLAY[id], n = t >= p.t0 - .01 ? before(p.land, t) : 0, since = n ? t - p.land[n - 1] : 9, done = t > p.steps.at(-1)[0], call = t < C.trees2 && id === 'E' ? 'D' : id; const want = { A: 10, B: 10, C: 10, X: 0, D: 0, E: 10, F: 0, Z: 1 }[call];
  const wrong = n > want || (done && n !== want); g.fillStyle = IVORY; g.fillRect(0, 0, w, h); g.fillStyle = '#cdbf9c'; g.fillRect(812, 34, 4, h - 68); g.fillRect(1428, 34, 4, h - 68);
  const label = (s, x) => { g.font = `44px ${SANS}`; g.fillStyle = '#7a6b4e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '7px'; g.fillText(s, x, 52); g.letterSpacing = '0px'; };
  label('THE CALL', 410); label('GUARDS NEEDED', 1122); label('GUARDS SENT', 1738);
  g.font = `136px ${MONO}`; g.fillStyle = INK; g.fillText(`f(${PLAY[call].call.join(', ')})`, 410, 166); g.fillText(want, 1122, 166);
  // counting wheels
  g.save(); g.beginPath(); g.rect(1500, 88, 480, 152); g.clip(); g.fillStyle = wrong ? RED : INK; const k = since < .09 ? s5(since / .09) : 1, a = String(Math.max(0, n - 1)).padStart(3, ' '), b = String(n).padStart(3, ' ');
  for (let c = 0; c < 3; c++) { const x = 1738 + (c - 1 - (n > 99 ? 0 : n > 9 ? .5 : 1)) * 84; if (a[c] !== b[c] && k < 1) { g.fillText(a[c], x, 166 - 150 * k); g.fillText(b[c], x, 166 + 150 * (1 - k)); } else g.fillText(b[c], x, 166); }
  g.restore(); box.panel.needsUpdate = true;
}

// ---------- words over the picture
const over = T.canvasTexture(W, H, () => {}); over.colorSpace = THREE.NoColorSpace; over.generateMipmaps = false; over.minFilter = THREE.LinearFilter; over.premultiplyAlpha = true;
function words(t) {
  const { g } = over.userData; g.clearRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const say = (s, x, y, { font = `42px ${SANS}`, c = T.CREAM, a = 1, align = 'left', sp = 0 } = {}) => { if (a <= .002) return 0; g.globalAlpha = a; g.font = font; g.fillStyle = c; g.textAlign = align; g.letterSpacing = `${sp}px`; g.fillText(s, x, y); const w = g.measureText(s).width; g.globalAlpha = 1; return w; };
  const card = (x, y, w, h, a, r = 14) => { if (a <= .002) return; g.globalAlpha = a; g.shadowColor = 'rgba(10,26,34,.4)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = '#c4912f'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = IVORY; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h - 8, r - 4); g.fill(); g.globalAlpha = 1; };
  const label = (s, x, y, a) => { g.font = `42px ${SANS}`; g.letterSpacing = '0px'; card(x, y, g.measureText(s).width + 64, 82, a); say(s, x + 32, y + 55, { c: INK, a }); };
  const during = (a, b, f = .3) => ss(a, a + f, t) * (1 - ss(b - f, b, t));
  label('A real contest entry, from Project CodeNet', 80, 930, during(23.0, 27.2));
  label('75 programs, each one change away', 80, 930, during(51.0, 54.5));
  { const a = during(66.2, 73.6); card(80, 838, 1010, 174, a); say('H-GC-JEPA', 114, 914, { font: `bold 66px ${SANS}`, c: INK, a }); say('A neural network that imagines how code will run', 114, 976, { c: INK, a }); }
  label('Try 1 of 75', 80, 68, during(75.0, 80.8)); label('Try 2 of 75', 80, 68, during(81.8, 85.2));
  if (t > 94.5 && t < 108.9) {
    const n = Math.round(clamp((t - C.red0) / (C.red1 - C.red0)) * 43), m = 43 + Math.round(clamp((t - C.gold0) / (C.gold1 - C.gold0)) * 10), a = ss(100.4, 100.9, t), b = ss(105.0, 105.5, t), c = INK, k = ss(96.4, 96.9, t);
    card(80, 80, 640, 920, k); say('100 real mistakes,', 124, 158, { font: `46px ${SANS}`, c, a: k }); say('10 tries at each', 124, 212, { font: `46px ${SANS}`, c, a: k });
    say(n, 118, 420, { font: `bold 200px ${SANS}`, c: RED, a }); say('The classic method:', 124, 478, { c, a }); say('follow the failing lines', 124, 526, { c, a });
    say(m, 118, 730, { font: `bold 200px ${SANS}`, c: '#b37400', a: b }); say('The same lines, with the', 124, 788, { c, a: b }); say('network choosing the change', 124, 836, { c, a: b });
    const f = `28px ${SANS}`, q = k; say('833 contest bugs that one change can repair.', 124, 916, { font: f, c, a: q }); say('Pass: right on the test inputs. Mean of 4 models.', 124, 952, { font: f, c, a: q });
  }
  if (t > C.end) {
    const c = '#0f2a33';
    say('H-GC-JEPA', 100, 392, { font: `bold 124px ${SANS}`, c, a: ss(113.0, 113.6, t), sp: -1 });
    say('Hear the code', 104, 486, { font: `62px ${SANS}`, c, a: ss(115.4, 115.8, t) }); say('before you run it.', 104, 558, { font: `62px ${SANS}`, c, a: ss(116.2, 116.6, t) });
    const a = ss(116.9, 117.5, t); say('pip install hgcjepa', 104, 690, { font: `40px ${MONO}`, c, a }); say('github.com/Keerthivasan-Venkitajalam/hgc-jepa', 104, 746, { font: `26px ${MONO}`, c, a });
  }
  over.needsUpdate = true;
}
window.frame = (t, n = 24) => { drawPanel(t); words(t); return lens.shoot(scene, pose, t, n, 1 / 60, over); };
window.send = async (t, n) => { const px = window.frame(t, n); await fetch('/frame', { method: 'POST', body: px }); };
window.gpu = () => { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; };
window.ready = true;
