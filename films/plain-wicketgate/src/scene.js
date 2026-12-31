import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { TexturePass } from 'three/addons/postprocessing/TexturePass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const W = 1920, H = 1080, FPS = 30;
export const DURATION = 83.5;
const V = 5;                        // floor units a second of work
const COL = { person: '#3d93f5', crawl: '#f0702c', bot: '#00b894', bone: '#b4b0a8', ink: '#f3f1ec', soft: '#9a9ca3', bg: '#0a0b0e' };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const out3 = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = s => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

export const events = [];
const ev = (t, k, p = 0) => events.push({ t: +t.toFixed(3), k, p });

/* ---------- renderer ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = new THREE.Color(COL.bg);
scene.fog = new THREE.Fog(COL.bg, 30, 80);
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .38;
const camera = new THREE.PerspectiveCamera(34, W / H, .1, 400);
const sun = new THREE.DirectionalLight('#fff3e2', 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.radius = 5;
scene.add(sun, sun.target, new THREE.HemisphereLight('#9fb4d8', '#1a1512', .5));
const rim = new THREE.DirectionalLight('#4a86ff', .6); rim.position.set(12, 5, -14); scene.add(rim);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: '#101217', roughness: .82, metalness: .15 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.02; floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(400, 400, '#2a2f3a', '#1b1f27'); grid.position.y = -.01; grid.material.transparent = true; grid.material.opacity = .5; scene.add(grid);

/* lanes */
const LZ = [-.85, .85];
const lanes = new THREE.Group(); scene.add(lanes);
for (const z of LZ) {
  const bed = new THREE.Mesh(new THREE.BoxGeometry(160, .08, 1.3), new THREE.MeshStandardMaterial({ color: '#171a21', roughness: .55, metalness: .4 }));
  bed.position.set(-80, .03, z); bed.receiveShadow = true; lanes.add(bed);
  for (const s of [-.68, .68]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(160, .06, .035), new THREE.MeshStandardMaterial({ color: '#5a606d', roughness: .3, metalness: .9 }));
    rail.position.set(-80, .09, z + s); lanes.add(rail);
  }
}
/* the server: a dark machine with two slots */
const server = new THREE.Group(); scene.add(server);
const dark = new THREE.MeshStandardMaterial({ color: '#232833', roughness: .88, metalness: .2, envMapIntensity: .6 });
const body = new THREE.Mesh(new RoundedBoxGeometry(4, 2.4, 3.9, 4, .12), dark); body.position.set(2.05, 1.2, 0); body.castShadow = body.receiveShadow = true; server.add(body);
const slotMats = [];
for (const z of LZ) {
  const m = new THREE.MeshBasicMaterial({ color: '#000' }); slotMats.push(m);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .95), new THREE.MeshBasicMaterial({ color: '#000' }));
  hole.rotation.y = -Math.PI / 2; hole.position.set(.035, .55, z); server.add(hole);
  for (const [w, h, y, dz] of [[1.26, .035, 1.05, 0], [.035, .97, .56, -.63], [.035, .97, .56, .63]]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(.04, h, w), m); e.position.set(.02, y, z + dz); server.add(e);
  }
}
for (let i = 0; i < 7; i++) {
  const s = new THREE.Mesh(new THREE.BoxGeometry(2.6, .03, .03), new THREE.MeshBasicMaterial({ color: '#39414f' }));
  s.position.set(2.1, .7 + i * .2, 1.96); server.add(s);
}

