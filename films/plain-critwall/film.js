// The film: a crit wall in three.js. window.frame(t) draws one picture, the same every time for the same t.
import * as THREE from '/three/build/three.module.js';

const W = 1920, H = 1080;
const TL = await (await fetch('/film/voice/timeline.json')).json();
const RECTS = await (await fetch('/film/work/rects.json')).json();
const REVIEW = await (await fetch('/film/work/run-club-1.json')).json();
const L = (k) => TL[k][0];
const E = (k) => TL[k][0] + TL[k][1];
export const DUR = TL.end;

/* ---------- small maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, d) => clamp((t - a) / d);
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => k * k * (3 - 2 * k);
const out3 = (k) => 1 - (1 - k) ** 3;
const in3 = (k) => k ** 3;
const back = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
function rng(seed) { let s = seed % 2147483647 || 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

/* ---------- letters and pictures ---------- */
for (const [fam, file, weight] of [['Draft', 'Routed_Gothic_Wide', '400'], ['Text', 'Atkinson_Hyperlegible_Next_Variable', '200 800'], ['Code', 'Atkinson_Hyperlegible_Mono_Variable', '200 800']]) {
  const f = new FontFace(fam, `url(/film/work/${file}.woff2)`, { weight });
  await f.load(); document.fonts.add(f);
}
await document.fonts.load('40px "Segoe Print"');
const img = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
const IMG = {
  before: await img('/film/work/before.png'), fixed: await img('/film/work/fixed.png'), final: await img('/film/work/final.png'),
  phone: await img('/film/work/phone.png'), icon: await img('/site/icon.svg'),
};

const PW_ = 1280, PH_ = 1216;
/* ---------- canvas helpers ---------- */
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rr(x, ctx, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, s, x, y, size, { font = 'Text', weight = 400, color = '#15181a', align = 'left', spacing = 0 } = {}) {
  ctx.font = `${weight} ${size}px "${font}"`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = `${spacing}px`; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.letterSpacing = '0px'; return w;
}
// paper grain, shared
const grainTile = (() => {
  const c = canvas(512, 512), g = c.getContext('2d'), d = g.createImageData(512, 512), r = rng(5);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - 0.5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
})();
function grain(ctx, w, h, a) { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(grainTile, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore(); }

// the page as somebody with deuteranopia has it, worked out once
const BLIND = (() => {
  const c = canvas(PW_ * 2, PH_ * 2), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(IMG.before, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i], gg = a[i + 1], b = a[i + 2];
    a[i] = 0.625 * r + 0.375 * gg; a[i + 1] = 0.7 * r + 0.3 * gg; a[i + 2] = 0.3 * gg + 0.7 * b;
  }
  g.putImageData(d, 0, 0); return c;
})();

/* ---------- three ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0c0e0f');
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 300);
const aniso = renderer.capabilities.getMaxAnisotropy();
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };

const ambient = new THREE.AmbientLight('#dfe6f0', 1.25); scene.add(ambient);
const spot = new THREE.SpotLight('#fff0d8', 2.3, 0, 0.62, 0.95, 0);
spot.position.set(-9, 13, 24); spot.target.position.set(0, -0.5, 0); spot.castShadow = true;
spot.shadow.mapSize.set(2048, 2048); spot.shadow.radius = 7; spot.shadow.bias = -0.0004; spot.shadow.camera.near = 8; spot.shadow.camera.far = 70;
scene.add(spot, spot.target);
const fill = new THREE.DirectionalLight('#cfe0ff', 0.25); fill.position.set(10, -4, 12); scene.add(fill);

// homasote wall
{
  const c = canvas(2048, 2048), g = c.getContext('2d'), r = rng(11);
  g.fillStyle = '#b9bfbc'; g.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 42000; i++) {
    const x = r() * 2048, y = r() * 2048, v = r();
    g.strokeStyle = v < 0.5 ? `rgba(70,76,72,${0.05 + r() * 0.2})` : `rgba(240,242,236,${0.05 + r() * 0.25})`;
    g.lineWidth = 0.6 + r() * 1.6; g.beginPath(); g.moveTo(x, y); const a = r() * 7, l = 2 + r() * 9; g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  // old pin holes
  for (let i = 0; i < 260; i++) { const x = r() * 2048, y = r() * 2048; g.fillStyle = 'rgba(30,32,30,.55)'; g.beginPath(); g.arc(x, y, 1.3 + r() * 1.4, 0, 7); g.fill(); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 72), new THREE.MeshLambertMaterial({ map: t }));
  wall.receiveShadow = true; scene.add(wall);
}

/* ---------- a sheet of paper: a plane with its picture, a little curled ---------- */
function paper(cw, ch, ww, { draw, curl = 0.05, lit = true, transparent = false, shadow = true, seg = 24 } = {}) {
  const c = canvas(cw, ch), g = c.getContext('2d'), t = tex(c);
  const hh = (ww * ch) / cw;
  const geo = new THREE.PlaneGeometry(ww, hh, seg, seg);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (ww / 2), v = p.getY(i) / (hh / 2);
    p.setZ(i, curl * (Math.max(0, -v) ** 3 * (0.5 + 0.5 * u * u) + 0.35 * u ** 4));
  }
  geo.computeVertexNormals();
  const mat = lit ? new THREE.MeshLambertMaterial({ map: t, transparent, side: THREE.DoubleSide })
    : new THREE.MeshBasicMaterial({ map: t, transparent, side: THREE.DoubleSide, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = shadow; mesh.receiveShadow = lit;
  if (shadow && transparent) mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ map: t, alphaTest: 0.5, depthPacking: THREE.RGBADepthPacking });
  const o = { mesh, c, g, w: ww, h: hh, key: null,
    paint(key, fn) { if (o.key === key) return; o.key = key; g.clearRect(0, 0, cw, ch); g.save(); fn(g, cw, ch); g.restore(); t.needsUpdate = true; } };
  if (draw) o.paint('init', draw);
  scene.add(mesh); return o;
}
const show = (o, v) => { o.mesh.visible = v; };

/* pins */
const pinGeo = { head: new THREE.SphereGeometry(0.17, 24, 16), neck: new THREE.CylinderGeometry(0.07, 0.11, 0.2, 16), foot: new THREE.CylinderGeometry(0.15, 0.15, 0.04, 20) };
function pin(color) {
  const g = new THREE.Group(), m = new THREE.MeshPhongMaterial({ color, shininess: 90, specular: '#999999' });
  const head = new THREE.Mesh(pinGeo.head, m); head.position.z = 0.27; head.scale.z = 0.75;
  const neck = new THREE.Mesh(pinGeo.neck, m); neck.rotation.x = Math.PI / 2; neck.position.z = 0.13;
  const foot = new THREE.Mesh(pinGeo.foot, m); foot.rotation.x = Math.PI / 2; foot.position.z = 0.02;
  for (const x of [head, neck, foot]) { x.castShadow = true; g.add(x); }
  scene.add(g); return g;
}
function place(obj, x, y, z, rz = 0, s = 1) { obj.position.set(x, y, z); obj.rotation.set(0, 0, rz); obj.scale.setScalar(s); }

/* ---------- the page ---------- */
const PH = 1216, PW = 1280;
const wx = (px) => (px - PW / 2) / 100, wy = (py) => (PH / 2 - py) / 100;
const M = 26; // white margin, page px
const page = paper((PW + 2 * M) * 2, (PH + 2 * M) * 2, (PW + 2 * M) / 100, { curl: 0.12, seg: 60 });
function paintPage(which, sim = 0, ring = -1, ringOn = 0) {
  page.paint(`${which}|${sim.toFixed(3)}|${ring}|${ringOn.toFixed(2)}`, (g, w, h) => {
    g.fillStyle = '#f7f6f1'; g.fillRect(0, 0, w, h);
    const im = IMG[which];
    g.drawImage(im, 0, 0, im.width, PH * 2, M * 2, M * 2, PW * 2, PH * 2);
    if (sim > 0) { // as a colour blind person (deuteranopia), wiped across
      const sw = Math.round(PW * 2 * sim);
      g.drawImage(BLIND, 0, 0, sw, PH * 2, M * 2, M * 2, sw, PH * 2);
      if (sim < 1) { g.fillStyle = '#f5dc62'; g.fillRect(M * 2 + sw - 4, M * 2, 8, PH * 2); }
    }
    if (ring >= 0) {
      const r = RECTS[which].focus[ring];
      g.strokeStyle = '#ffd166'; g.lineWidth = 8; g.shadowColor = '#ffd166'; g.shadowBlur = 30 * ringOn;
      g.beginPath(); g.roundRect((r.x - 7 + M) * 2, (r.y - 7 + M) * 2, (r.w + 14) * 2, (r.h + 14) * 2, 16); g.stroke();
    }
    grain(g, w, h, 0.05);
  });
}
const pagePins = [pin('#c02414'), pin('#c02414')];