/* the gate: the product's own mark, an arch with a small door */
function archShape(r, legs) { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, legs); s.absarc(0, legs, r, Math.PI, 0, true); s.lineTo(r, 0); return s; }
function arch(r, legs, thick, depth, mat) {
  const s = archShape(r, legs); const inner = r - thick;
  s.lineTo(inner, 0); s.lineTo(inner, legs); s.absarc(0, legs, inner, 0, Math.PI, false); s.lineTo(-inner, 0); s.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 48 }), mat);
  m.geometry.translate(0, 0, -depth / 2); m.castShadow = true; return m;
}
const white = new THREE.MeshPhysicalMaterial({ color: '#e9e6df', roughness: .25, metalness: .1, clearcoat: 1 });
const blueGlow = new THREE.MeshStandardMaterial({ color: '#2a7de0', emissive: '#2274e0', emissiveIntensity: .9, roughness: .3 });
function makeGate() {
  const g = new THREE.Group();
  const a = arch(2.3, 2, .24, .5, white); a.rotation.y = -Math.PI / 2; g.add(a);
  const d = arch(1.72, 1.1, .1, .14, blueGlow); d.rotation.y = -Math.PI / 2; g.add(d);
  return g;
}
const GX = -6;
const gate = makeGate(); gate.position.x = GX; scene.add(gate);
const ring = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 128), new THREE.MeshBasicMaterial({ color: '#5aa8ff', transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
ring.rotation.x = -Math.PI / 2; scene.add(ring);
const scan = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2), new THREE.MeshBasicMaterial({ color: '#3d93f5', transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
scan.rotation.y = Math.PI / 2; scan.position.set(GX, 1, 0); scene.add(scan);

/* the big end-card gate with its door */
const endGate = new THREE.Group(); scene.add(endGate);
{
  const a = arch(1.6, 1.55, .17, .35, white); endGate.add(a);
  const ds = archShape(.66, .85);
  const dg = new THREE.ExtrudeGeometry(ds, { depth: .1, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, curveSegments: 40 });
  dg.translate(.66, 0, 0);
  const door = new THREE.Mesh(dg, blueGlow); door.position.set(-.66, .03, 0); door.name = 'door'; endGate.add(door);
  const light = new THREE.Mesh(new THREE.ShapeGeometry(ds, 40), new THREE.MeshBasicMaterial({ color: '#1d4f8f' })); light.position.set(0, .03, -.1); endGate.add(light);
}

/* ---------- blocks ---------- */
const KIND = { person: { c: .06, l: .38, col: COL.person }, repo: { c: .06, l: .38, col: COL.person }, commit: { c: .35, l: 1.75, col: COL.crawl }, blame: { c: .5, l: 2.5, col: COL.crawl }, archive: { c: 1.5, l: 7.5, col: COL.crawl }, bot: { c: .06, l: .38, col: COL.bot } };
const geos = {};
const geo = l => geos[l] ??= new RoundedBoxGeometry(l - .08, .72, 1.02, 4, .11);
const clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), .02);
const pool = []; let used = 0;
function block(kind, x, y, z, o = {}) {
  let m = pool[used];
  if (!m) { m = new THREE.Mesh(geo(1.75), new THREE.MeshPhysicalMaterial({ roughness: .46, metalness: .05, clearcoat: .55, clearcoatRoughness: .4 })); m.castShadow = m.receiveShadow = true; scene.add(m); pool.push(m); }
  used++;
  const k = KIND[kind]; m.geometry = geo(o.len ?? k.l);
  m.material.color.set(k.col); if (o.drain) m.material.color.lerp(new THREE.Color(COL.bone), o.drain);
  m.material.emissive.copy(m.material.color); m.material.emissiveIntensity = o.glow ?? (kind === 'person' || kind === 'repo' ? .16 * (1 - (o.drain || 0)) : .02);
  m.material.clippingPlanes = o.noclip ? null : [clip];
  m.position.set(x, y ?? .47, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); m.scale.setScalar(o.s ?? 1); m.visible = true;
  return m;
}

/* ---------- overlay ---------- */
const out = document.getElementById('out'); const g = out.getContext('2d');
function text(s, x, y, o = {}) {
  const { size = 40, font = 'In', weight = 400, color = COL.ink, align = 'left', a = 1, ls = 0, shadow = true } = o;
  if (a <= 0) return 0;
  g.save(); g.globalAlpha = a; g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.letterSpacing = `${ls}px`;
  if (shadow) { g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 24; }
  g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
const head = (s, x, y, o = {}) => text(s, x, y, { size: 84, font: 'IT', weight: 700, ls: -2, ...o });
/* a line of type rising into place */
function rise(t, at, until, s, x, y, o = {}) {
  const i = out3(prog(t, at, at + .5)), e = prog(t, until - .25, until);
  head(s, x, y + (1 - i) * 36, { ...o, a: (o.a ?? 1) * i * (1 - e) });
}
const P = new THREE.Vector3();
function proj(x, y, z) { P.set(x, y, z).project(camera); return [(P.x + 1) / 2 * W, (1 - P.y) / 2 * H, P.z < 1]; }
/* an engineer's measure between two points in the world */
function measure(p0, p1, label, a, o = {}) {
  if (a <= 0) return;
  const [x0, y0] = proj(...p0), [x1, y1] = proj(...p1);
  g.save(); g.globalAlpha = a; g.strokeStyle = o.color || COL.ink; g.lineWidth = 2;
  const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy) || 1, ux = -dy / n * 11, uy = dx / n * 11;
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.moveTo(x0 + ux, y0 + uy); g.lineTo(x0 - ux, y0 - uy); g.moveTo(x1 + ux, y1 + uy); g.lineTo(x1 - ux, y1 - uy); g.stroke(); g.restore();
  text(label, (x0 + x1) / 2, (y0 + y1) / 2 - 18, { size: o.size || 34, font: 'JB', align: 'center', a, color: o.color || COL.ink });
}
function pill(s, x, y, a, o = {}) {
  if (a <= 0) return;
  g.save(); g.font = `600 ${o.size || 28}px In`; const w = g.measureText(s).width + 52, h = (o.size || 28) * 2;
  g.globalAlpha = a; g.fillStyle = 'rgba(16,18,24,.86)'; g.strokeStyle = o.color || '#3a404c'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(o.center ? x - w / 2 : x, y - h / 2, w, h, h / 2); g.fill(); g.stroke(); g.restore();
  text(s, (o.center ? x - w / 2 : x) + 26, y + (o.size || 28) * .36, { size: o.size || 28, weight: 600, a, shadow: false, color: o.text || COL.ink });
}
function scrim(side, a = .8) {
  const gr = side === 'left' ? g.createLinearGradient(0, 0, 1100, 0) : side === 'bottom' ? g.createLinearGradient(0, H, 0, H - 420) : g.createLinearGradient(0, 0, 0, 440);
  gr.addColorStop(0, `rgba(7,8,11,${a})`); gr.addColorStop(1, 'rgba(7,8,11,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function cam(pos, look, fov = 34) { camera.position.set(...pos); camera.lookAt(...look); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

/* ---------- the choreography ---------- */
const S = { a: 0, b: 6.75, c: 12.9, d: 16.1, e: 21.9, f: 28.0, g: 35.45, h: 38.1, i: 42.85, j: 51.15, k: 60.4, l: 69.45, m: 73.85 };

/* swarm queue: front of each lane, filled from the sky */
const R = rnd(11);
const heavy = () => { const n = R() * 20; return n < 12 ? 'commit' : n < 17 ? 'blame' : 'archive'; };
const queue = [[], []];
for (let l = 0; l < 2; l++) {
  let x = -1.2;
  for (let i = 0; i < 46; i++) {
    let kind = i < 2 ? (i ? 'commit' : 'repo') : heavy();
    if (l === 1 && i === 15) kind = 'person';
    const len = KIND[kind].l;
    queue[l].push({ kind, x: x - len / 2, len }); x -= len + .06;
    if (x < -74) break;
  }
}
const ME = queue[1].find(q => q.kind === 'person');
const drops = [];
queue.forEach((q, l) => q.forEach((b, i) => {
  const at = i < 2 ? S.d - 3 : S.d + .25 + Math.pow(i / 45, .62) * 4.6 + R() * .12 + l * .07;
  drops.push({ ...b, l, at, i }); if (i >= 2) ev(at + .42, 'drop', b.len);
}));
function drawQueue(t, o = {}) {
  for (const d of drops) {
    const p = prog(t, d.at, d.at + .45); if (p <= 0) continue;
    const y = .47 + (1 - p * p) * 9, bounce = t > d.at + .45 ? Math.abs(Math.sin((t - d.at - .45) * 14)) * Math.exp(-(t - d.at - .45) * 9) * .35 : 0;
    block(d.kind, d.x, y + bounce, LZ[d.l], { drain: o.drain, rz: (1 - p) * .25, glow: d.kind === 'person' && o.mine ? .25 + .35 * o.mine * (1 - (o.drain || 0)) : undefined });
  }
}

/* shot A */
function shotA(t) {
  const x = lerp(-9.6, -6.2, t / 6.75);
  gate.visible = false;
  block('person', x, null, LZ[1], { len: .38, glow: .3 });
  const k = ease(prog(t, 0, 6.75));
  cam(mix([x - 3.4, 2.3, 7.2], [x - 1.6, 2.7, 6.3], k), [x + .5, .7, .5], 30);
  return () => {
    scrim('left', .55);
    text('ONE PAGE VIEW', 140, 190, { size: 26, weight: 600, color: COL.person, ls: 6, a: prog(t, .6, 1.2) });
    rise(t, 1.2, 6.75, 'A person opens', 140, 290);
    rise(t, 1.5, 6.75, 'a page.', 140, 382);
    measure([x - .15, 1.25, LZ[1]], [x + .15, 1.25, LZ[1]], '60 ms of work', prog(t, 4.0, 4.5), { color: '#8fc2ff' });
  };
}
/* shot B: four lengths side by side */
const spec = [
  { kind: 'person', name: 'a person’s page', cost: '60 ms', z: -3.3, at: 6.75 },
  { kind: 'commit', name: 'an old commit', cost: '350 ms', z: -1.1, at: 8.0 },
  { kind: 'blame', name: 'a blame view', cost: '500 ms', z: 1.1, at: 9.95 },
  { kind: 'archive', name: 'a whole archive', cost: '1.5 s', z: 3.3, at: 11.3 }];
spec.forEach((s, i) => ev(s.at + .35, 'land', i));
function shotB(t) {
  gate.visible = false; lanes.visible = false; server.visible = false;
  const k = ease(prog(t, S.b, S.c));
  cam(mix([-1.2, 13.5, 10.2], [-.2, 12.2, 9.2], k), mix([-1.4, 0, -1.0], [-.9, 0, -1.0], k), 34);
  for (const s of spec) {
    const p = out3(prog(t, s.at, s.at + .55)); if (p <= 0) continue;
    const len = KIND[s.kind].l;
    block(s.kind, -4.2 + len / 2 - (1 - p) * 16, .38, s.z, { noclip: true, glow: .1 });
  }
  return () => {
    for (const s of spec) {
      const a = prog(t, s.at + .25, s.at + .6); const len = KIND[s.kind].l;
      const [x, y] = proj(-4.6, .4, s.z); text(s.name, x - 14, y + 12, { size: 34, align: 'right', a, color: s.kind === 'person' ? '#8fc2ff' : '#ffb084' });
      const [x2, y2] = proj(-4.2 + len + .25, .4, s.z); text(s.cost, x2 + 8, y2 + 13, { size: 38, font: 'JB', a: prog(t, s.at + .45, s.at + .75) });
    }
    scrim('top', .7);
    rise(t, 6.95, S.c, 'Every page has a length.', 140, 165);
    text('time your server spends making it', 144, 222, { size: 30, color: COL.soft, a: prog(t, 7.5, 8) });
  };
}
/* shot C: two at once */
function shotC(t) {
  gate.visible = false;
  const u = t - S.c;
  const seq = [['repo', 'commit', 'repo', 'person', 'commit', 'repo'], ['commit', 'repo', 'blame', 'repo', 'person', 'commit']];
  seq.forEach((q, l) => {
    let x = -1.2 - l * 1.3;
    q.forEach(kind => { const len = KIND[kind].l; block(kind, x - len / 2 + V * .55 * u, null, LZ[l]); x -= len + 1.3; });
  });
  const k = ease(prog(t, S.c, S.d));
  cam(mix([-8.5, 5.2, 11], [-10, 6.4, 11.5], k), [-1.6, .6, 0], 34);
  return () => {
    scrim('top', .75);
    rise(t, 13.05, S.d, 'Your server works on two at once.', 140, 165);
    const a = prog(t, 13.6, 14.1);
    let [x, y] = proj(1.9, 2.75, 0); pill('your site', x, y - 20, a, { center: true });
  };
}
/* shot D: the swarm */
const IPS = []; { const r = rnd(5); for (let i = 0; i < 400; i++) IPS.push(`${11 + (r() * 180 | 0)}.${r() * 256 | 0}.${r() * 256 | 0}.${1 + (r() * 254 | 0)}`); }
function shotD(t) {
  gate.visible = false; drawQueue(t);
  const k = ease(prog(t, S.d, S.e));
  cam(mix([-9, 6, 11], [-37, 21, 25], k), mix([-3, .5, 0], [-20, 0, 1], k), 36);
  scene.fog.near = 45; scene.fog.far = 120;
  return () => {
    scrim('left', .88);
    rise(t, 16.3, S.e, 'Then the swarm.', 110, 170);
    const n = Math.floor(lerp(3, 396, Math.pow(prog(t, 16.3, 21.3), 1.3)));
    g.save(); g.beginPath(); g.rect(0, 230, 800, 560); g.clip();
    for (let i = 0; i < 16; i++) {
      const j = n - i; if (j < 0) break;
      const y = 280 + i * 33, a = (1 - i / 16) * prog(t, 16.4, 16.8);
      text(IPS[j % 400], 112, y, { size: 22, font: 'JB', color: '#ffb084', a });
      text('“Chrome/143”', 390, y, { size: 22, font: 'JB', color: COL.soft, a: a * .8 });
    }
    g.restore();
    head(String(n), 110, 920, { size: 110, a: prog(t, 16.5, 17) });
    text('addresses, nearly all asking only once or twice', 112, 970, { size: 28, color: COL.soft, a: prog(t, 17.6, 18.1) });
  };
}
/* shot E: find the person */
function shotE(t) {
  gate.visible = false;
  const k = ease(prog(t, 22.0, 24.9));
  drawQueue(t, { mine: prog(t, 24, 25) });
  const px = ME.x, z = LZ[1];
  const p0 = [-3, 7, 13], l0 = [-5, 0, 0], p1 = [px - 4.6, 4.6, 8.4], l1 = [px + 1.2, .5, z - .2];
  const drift = prog(t, 24.9, S.f) * .7;
  cam(mix(p0, p1, k).map((v, i) => v + (i === 0 ? drift : 0)), mix(l0, l1, k), 34);
  return () => {
    scrim('top', .85); scrim('bottom', .6);
    const a = prog(t, 24.3, 24.8);
    const [x, y] = proj(px, 1.0, z);
    if (a > 0) { g.save(); g.globalAlpha = a; g.strokeStyle = '#8fc2ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y - 96); g.stroke(); g.restore(); pill('the person', x, y - 126, a, { center: true, color: COL.person }); }
    rise(t, 22.3, 24.6, 'And the person?', 140, 175);
    const w = 9.9 * ease(prog(t, 24.7, 27.0));
    const b = prog(t, 24.6, 25.0);
    head(`${w.toFixed(1)} s`, 140, 220, { size: 150, a: b });
    text('waiting, for 60 ms of work', 146, 285, { size: 36, color: '#8fc2ff', a: b });
    text('typical page without the gate, in a simulated crowd', 146, 1010, { size: 24, color: COL.soft, a: prog(t, 25.6, 26) });
  };
}
/* shot F: colour drains, then sort by cost */
const COLS = { repo: 0, person: 0, commit: 1, blame: 2, archive: 3 };
const RX = [-9.2, -6.5, -3.1, 3.1];
const chart = new Map();
[['repo', 'person'], ['commit'], ['blame'], ['archive']].forEach((kinds, c) => {
  const c0 = drops.filter(d => kinds.includes(d.kind)).sort((p, q) => Math.abs(p.x - ME.x) - Math.abs(q.x - ME.x)).slice(0, 6);
  for (let n = 0; n < 6; n++) chart.set(c0[n] || { kind: kinds[0], x: ME.x - 9 + n * 3, l: n % 2, extra: true }, [c, n]);
});
function shotF(t) {
  gate.visible = false; server.visible = false;
  const drain = ease(prog(t, 28.25, 29.5));
  const sort = prog(t, 31.0, 33.4);
  lanes.visible = sort < .5;
  const px = ME.x;
  for (const d of drops) if (!chart.has(d) && sort < .3) block(d.kind, d.x, .47 - ease(sort / .3) * 1.2, LZ[d.l], { drain });
  for (const [d, [c, n]] of chart) {
    if (d.extra && sort <= 0) continue;
    const q = ease(clamp(sort * 1.6 - (c * .1 + n * .05)));
    block(d.kind, lerp(d.x, px - 1 + RX[c], q), .47 + Math.sin(q * Math.PI) * 3.5, lerp(LZ[d.l], -3.6 + n * 1.4, q), { drain, noclip: true });
  }
  const k = ease(prog(t, 30.6, 33.2));
  const a0 = [px - 3.9, 4.6, 8.4], b0 = [px + .1 - 1.6 * prog(t, 28, 30.6), 6.5 + 2 * prog(t, 28, 30.6), 12];
  const before = mix([px - 3.9, 4.6, 8.4], [px - 5.5, 7, 12], ease(prog(t, 28.0, 30.8)));
  cam(mix(before, [px - 1.2, 27, 11], k), mix([px + 1.2, .4, .6], [px - 1.2, 0, .4], k), 34);
  scene.fog.near = 45; scene.fog.far = 120;
  return () => {
    scrim('top', .85);
    rise(t, 28.3, 31.1, 'Who is who?', 140, 175);
    rise(t, 29.7, 31.1, 'You can’t tell.', 140, 270, { color: COL.soft });
    rise(t, 31.3, S.g, 'But cost can’t be faked.', 140, 165);
    ['60 ms', '350 ms', '500 ms', '1.5 s'].forEach((s, c) => {
      const len = KIND[['repo', 'commit', 'blame', 'archive'][c]].l;
      const [x, y] = proj(px - 1 + RX[c], .5, 5.2);
      text(s, x, y + 14, { size: 40, font: 'JB', align: 'center', a: prog(t, 33.0 + c * .15, 33.4 + c * .15) });
    });
  };
}
[0, 1, 2, 3].forEach(c => ev(33.0 + c * .15, 'tick', c));
ev(28.25, 'drain'); ev(31.05, 'sort');
/* shot G: the gate lands */
ev(35.62, 'impact');
function shotG(t) {
  server.visible = true;
  const u = t - 35.3;
  const fall = prog(t, 35.3, 35.62);
  gate.position.y = (1 - fall * fall) * 11;
  const after = t - 35.62;
  if (after > 0) { ring.visible = true; const r = 1 + after * 16; ring.scale.set(r, r, r); ring.position.set(GX, .1, 0); ring.material.opacity = Math.max(0, .9 - after * .8); }
  const shake = after > 0 ? Math.exp(-after * 7) * .22 : 0;
  const k = ease(prog(t, S.g, S.h));
  cam([lerp(-21, -19.2, k), 3.6 + Math.sin(after * 60) * shake, 0.001 + Math.sin(after * 47) * shake], [GX, 1.55, 0], 34);
  return () => {
    scrim('bottom', .9);
    const a = prog(t, 36.0, 36.5);
    head('Wicketgate', W / 2, 930, { size: 150, align: 'center', a, ls: -4 });
    text('a reverse proxy that goes by what a page costs', W / 2, 1000, { size: 34, align: 'center', color: COL.soft, a: prog(t, 36.7, 37.2) });
  };
}
/* shot H: it learns */
const learn = [
  { kind: 'commit', raw: '/ada/kernel/commit/9f3c1ab…', shape: '/*/*/commit/#', cost: '350 ms' },
  { kind: 'blame', raw: '/grace/atlas/blame/77ab0e…/src/main.rs', shape: '/*/*/blame/#/…', cost: '500 ms' },
  { kind: 'repo', raw: '/linus/orbit', shape: '/*/*', cost: '60 ms' },
  { kind: 'archive', raw: '/dennis/notes/archive/41d8c2….tar.gz', shape: '/*/*/archive/#', cost: '1.5 s' }];
const passT = [38.55, 39.75, 40.95, 42.05];
passT.forEach((at, i) => ev(at, 'scan', i));
function shotH(t) {
  learn.forEach((s, i) => {
    const len = KIND[s.kind].l, x = GX + (t - passT[i]) * 6.2;
    if (x > -30 && x < 8) block(s.kind, x, null, LZ[i % 2]);
  });
  const flash = Math.max(...passT.map(p => Math.exp(-Math.pow((t - p) * 6, 2))));
  scan.visible = true; scan.material.opacity = .05 + .4 * flash;
  const k = ease(prog(t, S.h, S.i));
  cam(mix([-13.6, 5.6, 12.6], [-11.8, 6.4, 14], k), mix([-5, 2.3, 3.1], [-4.4, 2.4, 3], k), 36);
  return () => {
    scrim('top', .85);
    rise(t, 38.25, S.i, 'It learns what each page costs.', 110, 150, { size: 72 });
    g.save(); g.globalAlpha = prog(t, 38.4, 38.8); g.fillStyle = 'rgba(12,14,19,.92)'; g.strokeStyle = '#2b303b'; g.lineWidth = 2; g.beginPath(); g.roundRect(1070, 230, 790, 640, 24); g.fill(); g.stroke(); g.restore();
    text('KIND OF PAGE', 1120, 295, { size: 22, weight: 600, ls: 4, color: COL.soft, a: prog(t, 38.5, 39) });
    text('COSTS', 1810, 295, { size: 22, weight: 600, ls: 4, color: COL.soft, align: 'right', a: prog(t, 38.5, 39) });
    learn.forEach((s, i) => {
      const y = 370 + i * 132, a = prog(t, passT[i] - .5, passT[i] - .2), m = ease(prog(t, passT[i] - .05, passT[i] + .35));
      text(s.raw, 1120, y, { size: 24, font: 'JB', color: COL.soft, a, shadow: false });
      text(s.shape, 1120 - (1 - m) * 30, y + 52, { size: 38, font: 'JB', a: m, shadow: false });
      text(s.cost, 1810, y + 52, { size: 38, font: 'JB', align: 'right', a: m, shadow: false, color: s.kind === 'repo' ? '#8fc2ff' : '#ffb084' });
    });
  };
}
/* shot I: heavy pages take turns */
const plan = [];
{
  const r = rnd(23); let at = S.i - 2.6, i = 0;
  const cyc = ['commit', 'person', 'archive', 'person', 'blame', 'repo', 'commit', 'person', 'commit', 'repo'];
  while (at < S.j) {
    const kind = cyc[i % cyc.length], heavyOne = KIND[kind].c > .1;
    const held = heavyOne && (i % 10 !== 6);
    plan.push({ kind, at, l: (i + (r() < .3 ? 1 : 0)) % 2, held, back: kind === 'person' });
    at += heavyOne ? .42 : .34; i++;
  }
}
const yard = []; { let row = 0, x = 0; for (const p of plan) if (p.held) { const len = KIND[p.kind].l; if (x + len > 17) { row++; x = 0; } p.slot = [GX - 2.6 - x - len / 2, 3.7 + row * 1.35]; x += len + .25; if (p.at + 1.0 > S.i) ev(p.at + .55, 'hold', len); } else if (p.at + 1 > S.i && p.at < S.j - 1.2) ev(p.at + 1.55, 'pass', KIND[p.kind].l); }
function shotI(t) {
  /* light pages never stop */
  for (let n = 0; n < 60; n++) {
    const x = -34 + 11 * (t - (S.i - 3) - n * .36);
    if (x > -34 && x < 1) block(n % 3 ? 'repo' : 'person', x, null, LZ[(n >> 1) % 2], { glow: .22 });
  }
  for (const p of plan) {
    const u = t - p.at; if (u < 0) continue;
    const len = KIND[p.kind].l;
    const startX = -34, holdX = GX - 3.2 - len / 2;
    const speed = p.back ? 22 : 17;
    if (!p.held) { const x = startX + speed * u * .95; if (x < 6) block(p.kind, x, null, LZ[p.l], { glow: p.back ? .5 : undefined }); continue; }
    const tArr = (holdX - startX) / speed;
    if (u < tArr) block(p.kind, startX + speed * u, null, LZ[p.l]);
    else {
      const q = ease(prog(u, tArr, tArr + .8)), [sx, sz] = p.slot;
      if (sz < 12) block(p.kind, lerp(holdX, sx, q), .47 + Math.sin(q * Math.PI) * 2.6, lerp(LZ[p.l], sz, q), { noclip: true });
    }
  }
  const k = ease(prog(t, S.i, S.j));
  cam(mix([-17, 10.5, 13.5], [-13, 11.5, 14.5], k), mix([-8, 0, 1.6], [-7, 0, 1.9], k), 36);
  return () => {
    scrim('top', .85);
    rise(t, 43.0, S.j, 'Short of time?', 110, 150, { size: 72 });
    const [x, y] = proj(GX - 7, 1.4, 4.6); pill('waiting outside', x, y, prog(t, 44.4, 44.9), { center: true });
    const items = [['Expensive pages take turns', 44.4, COL.crawl], ['Returning visitors go first', 46.9, COL.person], ['Cheap pages keep flowing', 49.1, COL.ink]];
    items.forEach(([s, at, c], i) => {
      const a = out3(prog(t, at, at + .4)); if (a <= 0) return;
      const yy = 250 + i * 76; g.save(); g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.roundRect(112, yy - 24, 26, 26, 7); g.fill(); g.restore();
      text(s, 162 + (1 - a) * -20, yy, { size: 42, weight: 600, a });
    });
    const a = prog(t, 45.2, 45.8);
    text('the budget: 2 workers × 70 % = 1.4 s of work, every second', 1810, 1030, { size: 26, font: 'JB', align: 'right', color: COL.soft, a });
  };
}
[44.4, 46.9, 49.1].forEach((t, i) => ev(t, 'tick', i));
/* shot J: the waiting page */
const vids = { dash: document.getElementById('dash'), wait: document.getElementById('wait') };
async function seek(v, t) {
  t = clamp(t, 0, v.duration - .05); if (Math.abs(v.currentTime - t) < .001) return;
  await new Promise(r => { v.onseeked = r; v.currentTime = t; });
}
function frameWin(x, y, w, h, r, draw, a = 1) {
  g.save(); g.globalAlpha = a; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 90; g.shadowOffsetY = 40; g.fillStyle = '#0b0b0b'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.shadowColor = 'transparent';
  g.clip(); draw(); g.restore();
  g.save(); g.globalAlpha = a; g.strokeStyle = '#3a404c'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); g.restore();
}
function shotJ(t) {
  let x = -28; for (let i = 0; i < 26; i++) { const k = ['commit', 'blame', 'commit', 'repo', 'archive'][i % 5], len = KIND[k].l; block(k, x + len / 2 + (t - S.j) * .5, null, LZ[i % 2] + (i % 2 ? 3 : -0)); x += len * .7 + .4; }
  cam([-20 + (t - S.j) * .25, 9, 15], [-8, 0, 0], 36);
  return () => {
    g.fillStyle = 'rgba(8,9,12,.72)'; g.fillRect(0, 0, W, H);
    const i = out3(prog(t, S.j, S.j + .7));
    const y = 100 + (1 - i) * 80, s = 1 + prog(t, S.j, S.k) * .03;
    frameWin(130, y, 940, 881, 26, () => g.drawImage(vids.wait, 0, 0, vids.wait.videoWidth, vids.wait.videoHeight, 130 + 470 * (1 - s), y + 440 * (1 - s), 940 * s, 881 * s), i);
    text('A stranger may', 1170, 270, { size: 72, font: 'IT', weight: 700, ls: -2, a: prog(t, 51.3, 51.8) });
    text('wait a little.', 1170, 355, { size: 72, font: 'IT', weight: 700, ls: -2, a: prog(t, 51.6, 52.1) });
    text('The page opens by itself.', 1174, 425, { size: 34, color: COL.soft, a: prog(t, 53.4, 53.9) });
    ['No CAPTCHA', 'No JavaScript', 'No account'].forEach((s, n) => {
      const at = [55.95, 57.3, 58.85][n]; const a = out3(prog(t, at, at + .35));
      head(s, 1170 - (1 - a) * 30, 580 + n * 100, { size: 68, a, color: '#8fc2ff' });
    });
  };
}
[55.95, 57.3, 58.85].forEach((t, i) => ev(t, 'tick', i + 1));
/* shot K: the real dashboard, then the numbers */
function shotK(t) {
  cam([0, 8, 12], [0, 0, 0]);
  return () => {
    g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
    const i = out3(prog(t, S.k, S.k + .8));
    const z = lerp(.9, .93, prog(t, S.k, 65));
    const big = prog(t, 64.55, 65.1);
    const dw = W * z, dh = H * z, x = (W - dw) / 2, y = (H - dh) / 2 + (1 - i) * 120 + 34;
    frameWin(x, y, dw, dh, 22, () => g.drawImage(vids.dash, x, y, dw, dh), i);
    pill('the real dashboard, running the demo', W / 2, 52, prog(t, 61, 61.4) * (1 - big), { center: true, size: 26 });
    if (big > 0) {
      g.fillStyle = `rgba(8,9,12,${.98 * big})`; g.fillRect(0, 0, W, H);
      text('WICKETGATE DEMO · SIMULATED CROWD · OFF → ON', W / 2, 200, { size: 26, weight: 600, ls: 5, align: 'center', color: COL.soft, a: big });
      const col = (cx, from, to, label, at) => {
        const a = out3(prog(t, at, at + .5)), b = back(prog(t, at + .55, at + 1.05)), c = prog(t, at + .55, at + .75);
        head(from, cx, 390, { size: 110, align: 'center', color: '#6d7079', a });
        text('↓', cx, 500, { size: 70, align: 'center', color: COL.soft, a: c });
        g.save(); g.translate(cx, 690); g.scale(.8 + .2 * b, .8 + .2 * b); head(to, 0, 0, { size: 190, align: 'center', a: c, color: COL.ink, ls: -6 }); g.restore();
        text(label, cx, 790, { size: 36, align: 'center', a, color: '#8fc2ff' });
      };
      col(560, '9.9 s', '0.28 s', 'a typical page', 64.75);
      col(1360, '16', '63', 'pages eight people opened', 66.9);
      text('One 30-second run on one laptop. Over sixteen simulated crowds: under 0.5 s in thirteen, up to 2.5 s in the rest.', W / 2, 960, { size: 26, align: 'center', color: COL.soft, a: prog(t, 67.6, 68.1) });
    }
  };
}
ev(60.4, 'whoosh'); ev(65.3, 'hit', 0); ev(67.45, 'hit', 1);
/* shot L: crawlers get what is left */
function shotL(t) {
  const u = t - S.l;
  const flow = [['repo', 0, -3], ['person', 1, -5], ['person', 0, -9.5], ['repo', 1, -12]];
  flow.forEach(([k, l, x]) => block(k, x + u * 3.4, null, LZ[l], { glow: .3 }));
  let x = GX - 2.6;
  ['blame', 'commit', 'archive', 'commit'].forEach((k, i) => {
    const len = KIND[k].l, sx = x - len / 2, q = i === 0 ? ease(prog(t, 71.0, 72.0)) : i === 1 ? ease(prog(t, 72.4, 73.4)) : 0;
    const l = i % 2;
    block(k, lerp(sx, GX - 1 + Math.max(0, u - (i === 0 ? 2.55 : 3.95)) * 5, q), .47 + Math.sin(q * Math.PI) * 2, lerp(3.7, LZ[l], q), { noclip: true });
    x -= len + .25;
  });
  const k = ease(prog(t, S.l, S.m));
  cam(mix([-17, 8, 13], [-13, 7, 12.5], k), [-5.5, 2.7, 1], 34);
  return () => {
    scrim('top', .85);
    rise(t, 69.6, S.m, 'Crawlers still get in.', 140, 165);
    rise(t, 71.3, S.m, 'With the time that’s left over.', 140, 255, { color: '#ffb084', size: 64 });
  };
}
ev(71.0, 'pass', 2.5); ev(72.4, 'pass', 1.75);
/* shot M: end card */
ev(74.0, 'impact2');
const CMD = 'wicketgate run --to http://127.0.0.1:3000';
function shotM(t) {
  gate.visible = false; lanes.visible = false; server.visible = false;
  endGate.visible = true; grid.visible = false;
  const u = t - S.m;
  const open = ease(prog(t, 74.6, 76.2));
  endGate.getObjectByName('door').rotation.y = -open * 1.9;
  endGate.position.set(0, 0, 0); endGate.rotation.y = lerp(-.5, -.12, out3(prog(t, S.m, 78)));
  cam([0, 1.7, 14 - u * .08], [0, -.15, 0], 34);
  return () => {
    head('Wicketgate', W / 2, 700, { size: 136, align: 'center', ls: -4, a: prog(t, 74.2, 74.7) });
    text('Keeps a small site usable while crawlers hammer it.', W / 2, 765, { size: 36, align: 'center', color: COL.soft, a: prog(t, 75.0, 75.5) });
    const a = prog(t, 76.4, 76.8);
    g.save(); g.globalAlpha = a; g.fillStyle = '#12151c'; g.strokeStyle = '#2f3542'; g.lineWidth = 2; g.beginPath(); g.roundRect(W / 2 - 580, 815, 1160, 86, 18); g.fill(); g.stroke(); g.restore();
    const n = Math.floor(clamp((t - 76.7) / 1.5) * CMD.length);
    g.font = '400 34px JB'; const full = g.measureText('$ ' + CMD).width;
    text('$ ' + CMD.slice(0, n) + (Math.floor(t * 2.5) % 2 || n < CMD.length ? '▍' : ''), W / 2 - full / 2, 870, { size: 34, font: 'JB', a, shadow: false });
    text('starts in observe mode: nothing is held back, you see who would wait', W / 2, 950, { size: 28, align: 'center', color: '#8fc2ff', a: prog(t, 78.5, 79) });
    text('One Rust program  ·  MIT  ·  github.com/Keerthivasan-Venkitajalam/Wicketgate', W / 2, 1025, { size: 27, align: 'center', color: COL.soft, a: prog(t, 79.3, 79.8) });
  };
}

const SHOTS = [[S.a, shotA], [S.b, shotB], [S.c, shotC], [S.d, shotD], [S.e, shotE], [S.f, shotF], [35.3, shotG], [S.h, shotH], [S.i, shotI], [S.j, shotJ], [S.k, shotK], [S.l, shotL], [S.m, shotM]];
const shotAt = t => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++; return i; };
SHOTS.slice(1).forEach(([t]) => ev(t, 'cut'));

function pose(t, i) {
  used = 0; pool.forEach(m => m.visible = false);
  gate.visible = true; gate.position.set(GX, 0, 0); lanes.visible = true; server.visible = true; ring.visible = false; scan.visible = false; endGate.visible = false; grid.visible = true;
  scene.fog.near = 30; scene.fog.far = 80;
  const over = SHOTS[i][1](t);
  const c = camera.position;
  const d = camera.getWorldDirection(new THREE.Vector3()); const hit = d.y < -.02 ? -c.y / d.y : 20;
  const tg = c.clone().addScaledVector(d, Math.min(hit, 60));
  const span = clamp(c.distanceTo(tg) * .9, 9, 45);
  sun.position.set(tg.x - 7, 16, tg.z + 9); sun.target.position.copy(tg);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -span; sc.right = sc.top = span; sc.far = 80; sc.updateProjectionMatrix();
  const glow = .35 + .1 * Math.sin(t * 3);
  slotMats.forEach(m => m.color.setRGB(.1, .35 + glow * .4, .9));
  return over;
}

/* ---------- motion blur, bloom ---------- */
const rtScene = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const rtAcc = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const addMat = new THREE.ShaderMaterial({ uniforms: { t: { value: rtScene.texture }, w: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;uniform float w;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb*w,w);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, transparent: true });
const quad = new FullScreenQuad(addMat);
const composer = new EffectComposer(renderer);
composer.addPass(new TexturePass(rtAcc.texture));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .36, .45, 1.25));
composer.addPass(new OutputPass());