/* ---------- opinions on sticky notes ---------- */
const OPINIONS = [
  ['make it pop!', '#ffe066', -7.6, 3.6, -0.09], ['feels a bit\ndated?', '#ff9fb2', 7.7, 2.7, 0.08], ['LOVE the blue', '#8fd8ff', -8.4, -1.2, 0.07],
  ['logo\nbigger', '#b9f27c', 4.6, 5.0, -0.05], ['more air??', '#ffc078', 8.5, -2.0, -0.11], ['hmm…', '#ffe066', -4.3, -4.6, 0.12],
  ['I’d click it\n(would I?)', '#8fd8ff', 3.2, -3.9, -0.07], ['trust the\nvibe', '#ff9fb2', -3.0, 1.5, 0.1], ['bit much.', '#b9f27c', 1.6, 1.2, -0.13],
];
const notes = OPINIONS.map(([s, col], i) => paper(400, 400, 2.55, { curl: 0.35, draw: (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 400, 400);
  const sh = g.createLinearGradient(0, 0, 0, 400); sh.addColorStop(0, 'rgba(0,0,0,.09)'); sh.addColorStop(0.18, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, 400, 400);
  const lines = s.split('\n');
  lines.forEach((l, k) => text(g, l, 200, 215 + (k - (lines.length - 1) / 2) * 82, l.length > 11 ? 46 : 56, { font: 'Segoe Print', color: '#1d2226', align: 'center' }));
  grain(g, 400, 400, 0.12);
} }));

/* ---------- the four reviewers ---------- */
const REV = [
  { id: 'aesthetic', name: 'Aesthetic', col: '#4db5ff', line: 'f' },
  { id: 'flow', name: 'UX flow', col: '#ffffff', line: 'g' },
  { id: 'accessibility', name: 'Accessibility', col: '#ff5236', line: 'h' },
  { id: 'persona', name: 'Persona', col: '#35e08c', line: 'i' },
];
const svgNS = 'http://www.w3.org/2000/svg';
const lenPath = document.createElementNS(svgNS, 'path');
const pathLen = (d) => { lenPath.setAttribute('d', d); return lenPath.getTotalLength(); };
function ringD(r, seed, pad = 1) {
  const w = rng(seed), j = (by) => (w() - 0.5) * 2 * by;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 + (12 + Math.min(18, r.w * 0.04)) * pad, ry = r.h / 2 + (10 + Math.min(10, r.h * 0.12)) * pad;
  const pts = Array.from({ length: 22 }, (_, i) => { const a = -2.2 + (i / 18) * Math.PI * 2, k = 1 + (i / 18) * 0.05; return [cx + Math.cos(a) * rx * k + j(2), cy + Math.sin(a) * ry * k + j(2)]; });
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) d += `Q${pts[i][0]} ${pts[i][1]} ${(pts[i][0] + pts[i + 1][0]) / 2} ${(pts[i][1] + pts[i + 1][1]) / 2}`;
  return d;
}
const dimD = (x0, x1, y) => `M${x0 - 10} ${y}H${x1 + 10}M${x0} ${y - 18}V${y + 12}M${x1} ${y - 18}V${y + 12}M${x0 - 6} ${y + 6}L${x0 + 6} ${y - 6}M${x1 - 6} ${y + 6}L${x1 + 6} ${y - 6}`;
const vdimD = (y0, y1, x) => `M${x} ${y0 - 8}V${y1 + 8}M${x - 14} ${y0}H${x + 14}M${x - 14} ${y1}H${x + 14}M${x - 6} ${y0 + 6}L${x + 6} ${y0 - 6}M${x - 6} ${y1 + 6}L${x + 6} ${y1 - 6}`;
const boxD = (r, p = 8, rad = 14) => { const x = r.x - p, y = r.y - p, w = r.w + 2 * p, h = r.h + 2 * p, k = Math.min(rad, h / 2, w / 2);
  return `M${x + k} ${y}H${x + w - k}Q${x + w} ${y} ${x + w} ${y + k}V${y + h - k}Q${x + w} ${y + h} ${x + w - k} ${y + h}H${x + k}Q${x} ${y + h} ${x} ${y + h - k}V${y + k}Q${x} ${y} ${x + k} ${y}Z`; };
const F = RECTS.before.focus;
const places = (rule) => REVIEW.findings.filter((f) => f.rule === rule).flatMap((f) => f.places.map((p) => p.rect));
const lead = REVIEW.findings.find((f) => f.rule === 'contrast' && f.places[0].text.startsWith('Six')).places[0].rect;
const MARKS = {
  aesthetic: [
    { d: vdimD(206, 326, 52), label: ['56 px', 60, 190] }, { d: dimD(410, 434, 640), label: ['24 px', 385, 622] },
    { d: dimD(846, 870, 640), label: ['24 px', 828, 622] }, { d: dimD(72, lead.x + lead.w, lead.y + lead.h + 6), label: ['line length', 250, lead.y + lead.h + 34] },
    { d: dimD(F[0].x, F[3].x + F[3].w, 66), label: ['15 px', 1070, 96] }, { d: dimD(F.at(-3).x, F.at(-1).x + F.at(-1).w, 1196), label: ['11 px', F.at(-1).x + 30, 1198] },
    { d: ringD(F[5], 71, 0.6) + ringD(F[4], 72, 0.6), label: ['#e4572e ≠ #e2562c', 350, 462] },
  ],
  flow: [
    { d: `M${F[4].x - 9} ${F[4].y + 8}V${F[4].y - 9}h18M${F[4].x + F[4].w - 9} ${F[4].y - 9}h18v18M${F[4].x + F[4].w + 9} ${F[4].y + F[4].h - 9}v18h-18M${F[4].x + 9} ${F[4].y + F[4].h + 9}h-18v-18`, label: ['main action', 72, 512] },
    { d: `M40 40C60 200 30 330 ${F[4].x - 12} ${F[4].y - 4}m-22 -2L${F[4].x - 12} ${F[4].y - 4}l1 -22` },
    { d: boxD(F[5], 10, 4), label: ['goes nowhere', 345, 512] },
    ...F.slice(6, 9).map((r, i) => ({ d: boxD(r, 8, 4), label: i === 0 ? ['“Read more” ×3', r.x + 120, r.y + 22] : null })),
    { d: boxD(F[9], 9, 4), label: ['no label', F[9].x, F[9].y - 22] },
  ],
  accessibility: [
    ...places('contrast').slice(0, 4).map((r, i) => ({ d: ringD(r, 3 + i, 0.55), label: i === 0 ? ['2.52 : 1', 850, 40] : null })),
    { d: ringD(lead, 9), label: ['2.89 : 1', lead.x + lead.w - 40, lead.y - 14] },
    { d: ringD(places('image-alt')[0], 12), label: ['no alt', 700, 96] },
    { d: ringD(places('table-heads')[0], 15, 0.4), label: ['no <th>', 1080, 815] },
    ...places('heading-skip').map((r) => ({ d: ringD(r, 17), label: ['h1 → h4', 270, r.y - 12] })),
  ],
  persona: [
    { d: F.slice(0, 10).map((r, i) => `${i ? 'L' : 'M'}${r.x + r.w / 2} ${r.y + r.h / 2}`).join('') },
    ...F.slice(0, 10).map((r, i) => ({ d: boxD(r, 7), num: [i + 1, r.x - 7, r.y - 7] })),
  ],
};
for (const k of Object.keys(MARKS)) for (const m of MARKS[k]) m.len = m.d.split(/(?=M)/).map(pathLen);
function drawPath(g, m, p, col, width, dash) {
  const parts = m.d.split(/(?=M)/), total = m.len.reduce((a, b) => a + b, 0);
  let left = total * p;
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < parts.length && left > 0; i++) {
    const path = new Path2D(parts[i]), n = Math.min(left, m.len[i]); left -= n;
    for (const [c, lw] of [['rgba(5,8,12,.75)', width + 5], [col, width]]) {
      g.strokeStyle = c; g.lineWidth = lw;
      if (dash) {
        g.setLineDash(dash);
        if (n < m.len[i]) { g.save(); const clip = []; let acc = 0; for (const s of dash) clip.push(s); void acc;
          // dashed and partly drawn: build the dash list up to n
          const list = []; let at = 0, on = true, k = 0; while (at < n) { const s = Math.min(dash[k % 2], n - at); list.push(s); at += s; on = !on; k++; }
          if (list.length % 2) list.push(1e5); else list.push(0, 1e5); g.setLineDash(list); g.stroke(path); g.restore(); continue; }
      } else g.setLineDash([n, m.len[i] + 10]);
      g.stroke(path);
    }
  }
  g.setLineDash([]);
}
function chip(g, s, x, y, size, bg, fg, font = 'Code') {
  g.font = `600 ${size}px "${font}"`; const w = g.measureText(s).width + size * 0.8;
  g.fillStyle = bg; g.beginPath(); g.roundRect(x, y - size * 0.95, w, size * 1.35, 5); g.fill();
  text(g, s, x + size * 0.4, y + 1, size, { font, weight: 600, color: fg });
}
function drawMarks(g, id, p, labels = true, wide = 1) {
  const list = MARKS[id], col = REV.find((r) => r.id === id).col, n = list.length;
  list.forEach((m, i) => {
    const q = clamp(p * (n * 0.55 + 0.45) - i * 0.55);
    if (q <= 0) return;
    drawPath(g, m, smooth(q), col, (id === 'persona' ? 3.6 : 4) * wide, id === 'persona' ? [12, 9] : null);
    if (labels && m.label && q > 0.6) chip(g, m.label[0], m.label[1], m.label[2], 21 * (1 + (wide - 1) * 0.7), col, '#0c1118');
    if (m.num && q > 0.5) { g.fillStyle = col; g.beginPath(); g.arc(m.num[1], m.num[2], 13, 0, 7); g.fill(); text(g, String(m.num[0]), m.num[1], m.num[2] + 6, 17, { font: 'Code', weight: 700, color: '#06140d', align: 'center' }); }
  });
}
const PAD = 40;
const sheetsR = REV.map(() => paper((PW + 2 * PAD) * 1.6, (PH + 2 * PAD) * 1.6, (PW + 2 * PAD) / 100, { lit: false, transparent: true, shadow: false, curl: 0, seg: 1 }));
function paintSheet(i, p, veil, labels, wide = 1) {
  const r = REV[i];
  sheetsR[i].paint(`${p.toFixed(3)}|${veil.toFixed(2)}|${labels}|${wide.toFixed(2)}`, (g, w, h) => {
    g.scale(1.6, 1.6);
    g.fillStyle = `rgba(225,235,245,${0.07 * veil})`; g.fillRect(0, 0, PW + 2 * PAD, PH + 2 * PAD);
    g.strokeStyle = r.col; g.globalAlpha = 0.75 * veil; g.lineWidth = 3; g.strokeRect(2, 2, PW + 2 * PAD - 4, PH + 2 * PAD - 4); g.globalAlpha = 1;
    g.translate(PAD, PAD);
    drawMarks(g, r.id, p, labels, wide);
  });
}

// yellow tags, one per reviewer
const tags = REV.map((r) => paper(640, 180, 3.1, { curl: 0.1, draw: (g) => {
  g.fillStyle = '#f5dc62'; g.fillRect(0, 0, 640, 180);
  g.strokeStyle = r.id === 'flow' ? '#15181a' : { aesthetic: '#0c62b8', accessibility: '#d62b18', persona: '#0b7440' }[r.id]; g.lineWidth = 9; g.lineCap = 'round';
  if (r.id === 'aesthetic') g.stroke(new Path2D('M30 108H150M45 60V126M135 60V126M35 118L55 98M125 118L145 98'));
  if (r.id === 'flow') g.stroke(new Path2D('M36 45L92 88M62 90H94V60M110 80H145V98M145 122V140H125M105 140H90V122'));
  if (r.id === 'accessibility') { g.beginPath(); g.ellipse(90, 90, 58, 36, -0.08, -2.4, 4.3); g.stroke(); }
  if (r.id === 'persona') { g.setLineDash([17, 14]); g.beginPath(); g.roundRect(34, 55, 116, 70, 24); g.stroke(); g.setLineDash([]); }
  text(g, r.name, 178, 112, r.name.length > 9 ? 61 : 70, { font: 'Draft' });
  grain(g, 640, 180, 0.12);
} }));

/* ---------- persona: tab key, zoom, phone ---------- */
const keycap = paper(500, 300, 3.4, { curl: 0, transparent: true });
function paintKey(down) {
  keycap.paint('k' + down, (g) => {
    g.fillStyle = '#6d7375'; rr(30, g, 70, 440, 200, 34); g.fill();
    const o = down ? 26 : 0;
    g.fillStyle = '#f2f3ee'; rr(30, g, 30 + o, 440, 205, 34); g.fill();
    text(g, 'Tab ⇥', 250, 168 + o, 112, { font: 'Draft', align: 'center' });
  });
}
const zoomCard = paper(1040, 900, 7.4, { curl: 0.05 });
function paintZoom(k) {
  zoomCard.paint('z' + k.toFixed(3), (g, w, h) => {
    g.fillStyle = '#f7f6f1'; g.fillRect(0, 0, w, h);
    // 320 × 256 px of the page, as large as the card: what 400% leaves you
    const sw = 320 * 2, sh = 256 * 2, sx = lerp(140, 260, k), sy = lerp(300, 620, smooth(k));
    g.drawImage(IMG.before, sx, sy, sw, sh, 30, 30, 980, 784);
    text(g, '400% zoom · 320 × 256 px', 520, 872, 44, { font: 'Code', weight: 600, align: 'center' });
    grain(g, w, h, 0.05);
  });
}
const phone = paper(830, 1740, 4.5, { curl: 0, transparent: true });
function paintPhone(tap) {
  phone.paint('p' + tap.toFixed(3), (g) => {
    g.fillStyle = '#0d0f11'; rr(0, g, 0, 830, 1740, 110); g.fill();
    g.strokeStyle = '#5b6164'; g.lineWidth = 6; rr(5, g, 5, 820, 1730, 105); g.stroke();
    g.save(); rr(40, g, 90, 750, 1560, 40); g.clip(); g.drawImage(IMG.phone, 40, 90, 750, 1560); g.restore();
    g.fillStyle = '#0d0f11'; rr(300, g, 30, 230, 42, 21); g.fill();
    // one thumb, from below right
    const tx = lerp(720, 250, smooth(clamp(tap * 1.8))), ty = lerp(1700, 1010, smooth(clamp(tap * 1.8)));
    g.fillStyle = 'rgba(245,220,98,.55)'; g.beginPath(); g.arc(tx, ty, 66, 0, 7); g.fill();
    g.strokeStyle = '#f5dc62'; g.lineWidth = 8; g.beginPath(); g.arc(tx, ty, 66, 0, 7); g.stroke();
    if (tap > 0.55) { g.globalAlpha = 1 - clamp((tap - 0.55) / 0.45); g.beginPath(); g.arc(tx, ty, 66 + (tap - 0.55) * 340, 0, 7); g.stroke(); }
  });
}