export async function renderAt(t, samples = 4) {
  if (t >= S.j - .1 && t < S.k) await seek(vids.wait, t - S.j);
  if (t >= S.k - .1 && t < S.l) await seek(vids.dash, 50 + (t - S.k));
  const i = shotAt(t);
  const flat = i === 10;
  renderer.setRenderTarget(rtAcc); renderer.setClearColor(0, 0); renderer.clear();
  const n = flat ? 1 : samples;
  for (let s = 0; s < n; s++) {
    pose(Math.max(SHOTS[i][0], t + (s / n - .5) * (.55 / FPS)), i);
    const jx = [0, .25, -.25, .375, -.375, .125][s % 6], jy = [0, -.3, .2, .1, -.1, .35][s % 6];
    camera.setViewOffset(W, H, jx, jy, W, H);
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
    camera.clearViewOffset();
    addMat.uniforms.w.value = 1 / n;
    renderer.setRenderTarget(rtAcc); renderer.autoClear = false; quad.render(renderer); renderer.autoClear = true;
  }
  const over = pose(t, i);
  renderer.setRenderTarget(null); composer.render();
  g.drawImage(renderer.domElement, 0, 0);
  const v = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.15); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  over();
  /* cuts breathe: a short dip at the changes of chapter */
  let dark = 1 - prog(t, -.15, .35);
  for (const c of [S.b, S.d, S.j, S.k, S.l, S.m]) dark = Math.max(dark, t >= c ? .8 * (1 - prog(t, c, c + .22)) : .8 * prog(t, c - .14, c));
  dark = Math.max(dark, prog(t, 82.6, 83.45));
  if (dark > 0) { g.fillStyle = `rgba(5,6,8,${dark})`; g.fillRect(0, 0, W, H); }
}

await Promise.all(['700 80px IT', '400 40px In', '600 40px In', '400 30px JB'].map(f => document.fonts.load(f)));
await Promise.all(Object.values(vids).map(v => v.readyState >= 2 ? 1 : new Promise(r => v.addEventListener('loadeddata', r, { once: true }))));
window.film = { renderAt, events, DURATION };