/* ---------- the check: two measurements of one thing ---------- */
const card = paper(1160, 960, 8.2, { curl: 0.08 });
const cardPins = [pin('#0c62b8')];
function paintCard(a, b, c, d) {
  card.paint(`${a.toFixed(2)}|${b.toFixed(2)}|${c.toFixed(2)}|${d.toFixed(2)}`, (g, w, h) => {
    g.fillStyle = '#fbfcf9'; g.fillRect(0, 0, w, h);
    text(g, 'Text too close in colour', 60, 110, 68, { font: 'Draft' });
    g.fillStyle = '#15181a'; g.fillRect(60, 138, 1040, 3);
    const row = (p, who, col, what, num, y) => {
      if (p <= 0) return; g.globalAlpha = p; const x = 60 + (1 - out3(p)) * 70;
      g.fillStyle = col; g.fillRect(x, y - 48, 12, 122);
      text(g, who, x + 36, y - 6, 46, { weight: 700, color: col });
      text(g, what, x + 36, y + 56, 37, { color: '#454c4e' });
      text(g, num, 1100, y + 30, 92, { font: 'Code', weight: 700, align: 'right' });
      g.globalAlpha = 1;
    };
    row(a, 'Accessibility', '#c02414', 'computed from the styles', '2.89:1', 225);
    row(b, 'Persona', '#0b7440', 'read the pixels behind the words', '2.89:1', 390);
    if (c > 0) {
      g.globalAlpha = c;
      g.fillStyle = '#111a28'; g.fillRect(60, 500, 560, 150);
      text(g, 'flat water, eight', 340, 592, 56, { font: 'Segoe UI', color: '#54647a', align: 'center' });
      text(g, '#54647a on #111a28', 60, 700, 34, { font: 'Code', color: '#454c4e' });
      text(g, 'limit', 680, 545, 36, { color: '#454c4e' }); text(g, '4.5:1', 1100, 555, 66, { font: 'Code', weight: 700, align: 'right' });
      text(g, 'WCAG 2.2, 1.4.3', 1100, 610, 34, { font: 'Code', align: 'right', color: '#0b4f96' });
      g.fillStyle = '#a9b0ae'; g.fillRect(60, 735, 1040, 2);
      text(g, 'fix', 60, 815, 40, { color: '#454c4e' });
      g.fillStyle = '#768395'; g.fillRect(140, 775, 54, 54);
      text(g, '#768395 gives 4.53:1', 220, 818, 48, { font: 'Code', weight: 600 });
      g.globalAlpha = 1;
    }
    if (d > 0) { // the stamp
      g.save(); g.translate(800, 894); g.rotate(-0.1); const s = lerp(2.3, 1, in3(d)); g.scale(s, s); g.globalAlpha = clamp(d * 1.5) * 0.93;
      g.strokeStyle = '#c02414'; g.lineWidth = 10; g.font = '400 70px "Draft"'; g.letterSpacing = '4px'; const sw = g.measureText('CONFIRMED').width + 60; g.letterSpacing = '0px'; rr(-sw / 2, g, -60, sw, 120, 12); g.stroke();
      text(g, 'CONFIRMED', 0, 26, 70, { font: 'Draft', color: '#c02414', align: 'center', spacing: 4 });
      g.restore();
    }
    grain(g, w, h, 0.07);
  });
}
const slip = paper(1000, 560, 6.6, { curl: 0.1 });
const slipPin = pin('#c02414');
function paintSlip(q, strike) {
  slip.paint(`${q.toFixed(2)}|${strike.toFixed(2)}`, (g, w, h) => {
    g.fillStyle = '#fbfcf9'; g.fillRect(0, 0, w, h);
    text(g, 'a finding', 60, 115, 70, { font: 'Draft' });
    text(g, 'first measurement:   yes', 60, 240, 46, { font: 'Code' });
    g.globalAlpha = q; text(g, 'second measurement:  no', 60, 325, 46, { font: 'Code', weight: 700, color: '#c02414' }); g.globalAlpha = 1;
    if (strike > 0) {
      g.strokeStyle = '#d62b18'; g.lineWidth = 16; g.lineCap = 'round';
      g.beginPath(); g.moveTo(45, 270); g.quadraticCurveTo(400, 190, 45 + 900 * strike, 210 - 40 * strike); g.stroke();
      g.globalAlpha = strike; text(g, 'off the list, and the report says why', 60, 470, 44, { color: '#454c4e' });
    }
    grain(g, w, h, 0.07);
  });
}

/* ---------- the one list ---------- */
const list = paper(1100, 1780, 8.0, { curl: 0.1 });
const listPins = [pin('#15181a'), pin('#15181a')];
const F16 = REVIEW.findings;
const dot = (g, weight, x, y, r) => {
  const col = weight === 'stops' ? '#c02414' : '#15181a';
  g.lineWidth = 3.5; g.strokeStyle = col; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  if (weight === 'stops') g.fill(); else if (weight === 'slows') { g.beginPath(); g.arc(x, y, r, Math.PI / 2, Math.PI * 1.5); g.fill(); }
};
function paintList(n, hi, fixedN, fresh) {
  list.paint(`${n.toFixed(2)}|${hi}|${fixedN.toFixed(2)}|${fresh.toFixed(2)}`, (g, w, h) => {
    g.fillStyle = '#fbfcf9'; g.fillRect(0, 0, w, h);
    text(g, 'Agreed', 60, 112, 68, { font: 'Draft' });
    text(g, '3 stop · 6 slow · 7 worth a look', 1040, 108, 30, { font: 'Code', align: 'right', color: '#454c4e' });
    g.fillStyle = '#15181a'; g.fillRect(60, 140, 980, 4);
    let y = 205;
    F16.forEach((f, i) => {
      const p = clamp(n - i); if (p <= 0) return;
      const open = i === 1 && hi >= 0;
      g.globalAlpha = p;
      const x = (1 - out3(p)) * 60;
      if (open) { g.fillStyle = '#fbefad'; g.fillRect(28, y - 48, 1044, 374); g.fillStyle = '#e8c844'; g.fillRect(28, y - 48, 12, 374); }
      dot(g, f.weight, x + 78, y - 13, 15);
      text(g, String(i + 1), x + 112, y, 36, { font: 'Draft', color: f.weight === 'stops' ? '#c02414' : '#15181a' });
      const tw = text(g, f.title, x + 178, y, 36, { weight: open ? 700 : 500 });
      const done = clamp(fixedN - i);
      if (done > 0) {
        g.strokeStyle = '#0b7440'; g.lineWidth = 7; g.lineCap = 'round';
        g.beginPath(); g.moveTo(170, y - 9); g.lineTo(170 + (tw + 16) * done, y - 14); g.stroke();
        g.beginPath(); g.moveTo(1000, y - 16); g.lineTo(1014, y - 2); g.lineTo(1014 + 30 * done, y - 2 - 34 * done); g.stroke();
      }
      y += 64;
      if (open) {
        [['element', 'div:nth-of-type(2) > div > p'], ['measured', '2.89:1, #54647a on #111a28'], ['limit', '4.5:1  (WCAG 2.2, 1.4.3)'], ['fix', '#768395 gives 4.53:1']].forEach(([k, v], j) => {
          const lit = hi === j;
          if (lit) { g.fillStyle = '#15181a'; g.fillRect(165, y - 42, 880, 62); }
          text(g, k, 185, y, 34, { weight: 700, color: lit ? '#f5dc62' : '#454c4e' });
          text(g, v, 390, y, 33, { font: 'Code', color: lit ? '#fff' : '#15181a' });
          y += 66;
        });
        y += 12;
      }
      g.globalAlpha = 1;
    });
    grain(g, w, h, 0.07);
  });
}

/* ---------- again ---------- */
const score = paper(1160, 760, 8.0, { curl: 0.1 });
const scorePins = [pin('#0b7440')];
function paintScore(fixed, fresh, zero) {
  score.paint(`${fixed.toFixed(2)}|${fresh.toFixed(2)}|${zero.toFixed(2)}`, (g, w, h) => {
    g.fillStyle = '#fbfcf9'; g.fillRect(0, 0, w, h);
    if (zero <= 0) {
      text(g, 'Since the last review', 60, 105, 62, { font: 'Draft' }); g.fillStyle = '#15181a'; g.fillRect(60, 135, 1040, 3);
      text(g, String(Math.round(15 * out3(fixed))), 420, 420, 300, { font: 'Code', weight: 750, color: '#0b7440', align: 'right' });
      text(g, 'fixed', 460, 420, 110, { font: 'Draft', color: '#0b7440' });
      if (fresh > 0) {
        g.save(); g.translate(330, 640); const s = lerp(1.8, 1, out3(fresh)); g.scale(s, s); g.globalAlpha = clamp(fresh * 2);
        text(g, '1', 90, 60, 220, { font: 'Code', weight: 750, color: '#c02414', align: 'right' });
        text(g, 'new', 130, 60, 110, { font: 'Draft', color: '#c02414' }); g.restore();
      }
    } else {
      text(g, 'Third review', 60, 105, 62, { font: 'Draft' }); g.fillStyle = '#15181a'; g.fillRect(60, 135, 1040, 3);
      [['stop someone', 'stops'], ['slow someone down', 'slows'], ['worth a look', 'look']].forEach(([s, k], i) => {
        const p = clamp(zero * 3.2 - i * 0.8); if (p <= 0) return; g.globalAlpha = p; const y = 300 + i * 175;
        dot(g, k, 100, y - 45, 34);
        text(g, '0', 290, y, 170, { font: 'Code', weight: 750, align: 'right', color: '#0b7440' });
        text(g, s, 340, y - 20, 70, { font: 'Draft' }); g.globalAlpha = 1;
      });
    }
    grain(g, w, h, 0.07);
  });
}
const proof = paper(1500, 640, 11.6, { curl: 0.06 });
const proofPins = [pin('#c02414'), pin('#c02414')];
function paintProof(a, b, c) {
  proof.paint(`${a.toFixed(2)}|${b.toFixed(2)}|${c.toFixed(2)}`, (g, w, h) => {
    g.fillStyle = '#fbfcf9'; g.fillRect(0, 0, w, h);
    const f = RECTS.fixed.focus[5];
    const crop = (x, label, p) => {
      if (p <= 0) return; g.globalAlpha = p;
      g.fillStyle = '#111a28'; g.fillRect(x, 135, 640, 320); g.drawImage(IMG.fixed, (f.x - 5) * 2, (f.y - 16) * 2, (f.w + 24) * 2, (f.h + 32) * 2, x, 135, 640, 640 * (f.h + 32) / (f.w + 24));
      text(g, label, x + 320, 95, 52, { font: 'Draft', align: 'center' }); g.globalAlpha = 1;
    };
    crop(70, 'before Tab', a); crop(790, 'after Tab', b);
    if (c > 0) {
      g.globalAlpha = c; text(g, '0 pixels change', 750, 575, 112, { font: 'Code', weight: 750, color: '#c02414', align: 'center' }); g.globalAlpha = 1;
    }
    grain(g, w, h, 0.06);
  });
}

/* ---------- honest card, and the end ---------- */
const nobody = paper(1500, 900, 11, { curl: 0.1 });
const nobodyPins = [pin('#15181a'), pin('#15181a')];
function paintNobody(u) {
  nobody.paint('n' + u.toFixed(3), (g, w, h) => {
    g.fillStyle = '#fbfcf9'; g.fillRect(0, 0, w, h);
    text(g, 'Nobody here could judge', 90, 150, 92, { font: 'Draft' }); g.fillStyle = '#15181a'; g.fillRect(90, 195, 1320, 4);
    text(g, 'Whether it looks good.', 90, 350, 100, { weight: 750 });
    if (u > 0) { g.strokeStyle = '#d62b18'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(92, 385); g.quadraticCurveTo(500, 405, 92 + 1100 * u, 378); g.stroke(); }
    text(g, 'That is taste. This reviewer reports counts and outliers.', 90, 470, 50, { color: '#454c4e' });
    g.globalAlpha = 0.45;
    ['What happens after a click', 'Links to other pages', 'Whether descriptions and labels are true', 'What buttons and menus open'].forEach((s, i) => text(g, s, 90, 610 + i * 72, 46));
    g.globalAlpha = 1; grain(g, w, h, 0.07);
  });
}
const endCard = paper(2000, 1125, 19.2, { curl: 0.08 });
const endPins = [pin('#c02414'), pin('#0c62b8'), pin('#0b7440'), pin('#15181a')];
function paintEnd(a, b, c) {
  endCard.paint(`${a.toFixed(3)}|${b.toFixed(2)}|${c.toFixed(2)}`, (g, w, h) => {
    g.fillStyle = '#fbfcf9'; g.fillRect(0, 0, w, h);
    g.font = '400 260px "Draft"'; const ww = g.measureText('critwall').width, total = 270 + 60 + ww, x0 = 1000 - total / 2;
    g.drawImage(IMG.icon, x0, 135, 270, 270);
    text(g, 'critwall', x0 + 330, 362, 260, { font: 'Draft' });
    const around = { x: x0 - 10, y: 135, w: total + 20, h: 270 };
    if (a > 0) { g.strokeStyle = '#d62b18'; g.lineWidth = 13; g.lineCap = 'round'; const rd = ringD(around, 31, 2.2), p = new Path2D(rd), n = pathLen(rd); g.setLineDash([n * a, n * 2]); g.stroke(p); g.setLineDash([]); }
    text(g, 'Pin up a page.', 1000, 570, 108, { weight: 750, align: 'center' });
    if (b > 0) {
      g.globalAlpha = b; g.fillStyle = '#15181a'; g.font = '600 62px "Code"'; const cw = g.measureText('npx critwall https://your-page').width + 120; rr(1000 - cw / 2, g, 655, cw, 150, 16); g.fill();
      text(g, 'npx critwall https://your-page', 1000, 752, 62, { font: 'Code', weight: 600, color: '#f5dc62', align: 'center' }); g.globalAlpha = 1;
    }
    if (c > 0) {
      g.globalAlpha = c;
      text(g, 'Command line and MCP server  ·  MIT  ·  no key, no account, nothing uploaded', 1000, 920, 48, { align: 'center', color: '#454c4e' });
      text(g, 'Uses the Chrome or Edge you already have  ·  Node.js 20+', 1000, 995, 40, { align: 'center', color: '#454c4e' });
      g.globalAlpha = 1;
    }
    grain(g, w, h, 0.06);
  });
}
const lastNote = paper(400, 400, 3.0, { curl: 0.4, draw: (g) => { g.fillStyle = '#8fd8ff'; g.fillRect(0, 0, 400, 400); text(g, 'love the', 200, 190, 60, { font: 'Segoe Print', align: 'center' }); text(g, 'blue!', 200, 275, 60, { font: 'Segoe Print', align: 'center' }); grain(g, 400, 400, 0.12); } });

/* ---------- the camera ---------- */
// [time, x, y, z, lookX, lookY, lookZ]
const lx = wx(lead.x + lead.w / 2), ly = wy(lead.y + lead.h / 2);
const CAM = [
  [0, -1.5, -0.6, 36, 0, 0, 0], [L('b'), 0, 0, 29, 0, 0, 0], [L('c') - 0.2, 0.4, -0.2, 27, 0, 0, 0], [L('d') - 0.1, 0, 0, 30, 0, 0, 0],
  [L('d') + 1.2, 0, -0.9, 30.5, 0, -0.7, 0], [L('e'), 0, -0.4, 30, 0, -0.3, 0], [L('f') - 0.5, 0, 0.7, 31.5, 0, 0.5, 0],
  [L('f') + 1.0, 8.5, 1.4, 27, -0.5, 0.2, 1.8], [L('h'), 9.5, 0.2, 27, -0.4, 0.1, 2.2], [L('i') + 1.3, 15, -1.0, 28, -0.2, -0.1, 2.6],
  [L('j') - 0.15, 0, 0.6, 27.5, 0, 0.3, 0], [L('u') - 0.2, -0.6, 0.6, 26, 0, 0.3, 0], [L('u') + 0.35, 0, 0, 27, 0, 0, 0], [L('w'), 0, 0, 27.5, 0, 0, 0], [E('w') + 0.2, 0, 0, 28.5, 0, 0, 0],
  [L('k') + 1.0, lx + 1, ly, 15.5, lx + 1, ly, 0], [L('l') + 0.8, 3.4, 0.5, 20, 2.7, 0.5, 0], [L('m') - 0.1, 3.3, 0.5, 19, 2.7, 0.5, 0],
  [L('m') + 1.0, 2.0, 0.2, 22, 1.6, 0.2, 0], [L('n') - 0.4, 2.0, 0.2, 21.5, 1.6, 0.2, 0],
  [L('n') + 0.9, 2.2, 0, 29, 2.2, 0, 0], [L('n') + 3.0, 4.0, 0.4, 26, 4.0, 0.4, 0], [L('n') + 4.0, 5.7, 1.4, 19.5, 5.7, 1.4, 0], [L('o') - 0.3, 5.7, 1.3, 19.0, 5.7, 1.3, 0],
  [L('o') + 0.9, 2.2, 0, 29, 2.2, 0, 0], [L('p') + 0.2, 2.2, 0, 28, 2.2, 0, 0], [L('q') - 0.2, 2.6, 0, 27, 2.6, 0, 0],
  [L('q') + 1.2, -0.4, -0.9, 22.5, -0.4, -0.9, 0], [E('q'), -0.4, -1.0, 21.5, -0.4, -1.0, 0],
  [L('r') + 0.9, 1.4, 0, 28.5, 1.4, 0, 0], [E('r') + 0.3, 1.4, 0, 27.5, 1.4, 0, 0],
  [L('s') + 0.7, 0, 0, 24, 0, 0, 0], [L('t') - 0.3, 0, 0, 22, 0, 0, 0],
  [L('t') + 1.0, 0, 0, 24.5, 0, 0, 0], [DUR, 0, 0, 22.8, 0, 0, 0],
];
function cam(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[i + 1], k = prog(t, a[0], b[0] - a[0]);
  const e = k * k * k * (k * (k * 6 - 15) + 10);
  const v = a.map((x, j) => lerp(x, b[j], e));
  const hx = Math.sin(t * 0.7) * 0.09 + Math.sin(t * 1.9) * 0.025, hy = Math.cos(t * 0.53) * 0.07;
  camera.position.set(v[1] + hx, v[2] + hy, v[3]); camera.lookAt(v[4], v[5], v[6]);
}

/* ---------- one moment ---------- */
function update(t) {
  cam(t);
  // light: the lamp clicks on
  const on = t < 0.25 ? 0 : t < 0.33 ? 0.7 : t < 0.42 ? 0.15 : clamp(0.4 + (t - 0.42) * 2);
  spot.intensity = 2.3 * on; ambient.intensity = lerp(0.12, 1.2, on); fill.intensity = 0.25 * on;

  /* page */
  const pageIn = t < L('s') - 0.1;
  let which = 'before', flip = 0;
  if (t >= L('o') + 0.7) { which = 'fixed'; }
  if (t >= L('r') + 0.55) which = 'final';
  flip = smooth(prog(t, L('o') + 0.25, 0.9));
  // persona: tab, then colour blind
  let ring = -1, ringOn = 0, sim = 0;
  if (t >= L('j') && t < L('u') - 0.05) { ring = Math.min(9, Math.floor((t - L('j')) / 0.16)); ringOn = 1; }
  if (t >= L('w') && t < L('k') + 0.3) sim = prog(t, L('w'), 0.8) * (1 - prog(t, L('k'), 0.3));
  if (which === 'final' && t < L('s')) { ring = 5; ringOn = prog(t, L('r') + 0.7, 0.3); if (t < L('r') + 0.7) ring = -1; }
  paintPage(which, sim, ring, ringOn);

  const drop = out3(prog(t, 0.35, 0.65));
  // where the page hangs: centred, or to the left when something is pinned beside it
  const side = smooth(prog(t, L('n') - 0.1, 0.9)) * (1 - smooth(prog(t, L('s') - 0.5, 0.5)));
  const px = lerp(0, -3.4, side);
  const away = smooth(prog(t, L('s') - 0.45, 0.55));
  show(page, pageIn || away < 1);
  page.mesh.position.set(px - away * 30, lerp(5, 0, drop), lerp(9, 0.06, drop) + Math.sin(Math.PI * flip) * 3.4);
  page.mesh.rotation.set(lerp(-0.5, 0, drop), Math.sin(Math.PI * flip) * (flip < 0.5 ? 0.9 : -0.9), lerp(0.14, -0.006, drop));
  pagePins.forEach((p, i) => {
    const k = prog(t, 1.0 + i * 0.22, 0.16);
    p.visible = k > 0 && flip === 0 ? true : k > 0 && flip === 1;
    place(p, px - away * 30 + (i ? 6.2 : -6.2), 6.02, lerp(4, 0.14, in3(k)));
  });

  /* opinions */
  notes.forEach((n, i) => {
    const [, , x, y, rz] = OPINIONS[i];
    const at = i < 6 ? 1.45 + i * 0.3 : 3.3 + (i - 6) * 0.34;
    const k = prog(t, at, 0.28);
    const fall = Math.max(0, t - (L('b') + 0.85 + ((i * 5) % 9) * 0.07));
    show(n, k > 0 && fall < 2.2);
    n.mesh.position.set(x + fall * ((i % 3) - 1) * 1.3, y - 14 * fall * fall, lerp(8, 0.45 + i * 0.02, out3(k)) + fall * 2);
    n.mesh.rotation.set(fall * (2 + (i % 3)), fall * ((i % 2) - 0.5) * 3, rz + (1 - out3(k)) * 0.6 + fall * (i % 2 ? 2 : -2));
  });

  /* the four tags */
  tags.forEach((o, i) => {
    const at = i === 0 ? L('e') + 0.15 : L('e') + 0.15 + i * 0.27;
    const k = prog(t, at, 0.35);
    const gone = prog(t, L('f') - 0.2 + i * 0.03, 0.4);
    const exploded = t > L('f') - 0.2 && t < L('j') - 0.1;
    if (!exploded) {
      show(o, k > 0 && gone === 0);
      o.mesh.position.set(-5.1 + i * 3.4, lerp(10.5, 7.25, back(k)), 0.5);
      o.mesh.rotation.set(0, 0, [-0.03, 0.025, -0.015, 0.035][i]);
      o.mesh.scale.setScalar(1);
    } else {
      show(o, false);
    }
  });

  /* tracing sheets */
  REV.forEach((r, i) => {
    const sh = sheetsR[i];
    const out = smooth(prog(t, L('f') - 0.3 + i * 0.1, 0.9)), back_ = smooth(prog(t, L('j') - 0.6, 0.6));
    const open = out * (1 - back_);
    let wide = 1; let vis = false, p = 0, veil = 0, labels = true, z = 0.2 + i * 0.02;
    const draw = prog(t, L(r.line) + 0.05, r.id === 'persona' ? 1.3 : 2.2);
    if (t > L('f') - 0.3 && t < L('j') - 0.02) { vis = true; p = draw; veil = open; const down = smooth(prog(t, L(r.line) - 0.15, 0.45)) * (i < 3 ? 1 - smooth(prog(t, L(REV[i + 1].line) - 0.2, 0.45)) : 1);
      // the one being named comes down onto the page, so its marks sit on what they measured
      z = lerp(0.25 + (0.9 + i * 1.3) * open, 0.2 + i * 0.02, down);
      // the one being spoken about is clear, the others stand back
      const next = i < 3 ? L(REV[i + 1].line) : 1e9;
      const all = prog(t, L('i') + 1.35, 0.35);
      sh.mesh.material.opacity = Math.max(all * 0.9, lerp(1, 0.14, prog(t, next - 0.1, 0.35)));
      wide = lerp(1, 1.55, open); labels = t < next - 0.05 && all === 0; }
    else sh.mesh.material.opacity = 1;
    if (r.id === 'accessibility' || r.id === 'persona') {
      // the check: only the two rings on the paragraph
    }
    if (t >= L('n') && t < L('o') + 0.2) { vis = true; p = smooth(prog(t, L('n') + i * 0.12, 1.3)); veil = 0; labels = false; z = 0.22 + i * 0.02; }
    show(sh, vis);
    if (vis) { paintSheet(i, p, veil, labels, wide); sh.mesh.position.set(t >= L('n') ? px : 0, 0, z); }
  });

  /* persona props */
  const kv = t > L('j') - 0.05 && t < L('u') + 0.05;
  show(keycap, kv);
  if (kv) { paintKey(((t - L('j')) / 0.16) % 1 < 0.5 ? 1 : 0); place(keycap.mesh, 8.1, lerp(-9, -3.2, back(prog(t, L('j') - 0.05, 0.35))), 1, -0.05); }
  const zk = prog(t, L('u') - 0.05, 0.35), zg = prog(t, L('v') - 0.15, 0.3);
  show(zoomCard, zk > 0 && zg < 1);
  if (zoomCard.mesh.visible) { paintZoom(prog(t, L('u'), 1.5)); place(zoomCard.mesh, 2.4 + zg * 22, lerp(-1, 0, out3(zk)), lerp(-0.5, 3.5, back(zk)), 0.02); }
  const ph = prog(t, L('v') - 0.1, 0.35), pg = prog(t, L('w') - 0.1, 0.3);
  show(phone, ph > 0 && pg < 1);
  if (phone.mesh.visible) { paintPhone(prog(t, L('v') + 0.2, 1.2)); place(phone.mesh, 4.6, lerp(-14, -0.1, out3(ph)) - pg * 14, 2.5, -0.04); }

  /* the check */
  const checking = t >= L('k') + 0.3 && t < L('n') + 0.3;
  if (checking) {
    const s = sheetsR[2];
    show(s, true); show(sheetsR[3], true);
    const gone = 1 - prog(t, L('m') + 3.9, 0.5);
    for (const [i, start, col, dash] of [[2, L('k') + 0.45, '#ff5236', null], [3, L('l') + 2.0, '#35e08c', [12, 9]]]) {
      const p = smooth(prog(t, start, 0.7)) * (gone > 0 ? 1 : 0);
      sheetsR[i].paint(`chk${p.toFixed(3)}`, (g) => {
        g.scale(1.6, 1.6); g.translate(PAD, PAD);
        const m = { d: dash ? boxD(lead, 9) : ringD(lead, 9, 1.25) }; m.len = [pathLen(m.d)];
        if (p > 0) drawPath(g, m, p, col, 4.5, dash);
      });
      sheetsR[i].mesh.position.set(0, 0, 0.25 + i * 0.02);
    }
    if (t >= L('n')) { sheetsR[2].key = null; sheetsR[3].key = null; paintSheet(2, smooth(prog(t, L('n') + 0.24, 1.3)), 0, false); paintSheet(3, smooth(prog(t, L('n') + 0.36, 1.3)), 0, false); }
  }
  const ck = prog(t, L('l') + 0.1, 0.45), cg = smooth(prog(t, L('m') - 0.15, 0.45));
  show(card, ck > 0 && cg < 1);
  cardPins[0].visible = card.mesh.visible && ck >= 1;
  if (card.mesh.visible) {
    paintCard(prog(t, L('l') + 0.45, 0.35), prog(t, L('l') + 2.3, 0.35), prog(t, L('l') + 3.2, 0.5), prog(t, E('l') - 0.5, 0.22));
    const x = 6.6 + cg * 20;
    place(card.mesh, x, lerp(-12, 0.2, out3(ck)), 0.7, 0.012);
    place(cardPins[0], x, 0.2 + card.h / 2 - 0.25, 0.75);
  }
  const sk = prog(t, L('m'), 0.45), fall = Math.max(0, t - (L('m') + 4.0));
  show(slip, sk > 0 && fall < 1.6); slipPin.visible = slip.mesh.visible && sk >= 1 && fall === 0;
  if (slip.mesh.visible) {
    paintSlip(prog(t, L('m') + 0.9, 0.3), smooth(prog(t, L('m') + 2.2, 0.55)));
    slip.mesh.position.set(6.2 + fall * 1.5, lerp(-12, -0.2, out3(sk)) - 13 * fall * fall, 0.9 + fall * 2);
    slip.mesh.rotation.set(fall * 1.2, 0, -0.02 - fall * 1.4);
    place(slipPin, 6.2, -0.2 + slip.h / 2 - 0.3, 0.95);
  }

  /* the one list */
  const lk = prog(t, L('n') + 0.15, 0.6), lg = smooth(prog(t, L('p') - 0.35, 0.45));
  show(list, lk > 0 && lg < 1);
  listPins.forEach((p) => (p.visible = list.mesh.visible && lk >= 1 && lg === 0));
  if (list.mesh.visible) {
    const s = t - L('n');
    const hi = s < 3.9 ? -1 : s < 4.9 ? 0 : s < 5.8 ? 1 : s < 6.6 ? 2 : s < 8.2 ? 3 : 4;
    paintList(clamp((t - L('n') - 0.4) / 0.11, 0, 16), t >= L('o') ? -1 : hi, t >= L('o') + 1.0 ? (t - L('o') - 1.0) / 0.11 : 0, 0);
    place(list.mesh, lerp(24, 6.4, out3(lk)) + lg * 20, -0.3, 0.55, -0.008);
    listPins.forEach((p, i) => place(p, 6.4 + (i ? 3.6 : -3.6), -0.3 + list.h / 2 - 0.25, 0.62));
  }

  /* fixed, and one new */
  const vk = prog(t, L('p') - 0.2, 0.4), qgo = smooth(prog(t, L('q') - 0.1, 0.6));
  const zk2 = prog(t, L('r') + 0.55, 0.4), vg = smooth(prog(t, L('s') - 0.45, 0.45));
  const scoreOn = (vk > 0 && qgo < 1) || (zk2 > 0 && vg < 1);
  show(score, scoreOn); scorePins[0].visible = scoreOn && (zk2 > 0 ? zk2 >= 1 && vg === 0 : vk >= 1 && qgo === 0);
  if (scoreOn) {
    const third = zk2 > 0;
    paintScore(prog(t, L('p'), 0.8), prog(t, L('p') + 1.75, 0.35), third ? prog(t, L('r') + 0.8, 1.2) + 0.001 : 0);
    const x = 6.4 + (third ? (1 - out3(zk2)) * 18 + vg * 20 : (1 - out3(vk)) * 18 + qgo * 20);
    place(score.mesh, x, 0.3, 0.6, 0.01); place(scorePins[0], 6.4, 0.3 + score.h / 2 - 0.25, 0.66);
  }
  const pk = prog(t, L('q') + 2.5, 0.45), pg2 = smooth(prog(t, L('r') - 0.05, 0.45));
  show(proof, pk > 0 && pg2 < 1); proofPins.forEach((p) => (p.visible = proof.mesh.visible && pk >= 1 && pg2 === 0));
  if (proof.mesh.visible) {
    paintProof(prog(t, L('q') + 3.0, 0.3), prog(t, L('q') + 4.1, 0.3), prog(t, E('q') - 2.0, 0.35));
    const x = 0.6, y = lerp(-13, -3.25, out3(pk)) - pg2 * 12;
    place(proof.mesh, x, y, 1.5, -0.01);
    proofPins.forEach((p, i) => place(p, x + (i ? 5.4 : -5.4), y + proof.h / 2 - 0.25, 1.58));
  }
  // what failed, ringed on the page itself
  if (t > L('q') + 0.4 && t < L('r') + 0.6) {
    const f = RECTS.fixed.focus[5], p = smooth(prog(t, L('q') + 0.5, 0.8)) * (1 - prog(t, L('r') + 0.3, 0.3));
    show(sheetsR[2], true);
    sheetsR[2].paint(`q${p.toFixed(3)}`, (g) => { g.scale(1.6, 1.6); g.translate(PAD, PAD); const m = { d: ringD(f, 44, 1.2) }; m.len = [pathLen(m.d)]; if (p > 0) drawPath(g, m, p, '#ff5236', 6, null); });
    sheetsR[2].mesh.position.set(px, 0, 0.3);
  }

  /* what nobody could judge */
  const nk = prog(t, L('s') - 0.25, 0.55), ng = smooth(prog(t, L('t') - 0.3, 0.4));
  show(nobody, nk > 0 && ng < 1); nobodyPins.forEach((p) => (p.visible = nobody.mesh.visible && nk >= 1 && ng === 0));
  if (nobody.mesh.visible) {
    paintNobody(smooth(prog(t, L('s') + 2.4, 0.7)));
    const y = lerp(14, 0, out3(nk)) - ng * 16;
    place(nobody.mesh, 0, y, 0.7, -0.008);
    nobodyPins.forEach((p, i) => place(p, i ? 5.1 : -5.1, y + nobody.h / 2 - 0.3, 0.77));
  }
  const ln = prog(t, L('s') + 3.4, 0.35);
  show(lastNote, ln > 0 && ng < 1);
  if (lastNote.mesh.visible) { lastNote.mesh.position.set(5.1, -1.4 - ng * 16, lerp(9, 1.2, out3(ln))); lastNote.mesh.rotation.set(0, 0, 0.12); }

  /* the end */
  const ek = prog(t, L('t') - 0.2, 0.55);
  show(endCard, ek > 0); endPins.forEach((p) => (p.visible = ek >= 1));
  if (ek > 0) {
    paintEnd(smooth(prog(t, L('t') + 0.4, 0.7)), prog(t, L('t') + 1.5, 0.4), prog(t, L('t') + 2.5, 0.5));
    place(endCard.mesh, 0, lerp(16, 0, out3(ek)), 0.5, 0);
    endPins.forEach((p, i) => place(p, (i % 2 ? 1 : -1) * 9.2, (i < 2 ? 1 : -1) * 5.05, 0.58));
  }
}

/* ---------- what lies over the picture ---------- */
const out = canvas(W, H), o = out.getContext('2d');
document.body.appendChild(out);
const vignette = (() => { const c = canvas(W, H), g = c.getContext('2d'), v = g.createRadialGradient(W / 2, H * 0.47, H * 0.42, W / 2, H / 2, W * 0.66); v.addColorStop(0, 'rgba(4,6,8,0)'); v.addColorStop(1, 'rgba(4,6,8,.58)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return c; })();
function typed(s, t, at, cps = 30) { return s.slice(0, Math.max(0, Math.floor((t - at) * cps))); }
function terminal(t, cmd, at, until, y = 915) {
  const k = out3(prog(t, at, 0.3)) * (1 - in3(prog(t, until, 0.3)));
  if (k <= 0) return;
  o.save(); o.translate(0, (1 - k) * 220);
  o.font = '600 44px "Code"'; const w = o.measureText('$ ' + cmd).width + 90;
  o.shadowColor = 'rgba(0,0,0,.5)'; o.shadowBlur = 40; o.shadowOffsetY = 14;
  o.fillStyle = '#15181a'; o.beginPath(); o.roundRect((W - w) / 2, y - 62, w, 96, 14); o.fill(); o.shadowColor = 'transparent';
  const x = (W - w) / 2 + 45, s = typed(cmd, t, at + 0.3, 26);
  text(o, '$', x, y + 2, 44, { font: 'Code', weight: 600, color: '#7d8a8c' });
  const tw = text(o, s, x + 52, y + 2, 44, { font: 'Code', weight: 600, color: '#f5dc62' });
  if (Math.floor(t * 2.5) % 2 === 0 || s.length < cmd.length) { o.fillStyle = '#f5dc62'; o.fillRect(x + 56 + tw, y - 36, 20, 46); }
  o.restore();
}
// short words at the foot of the picture, so the film reads with the sound off
function caption(t, s, at, until, x = 70, y = 1010) {
  const a = prog(t, at, 0.25) * (1 - prog(t, until - 0.2, 0.2));
  if (a <= 0) return;
  o.save(); o.globalAlpha = a; o.font = '400 40px "Draft"'; const w = o.measureText(s).width;
  const dx = (1 - out3(prog(t, at, 0.4))) * -40;
  o.fillStyle = '#f5dc62'; o.fillRect(x + dx, y - 48, w + 48, 68);
  text(o, s, x + dx + 24, y, 40, { font: 'Draft' });
  o.restore();
}

window.frame = (t) => {
  update(t);
  renderer.render(scene, camera);
  // the wall goes soft behind the big words
  const soft = prog(t, L('c') - 0.25, 0.25) * (1 - prog(t, L('d') - 0.35, 0.35));
  o.filter = soft > 0 ? `blur(${(soft * 9).toFixed(1)}px) brightness(${(1 - 0.68 * soft).toFixed(2)})` : 'none';
  o.drawImage(renderer.domElement, 0, 0, W, H);
  o.filter = 'none';
  o.drawImage(vignette, 0, 0);

  if (soft > 0) {
    const line = (s, at, y, col) => {
      const k = prog(t, at, 0.22); if (k <= 0) return;
      o.save(); o.translate(W / 2, y); const z = lerp(1.25, 1, out3(k)); o.scale(z, z); o.globalAlpha = k * soft;
      text(o, s, 0, 0, 148, { font: 'Draft', color: col, align: 'center' }); o.restore();
    };
    line('No measurement,', L('c'), 500, '#ffffff');
    line('no remark.', L('c') + 1.25, 700, '#f5dc62');
    const u = smooth(prog(t, L('c') + 1.6, 0.5));
    if (u > 0) { o.globalAlpha = soft; o.strokeStyle = '#ff4a30'; o.lineWidth = 13; o.lineCap = 'round'; o.beginPath(); o.moveTo(590, 752); o.quadraticCurveTo(930, 778, 590 + 750 * u, 742); o.stroke(); o.globalAlpha = 1; }
  }

  REV.forEach((r, i) => {
    const a = L(r.line) - 0.05, b = i < 3 ? L(REV[i + 1].line) - 0.05 : L('j') - 0.45;
    const k = out3(prog(t, a, 0.3)), gone = prog(t, b - 0.12, 0.12);
    if (k <= 0 || gone >= 1) return;
    o.save(); o.translate(70 - (1 - k) * 500, 70); o.globalAlpha = 1 - gone;
    o.shadowColor = 'rgba(0,0,0,.35)'; o.shadowBlur = 30; o.shadowOffsetY = 12;
    o.drawImage(tags[i].c, 0, 0, 576, 162); o.shadowColor = 'transparent';
    text(o, `${i + 1} of 4`, 4, 208, 34, { font: 'Code', weight: 700, color: '#15181a' });
    o.restore();
  });
  terminal(t, 'npx critwall https://example.org', L('d') + 0.2, L('e') + 1.4);
  terminal(t, 'critwall page.html', L('o') - 0.1, L('p') - 0.2, 990);

  caption(t, 'It measures the page in your own browser', L('d') + 2.0, E('d') + 0.2, 70, 130);
  caption(t, 'Type · colour · spacing', L('f') + 0.2, L('g'));
  caption(t, 'The main action · dead links · forms', L('g') + 0.1, L('h'));
  caption(t, 'Contrast · names · structure', L('h') + 0.1, L('i'));
  caption(t, 'Persona goes through the page', L('i') + 0.1, L('j'));
  caption(t, 'real presses of Tab', L('j'), L('u'));
  caption(t, '400% zoom', L('u'), L('v'));
  caption(t, 'one thumb, on a phone', L('v'), L('w'));
  caption(t, 'as a colour blind person', L('w'), L('k'));
  caption(t, 'Then they check each other', L('k'), L('l') + 0.4);
  caption(t, 'Contradicted findings leave the list', L('m') + 2.4, E('m') + 0.3);
  caption(t, 'One list. Who is stopped comes first.', L('n') + 0.4, L('n') + 4.0);
  caption(t, 'It remembers the last review', L('o') + 1.2, L('p') + 0.3, 70, 130);
  caption(t, 'The fix broke something. It noticed.', L('q') + 0.4, L('q') + 3.0, 70, 130);

  // the timer of the first review
  if (t > L('n') + 1.6 && t < L('n') + 4.0) { o.globalAlpha = prog(t, L('n') + 1.6, 0.3) * (1 - prog(t, L('n') + 3.7, 0.3)); o.fillStyle = '#15181a'; o.fillRect(70, 45, 440, 66); text(o, `reviewed in ${(REVIEW.took / 1000).toFixed(1)} s`, 94, 91, 38, { font: 'Code', weight: 600, color: '#f5dc62' }); o.globalAlpha = 1; }

  // grain over everything, a new tile place each picture
  const r = rng(1 + Math.floor(t * 30) * 7919);
  o.save(); o.globalAlpha = 0.022; o.globalCompositeOperation = 'overlay'; o.translate(-Math.floor(r() * 512), -Math.floor(r() * 512));
  o.fillStyle = o.createPattern(grainTile, 'repeat'); o.fillRect(0, 0, W + 512, H + 512); o.restore();
  const fade = Math.max(1 - prog(t, 0, 0.3), prog(t, DUR - 0.8, 0.8));
  if (fade > 0) { o.fillStyle = `rgba(0,0,0,${fade})`; o.fillRect(0, 0, W, H); }
};
window.shot = (t, q = 0.95) => { window.frame(t); return out.toDataURL('image/jpeg', q).slice(23); };
window.DUR = DUR;
window.TL = TL;
window.ready = true;
