// The whole film as a function of time: draw(t). A 3D stage (three.js) under a 2D layer of words.
import * as THREE from 'three';

const W = 1920, H = 1080;
const out = document.getElementById('out');
const g = out.getContext('2d');
const json = (u) => fetch(u).then((r) => r.json());
const [TL, SCRIPT, WORDS, DATA] = await Promise.all([json('timeline.json'), json('script.json'), json('/voice/words-trimmed.json'), json('/assets/data.json')]);
const ENV = await json('/voice/env.json'); // loudness of the voices, 100 values a second
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const [PAGE, ICON, DONE, SCAN, CONTRAST, BATCH] = await Promise.all(['/assets/page.png', '/icon/icon.svg', '/assets/ui-done.png', '/assets/ui-scan.png', '/assets/ui-contrast.png', '/assets/ui-batch.png'].map(img));
await Promise.all(['400 40px Sit', 'italic 400 40px Sit', '700 40px Sit', '400 40px UI', '700 40px UI', '400 40px Mono', '700 40px Mono'].map((f) => document.fonts.load(f)));

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const eio = (t, a, b) => { const x = ramp(t, a, b); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
const back = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const lerp = (a, b, x) => a + (b - a) * x;
const span = (t, a, b, f = 0.35) => Math.min(ease(ramp(t, a, a + f)), 1 - ease(ramp(t, b - f, b)));
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const C = { bg: '#090b13', ink: '#eef0f8', dim: '#8d93a8', accent: '#7b8aff', warm: '#f3eee4', red: '#ff6b6b', green: '#41d392' };
const KIND = { heading: '#8f3fd6', text: '#3d4ff0', table: '#0a8a70', list: '#c27a05', figure: '#d02a78' };
const at = TL.at;
const LINE = Object.fromEntries(SCRIPT.map((s) => [s.id, s]));

function font(px, fam = 'UI', weight = 400, style = '') { g.font = `${style} ${weight} ${px}px ${fam}`; }
function text(s, x, y, { px = 32, fam = 'UI', weight = 400, style = '', color = C.ink, a = 1, align = 'left', track = 0 } = {}) {
  if (a <= 0.003) return 0;
  g.save(); font(px, fam, weight, style); g.fillStyle = color; g.globalAlpha *= a; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.letterSpacing = `${track}px`; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
function wrap(s, max) {
  const out = []; let line = '';
  for (const w of s.split(' ')) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

// ---------- the page, painted every frame onto a texture ----------
const PW = 1224, PH = 1584;
const pc = Object.assign(document.createElement('canvas'), { width: PW, height: PH });
const p = pc.getContext('2d');
const B = DATA.boxes.map((b) => ({ ...b, x: b.x * PW, y: b.y * PH, w: b.w * PW, h: b.h * PH }));
// boxes come in tagged reading order: 0 title, 1 intro, 2 h2, 3-18 cells, 19 h2, 20-23 items, 24 map, 25 h2, 26 help, 27 footer
const DRAWN = [27, 20, 21, 22, 23, 26, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 1, 0, 19, 25, 2];
const center = (i) => [B[i].x - 16, B[i].y + B[i].h / 2];
const wt = (id, word, nth = 0) => at[id] + WORDS[id].filter((w) => w[1] === word)[nth][0];
// untagged reading: [time, position in the drawn order]
const HEARD = [
  [at.u1, 0], [wt('u2', 'Fill'), 1], [wt('u2', 'Keep'), 2], [wt('u2', 'Leave'), 3],
  [at.u3, 4], [wt('u3', 'If'), 5], [wt('u3', 'Street'), 6], [wt('u3', 'Day'), 7], [wt('u3', 'Water'), 8], [wt('u3', 'Back'), 9],
  ...Array.from({ length: 13 }, (_, k) => [at.u3 + TL.cut.u3 + k * 0.062, 10 + k]),
  [at.u4, 23],
];
const heardAt = (t) => { let k = -1; for (let i = 0; i < HEARD.length; i++) if (t >= HEARD[i][0]) k = i; return k; };

function pad(b, m = 8) { return [b.x - m, b.y - m, b.w + 2 * m, b.h + 2 * m]; }
function outline(i, color, a, num, fill = 0.1, grow = 0) {
  if (a <= 0) return;
  const [x, y, w, h] = pad(B[i], 6 + grow);
  p.save(); p.globalAlpha = a; rr(p, x, y, w, h, 7); p.fillStyle = color; p.globalAlpha = a * fill; p.fill();
  p.globalAlpha = a; p.lineWidth = 3; p.strokeStyle = color; p.stroke();
  if (num !== undefined) {
    p.beginPath(); p.arc(x, y, 17, 0, 7); p.fillStyle = color; p.fill();
    p.fillStyle = '#fff'; p.font = '700 19px UI'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(num, x, y + 1);
  }
  p.restore();
}
function trail(points, color, upto, width = 4, a = 1) {
  if (upto <= 0 || points.length < 2) return;
  p.save(); p.globalAlpha = a; p.strokeStyle = color; p.lineWidth = width; p.lineCap = 'round'; p.lineJoin = 'round'; p.shadowColor = color; p.shadowBlur = 14;
  p.beginPath(); p.moveTo(...points[0]);
  for (let i = 1; i < points.length && i - 1 < upto; i++) {
    const f = Math.min(1, upto - (i - 1)), [ax, ay] = points[i - 1], [bx, by] = points[i];
    const bend = (i % 2 ? 1 : -1) * Math.min(60, Math.hypot(bx - ax, by - ay) * 0.14);
    const mx = (ax + bx) / 2 + bend, my = (ay + by) / 2;
    // the curve, cut at f
    const q0x = lerp(ax, mx, f), q0y = lerp(ay, my, f), q1x = lerp(mx, bx, f), q1y = lerp(my, by, f);
    p.quadraticCurveTo(q0x, q0y, lerp(q0x, q1x, f), lerp(q0y, q1y, f));
  }
  p.stroke(); p.restore();
}

function paintPage(t) {
  p.clearRect(0, 0, PW, PH);
  p.drawImage(PAGE, 0, 0, PW, PH);

  // act 1: eyes take it in at once
  if (t > 3.6 && t < 6.6) {
    const hops = [0, 11, 13]; const times = [3.9, 4.25, 4.6];
    trail([[PW * 0.9, 60], ...hops.map(center)], '#1d6f8f', hops.reduce((s, _, i) => s + ease(ramp(t, times[i] - 0.25, times[i])), 0), 5, span(t, 3.6, 6.4));
    hops.forEach((i, k) => outline(i, '#1d6f8f', span(t, times[k], 6.4, 0.18), undefined, 0.12, 8));
  }

  // act 2: only what is being read exists
  const dark = eio(t, 7.9, 9.0) * (1 - eio(t, 27.6, 28.2));
  if (dark > 0) {
    p.save(); p.globalAlpha = dark * 0.905; p.fillStyle = '#10121c'; p.fillRect(0, 0, PW, PH); p.restore();
    p.save(); p.globalAlpha = dark * 0.5; p.strokeStyle = '#4a5070'; p.lineWidth = 3; p.strokeRect(2, 2, PW - 4, PH - 4); p.restore();
    const k = heardAt(t);
    if (k >= 0) {
      for (let j = 0; j <= k; j++) {
        const i = DRAWN[HEARD[j][1]], now = j === k, age = t - HEARD[j][0];
        const [x, y, w, h] = pad(B[i], 7);
        p.save(); p.globalAlpha = dark * (now ? 1 : 0.3); p.drawImage(PAGE, x * PAGE.width / PW, y * PAGE.height / PH, w * PAGE.width / PW, h * PAGE.height / PH, x, y, w, h); p.restore();
        if (now) outline(i, '#ffffff', dark * (1 - 0.3 * ramp(age, 0, 0.4)), undefined, 0, (1 - ease(ramp(age, 0, 0.18))) * 18);
      }
      const pts = HEARD.slice(0, k + 1).map((h) => center(DRAWN[h[1]]));
      const last = ease(ramp(t - HEARD[k][0], 0, 0.14));
      trail(pts, C.red, k - 1 + last, 4, dark * 0.85);
      pts.forEach(([x, y], j) => {
        p.save(); p.globalAlpha = dark; p.fillStyle = C.red; p.beginPath(); p.arc(x, y, j === k ? 19 : 14, 0, 7); p.fill();
        p.fillStyle = '#10121c'; p.font = `700 ${j === k ? 20 : 15}px UI`; p.textAlign = 'center'; p.textBaseline = 'middle';
        p.fillText(HEARD[j][1] + 1, x, y + 1); p.restore();
      });
    }
  }

  // act 4: a beam reads the layout, boxes snap on in reading order
  if (t > 35.8 && t < 47.4) {
    const beam = ramp(t, 36.1, 38.9);
    if (beam > 0 && beam < 1) {
      const y = beam * PH; const gr = p.createLinearGradient(0, y - 220, 0, y);
      gr.addColorStop(0, 'rgba(123,138,255,0)'); gr.addColorStop(1, 'rgba(123,138,255,0.38)');
      p.fillStyle = gr; p.fillRect(0, y - 220, PW, 220); p.fillStyle = '#5566ff'; p.fillRect(0, y - 3, PW, 6);
    }
    const settle = 1 - eio(t, wt('n6', 'And') + 0.3, wt('n6', 'And') + 1.1);
    const focus = [['Headings', 'heading'], ['table', 'table'], ['list', 'list'], ['picture', 'figure']];
    let cur = null; for (const [w, k] of focus) if (t >= wt('n6', w) - 0.15) cur = k;
    if (t >= wt('n6', 'In')) cur = null;
    B.forEach((b, i) => {
      const t0 = TL.boxes.from + i * TL.boxes.step, x = ramp(t, t0, t0 + 0.25);
      if (x <= 0) return;
      const on = !cur || b.kind === cur;
      outline(i, KIND[b.kind], settle * ease(x) * (on ? 1 : 0.18), i < 27 ? i + 1 : 28, cur && on ? 0.26 : 0.09, (1 - back(x)) * 22);
    });
    const o = ramp(t, wt('n6', 'In'), wt('n6', 'And'));
    trail(B.map((_, i) => center(i)), '#3d4ff0', o * 27, 4, settle * 0.8);
  }

  // act 5: the same page, read again
  if (t > 47.4 && t < 58.4) {
    const a = span(t, 47.4, 58.4, 0.4);
    const veil = (rects, k) => { // dim all but these
      p.save(); p.beginPath(); p.rect(0, 0, PW, PH); for (const r of rects) p.roundRect(...r, 8); p.fillStyle = `rgba(9,11,19,${0.5 * k})`; p.fill('evenodd'); p.restore();
    };
    if (t < at.r2) {
      veil([pad(B[0], 14)], a);
      outline(0, KIND.heading, a, 1, 0.12, 8);
    } else if (t < at.r3) {
      const r = [B[3].x - 26, B[3].y - 26, B[6].x + B[6].w - B[3].x + 52, B[18].y + B[18].h - B[3].y + 52];
      veil([r], a);
      for (let i = 3; i <= 18; i++) outline(i, KIND.table, a * ease(ramp(t, at.r2 + (i - 3) * 0.05, at.r2 + 0.25 + (i - 3) * 0.05)), undefined, i < 7 ? 0.28 : 0.06);
    } else {
      // Mill Lane: header cells tie each time to its column and row
      const rowY = B[11].y - 12, rowH = B[11].h + 24;
      veil([[B[3].x - 26, rowY, B[6].x + B[6].w - B[3].x + 52, rowH], pad(B[5], 14), pad(B[6], 14)], a * (1 - ramp(t, 57.6, 58.2)));
      const tie = (head, cell, t0) => {
        const x = ease(ramp(t, t0, t0 + 0.45)); if (x <= 0) return;
        outline(head, KIND.table, a, undefined, 0.28);
        const hx = B[head].x + B[head].w / 2, hy = B[head].y + B[head].h + 8, cy = B[cell].y - 8;
        p.save(); p.globalAlpha = a; p.strokeStyle = '#2fd3ae'; p.lineWidth = 5; p.setLineDash([2, 10]); p.lineCap = 'round';
        p.beginPath(); p.moveTo(hx, hy); p.lineTo(hx, lerp(hy, cy, x)); p.stroke(); p.restore();
        if (x >= 1) outline(cell, KIND.table, a, undefined, 0.3, 6);
      };
      outline(11, KIND.table, a, undefined, 0.3);
      tie(5, 13, wt('r3', 'Water')); tie(6, 14, wt('r3', 'Back'));
    }
  }

  // act 6: the picture needs words
  if (t > 57.9 && t < 66.4) {
    const a = span(t, 58.0, 66.4, 0.4);
    const r = pad(B[24], 10);
    p.save(); p.beginPath(); p.rect(0, 0, PW, PH); p.roundRect(...r, 8); p.fillStyle = `rgba(9,11,19,${0.86 * a})`; p.fill('evenodd'); p.restore();
    outline(24, KIND.figure, a, 25, t > at.r4 ? 0.04 : 0.14, 4 + 3 * Math.sin(t * 5) * (t < at.r4 ? 1 : 0));
  }
}

// ---------- the stage ----------
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.setSize(W, H); gl.setClearColor(0x090b13, 1);
const camera = new THREE.PerspectiveCamera(28, W / H, 0.1, 400);
const scene = new THREE.Scene();
const tex = (source) => { const t = new THREE.CanvasTexture(source); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
const basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, ...o });
const UW = 8.16, UH = 10.56;

function softShadow() {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 640 }), x = c.getContext('2d');
  x.filter = 'blur(28px)'; x.fillStyle = 'rgba(0,0,0,0.75)'; x.fillRect(74, 74, 364, 492); return tex(c);
}
const pageGroup = new THREE.Group(); scene.add(pageGroup);
const inner = new THREE.Group(); pageGroup.add(inner);
const pageTex = tex(pc);
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(UW * 1.4, UH * 1.3), basic(softShadow(), { depthWrite: false }));
shadow.position.set(0.15, -0.3, -0.25); inner.add(shadow);
const sheet = new THREE.Mesh(new THREE.PlaneGeometry(UW, UH), basic(pageTex)); inner.add(sheet);

// tag layers that lift off the sheet
const LIFT = { heading: 2.5, text: 1.5, table: 1.9, list: 1.6, figure: 2.2 };
const slabs = B.map((b) => {
  const [x, y, w, h] = pad(b, 8);
  const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * 1.5), height: Math.ceil(h * 1.5) }), q = c.getContext('2d');
  q.drawImage(PAGE, x * PAGE.width / PW, y * PAGE.height / PH, w * PAGE.width / PW, h * PAGE.height / PH, 0, 0, c.width, c.height);
  q.fillStyle = KIND[b.kind]; q.globalAlpha = 0.11; q.fillRect(0, 0, c.width, c.height); q.globalAlpha = 1; q.strokeStyle = KIND[b.kind]; q.lineWidth = 6; q.strokeRect(3, 3, c.width - 6, c.height - 6);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / PW * UW, h / PH * UH), basic(tex(c), { depthWrite: false }));
  m.position.set(((x + w / 2) / PW - 0.5) * UW, (0.5 - (y + h / 2) / PH) * UH, 0.01);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]), new THREE.LineBasicMaterial({ color: KIND[b.kind], transparent: true }));
  line.position.set(((x) / PW - 0.5) * UW, (0.5 - (y + h) / PH) * UH, 0);
  inner.add(line, m); return { m, line, kind: b.kind };
});

// the page seen: [time, target x, y (0..1 of page), visible height, screen x, screen y, yaw, pitch, roll]
const KEYS = [
  [0.0, 0.5, 0.5, 19, 1320, 640, -0.55, 0.3, 0.06],
  [2.4, 0.5, 0.5, 12.4, 1350, 540, -0.16, 0.06, 0.012],
  [6.0, 0.5, 0.49, 11.7, 1360, 540, -0.07, 0.025, 0],
  [8.7, 0.5, 0.5, 11.9, 1370, 540, 0.0, 0, 0],
  [14.0, 0.45, 0.62, 10.0, 1370, 560, 0.06, 0.02, -0.008],
  [18.0, 0.46, 0.66, 9.3, 1370, 560, -0.05, 0.03, 0.006],
  [21.0, 0.5, 0.42, 9.0, 1370, 540, 0.05, -0.02, -0.006],
  [24.3, 0.5, 0.45, 11.8, 1370, 540, 0, 0, 0],
  [25.4, 0.5, 0.2, 8.4, 1360, 510, -0.04, 0, 0],
  [28.0, 0.5, 0.5, 12.6, 1370, 540, 0, 0, 0],
  [34.6, 0.5, 0.5, 15, 1340, 560, -0.4, 0.12, 0.02],
  [36.4, 0.5, 0.5, 11.9, 1350, 540, -0.05, 0, 0],
  [39.2, 0.5, 0.5, 11.7, 1350, 540, 0.0, 0, 0],
  [41.0, 0.5, 0.5, 14.2, 1330, 560, -0.62, 0.2, 0.035],
  [44.6, 0.5, 0.5, 13.8, 1330, 560, -0.46, 0.26, 0.02],
  [46.9, 0.5, 0.5, 11.7, 1350, 540, 0, 0, 0],
  [47.8, 0.47, 0.19, 7.2, 1420, 500, -0.07, 0.03, 0],
  [50.4, 0.47, 0.2, 7.0, 1420, 500, -0.04, 0.02, 0],
  [51.3, 0.5, 0.4, 7.0, 1430, 520, 0.05, 0.02, 0],
  [57.8, 0.5, 0.41, 6.5, 1430, 530, -0.03, 0.01, 0],
  [59.0, 0.72, 0.6, 5.8, 1420, 520, -0.1, 0.03, 0],
  [66.4, 0.72, 0.6, 5.4, 1420, 520, 0.03, 0.01, 0],
];
function view(t) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1], x = eio(t, a[0], Math.min(b[0], a[0] + (b[0] - a[0])));
  return a.map((v, k) => lerp(v, b[k], x));
}
function aim(vh, sx, sy) {
  camera.position.set(0, 0, vh / 2 / Math.tan(camera.fov * Math.PI / 360)); camera.lookAt(0, 0, 0);
  camera.setViewOffset(W, H, W / 2 - sx, H / 2 - sy, W, H); camera.updateProjectionMatrix();
}
function placePage(t) {
  const [, cx, cy, vh, sx, sy, yaw, pitch, roll] = view(t);
  pageGroup.rotation.set(pitch + 0.006 * Math.sin(t * 0.7), yaw + 0.012 * Math.sin(t * 0.45), roll);
  inner.position.set(-(cx - 0.5) * UW, (cy - 0.5) * UH, 0);
  aim(vh, sx, sy);
  const lift = eio(t, wt('n6', 'Headings') - 0.3, wt('n6', 'Headings') + 1.2) * (1 - eio(t, wt('n6', 'And') - 0.2, wt('n6', 'And') + 0.9));
  sheet.material.color.setRGB(1 - 0.9 * lift, 1 - 0.88 * lift, 1 - 0.82 * lift);
  slabs.forEach((s, i) => {
    const z = lift * LIFT[s.kind] * (0.9 + 0.1 * Math.sin(t * 1.7 + i));
    s.m.visible = s.line.visible = lift > 0.002;
    s.m.position.z = 0.01 + z; s.m.material.opacity = Math.min(1, lift * 4);
    s.line.scale.z = z; s.line.material.opacity = 0.55 * lift;
  });
}

// act 3: a field of documents nobody can hear
const field = new THREE.Scene();
const dimTex = (() => {
  const c = Object.assign(document.createElement('canvas'), { width: 408, height: 528 }), x = c.getContext('2d');
  x.drawImage(PAGE, 0, 0, 408, 528); x.fillStyle = 'rgba(14,17,32,0.62)'; x.fillRect(0, 0, 408, 528); return tex(c);
})();
const flock = Array.from({ length: 260 }, (_, i) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(UW * 0.42, UH * 0.42), basic(dimTex));
  const a = rnd(i) * Math.PI * 2, r = 5.5 + rnd(i + 7) * 24;
  m.position.set(Math.cos(a) * r * 1.5, Math.sin(a) * r * 0.85, 18 - rnd(i + 3) * 150);
  m.rotation.set((rnd(i + 11) - 0.5) * 0.7, (rnd(i + 13) - 0.5) * 1.1, (rnd(i + 17) - 0.5) * 0.3);
  field.add(m); return m;
});
field.fog = new THREE.Fog(0x090b13, 25, 110);

// act 7: what else it does, as cards of the real app
const cards = new THREE.Scene();
function card(source, [sx, sy, sw, sh], width) {
  const c = Object.assign(document.createElement('canvas'), { width: sw, height: sh }), x = c.getContext('2d');
  rr(x, 0, 0, sw, sh, 28); x.clip(); x.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh); x.strokeStyle = '#3a4060'; x.lineWidth = 6; rr(x, 3, 3, sw - 6, sh - 6, 26); x.stroke();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, width * sh / sw), basic(tex(c))); cards.add(m); return m;
}
const CARD_H = 9.6;
const CARDS = [
  { m: card(SCAN, [70, 278, 1420, 1110], CARD_H * 1420 / 1110), t: at.n8 - 0.15 },
  { m: card(CONTRAST, [70, 276, 1310, 720], 15.4), t: wt('n8', 'finds') - 0.35 },
  { m: card(BATCH, [270, 190, 2320, 1060], 20.4), t: wt('n8', 'fixes') - 0.35 },
];

// ---------- the words on top ----------
const SHOW = {
  n1: 'This notice says your water goes off on Tuesday. If you can see it, that takes a second.',
  n2: 'Now hear it, the way a screen reader gets it.',
  n3: 'The headline came twenty-fourth.',
  n5: 'This is ClearTag. It studies the layout, and gives the page its structure.',
  n6: 'Headings. A real table. A list. A picture. In the order you would read them. And nothing you can see has moved.',
  n7: 'The map needs your words. ClearTag asks you for them.',
  n8: 'It reads scanned pages. It finds text too faint to see. It fixes a whole folder at once.',
  n9: 'All on your own computer. Nothing is uploaded. What only a person can judge stays with a person.',
};
const dur = (id) => ENV.dur[id];
// narrator: one sentence at a time, serif italic
function narrate(t) {
  for (const [id, s] of Object.entries(SHOW)) {
    const t0 = at[id], t1 = t0 + dur(id) + 0.25; if (t < t0 - 0.1 || t > t1) continue;
    const parts = s.match(/[^.]+\./g).map((x) => x.trim());
    const total = s.length; let from = 0, pick = 0, a = 0, b = 0;
    parts.forEach((q, i) => { const start = from / total; from += q.length + 1; if (t >= t0 + start * dur(id) - 0.08) { pick = i; a = t0 + start * dur(id); b = t0 + Math.min(1, from / total) * dur(id); } });
    const centered = ['n8', 'n9'].includes(id);
    g.save(); font(46, 'Sit', 400, 'italic');
    const lines = wrap(parts[pick], centered ? 1400 : 690);
    const alpha = Math.min(ease(ramp(t, a - 0.08, a + 0.18)), 1 - ease(ramp(t, t1 - 0.2, t1)));
    const y0 = (id === 'n8' ? 1000 : 985) - (lines.length - 1) * 58;
    if (!centered) { g.fillStyle = C.accent; g.globalAlpha = alpha * 0.9; g.fillRect(96, y0 - 38, 4, (lines.length - 1) * 58 + 50); g.globalAlpha = 1; }
    let n = 0; const count = parts[pick].length, spoken = ramp(t, a, b - 0.15) * count;
    lines.forEach((line, i) => {
      let x = centered ? W / 2 - g.measureText(line).width / 2 : 126;
      for (const word of line.split(' ')) {
        g.globalAlpha = alpha * (n <= spoken ? 1 : 0.32); g.fillStyle = C.warm; g.fillText(word, x, y0 + i * 58);
        x += g.measureText(`${word} `).width; n += word.length + 1;
      }
    });
    g.restore();
  }
}
function wave(t, x, y, w, color, a = 1) {
  g.save(); g.globalAlpha = a; g.fillStyle = color;
  const n = Math.floor(w / 9);
  for (let i = 0; i < n; i++) {
    const v = ENV.reader[Math.round((t - (n - i) * 0.014) * 100)] ?? 0;
    const h = 3 + v * 58;
    g.fillRect(x + i * 9, y - h / 2, 4, h);
  }
  g.restore();
}
function readerHead(t, a, label, color) {
  text('SCREEN READER', 100, 112, { px: 22, weight: 700, color, a, track: 5 });
  text(label, 100, 146, { px: 22, color: C.dim, a });
  wave(t, 100, 205, 700, color, a);
}

const LOG1 = [
  [0, 'Alder Creek Water District · 40 Weir Street · Notice 2027-03'], [1, 'Fill a jug for drinking.'], [2, 'Keep medicine that needs water close by.'], [3, 'Leave your taps closed.'],
  [4, 'Run the cold tap afterwards until it is clear.'], [5, 'If someone in your home depends on water for medical care, call us'], [6, 'Street'], [7, 'Day'], [8, 'Water off'], [9, 'Back on'],
  ...['Juniper Street', 'Tuesday 12', '9:00', '15:00', 'Mill Lane', 'Tuesday 12', '9:00', '15:00', 'Orchard Road', 'Thursday 14', '8:00', '12:00', 'Crews are replacing the main…'].map((s, i) => [10 + i, s]),
  [23, 'Your water will be off'],
];
function heardLog(t) {
  const a = span(t, 8.3, 28.1); if (a <= 0) return;
  readerHead(t, a, 'the PDF as it is: no tags', C.red);
  text('Read in the order the file draws it. Some screen readers guess a better one.', 100, 1040, { px: 21, color: C.dim, a: a * ramp(t, 9.5, 10) });
  const k = heardAt(t); if (k < 0) return;
  const big = eio(t, at.u4 + 0.9, at.u4 + 1.6);
  g.save(); font(29, 'Mono');
  const rows = [];
  for (let j = k; j >= 0 && rows.length < 11; j--) {
    const [pos, s] = LOG1[HEARD[j][1]];
    let shown = s;
    if (j === k && t < 23.8) shown = s.slice(0, Math.ceil(s.length * ramp(t, HEARD[j][0], HEARD[j][0] + Math.min(2.6, s.length * 0.04))));
    wrap(shown, 640).reverse().forEach((line, i, all) => rows.push({ line, num: i === all.length - 1 ? pos + 1 : '', now: j === k }));
  }
  rows.slice(0, 11).forEach((r, i) => {
    const y = 700 - i * 40, fade = a * (1 - i / 14) * (1 - big);
    text(String(r.num), 138, y, { px: 22, fam: 'Mono', color: C.red, a: fade, align: 'right' });
    text(r.line, 162, y, { px: 29, fam: 'Mono', color: r.now ? '#fff' : C.dim, a: fade });
  });
  g.restore();
  const n = String(HEARD[k][1] + 1).padStart(2, '0');
  text('ITEM', 100, 800, { px: 20, weight: 700, color: C.dim, a: a * (1 - ramp(big, 0, 0.3)), track: 4 });
  text(n, 96, 868, { px: 72, fam: 'Mono', weight: 700, a: a * (1 - ramp(big, 0, 0.3)) });
  text('/ 27', 200, 868, { px: 34, fam: 'Mono', color: C.dim, a: a * (1 - ramp(big, 0, 0.3)) });
  if (big > 0) {
    const s = a * ramp(big, 0.3, 1);
    text('The headline was', 100, 420, { px: 44, fam: 'Sit', style: 'italic', color: C.warm, a: s });
    g.save(); g.translate(100, 690); const z = lerp(0.85, 1, back(big)); g.scale(z, z);
    const w = text('24', 0, 0, { px: 300, fam: 'Sit', weight: 700, a: s }); text('th', w + 8, -130, { px: 90, fam: 'Sit', weight: 700, color: C.red, a: s }); g.restore();
    text('thing it read, out of 27', 104, 790, { px: 40, fam: 'Sit', color: C.dim, a: s });
  }
}

function taggedLog(t) {
  const a = span(t, 47.3, 57.9, 0.3); if (a <= 0) return;
  readerHead(t, a, 'the same page, tagged by ClearTag', C.accent);
  const items = [
    { t: at.r1, role: 'Heading level 1', say: 'Your water will be off' },
    { t: at.r2, role: 'Table', say: '4 rows, 4 columns' },
    { t: at.r3, role: 'Row', say: 'Mill Lane' },
    { t: wt('r3', 'Water'), role: 'Header: Water off', say: '9:00' },
    { t: wt('r3', 'Back'), role: 'Header: Back on', say: '15:00' },
  ];
  let y = 340;
  for (const it of items) {
    const x = ease(ramp(t, it.t - 0.05, it.t + 0.3)); if (x <= 0) continue;
    text(it.role, 100 - (1 - x) * 30, y, { px: 27, fam: 'Mono', color: C.accent, a: a * x });
    text(it.say, 100 - (1 - x) * 30, y + 52, { px: 44, weight: 600, a: a * x });
    y += 122;
  }
}

function treePanel(t) {
  const a = span(t, TL.boxes.from - 0.2, 47.1, 0.3); if (a <= 0) return;
  const rows = [[0, 'Document', C.dim, 36.8], [1, 'H1  Your water will be off', KIND.heading, 36.85], [1, 'P', KIND.text, 36.94], [1, 'H2  When your water will be off', KIND.heading, 37.02],
    [1, 'Table', KIND.table, 37.1], [2, 'TR   TH  TH  TH  TH', KIND.table, 37.2], [2, 'TR   TH  TD  TD  TD   × 3', KIND.table, 37.9], [1, 'H2  Before it starts', KIND.heading, 38.45],
    [1, 'L', KIND.list, 38.55], [2, 'LI  × 4', KIND.list, 38.65], [1, 'Figure', KIND.figure, 38.85], [1, 'H2  If you need water', KIND.heading, 38.95], [1, 'P', KIND.text, 39.02]];
  g.save();
  text('THE TAG TREE', 100, 188, { px: 20, weight: 700, color: C.dim, a, track: 5 });
  rows.forEach(([d, s, col, t0], i) => {
    const x = ease(ramp(t, t0, t0 + 0.25)); if (x <= 0) return;
    const y = 238 + i * 45, X = 100 + d * 40;
    g.globalAlpha = a * x; g.fillStyle = col === C.dim ? C.dim : col; rr(g, X, y - 20, 14, 22, 3); g.fill(); g.globalAlpha = 1;
    text(s, X + 30 - (1 - x) * 16, y, { px: 27, fam: 'Mono', a: a * x });
  });
  g.restore();
}

function brandMark(t) {
  const a = span(t, at.n5 + 0.1, 47.1, 0.3); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.drawImage(ICON, 96, 70, 64, 64); g.restore();
  text('ClearTag', 176, 118, { px: 46, weight: 700, a });
}

function chip(x, y, label, color, a) {
  g.save(); font(30, 'UI', 600); const w = g.measureText(label).width + 48;
  g.globalAlpha = a; rr(g, x, y - 38, w, 56, 28); g.fillStyle = color + '2a'; g.fill(); g.strokeStyle = color; g.lineWidth = 2; g.stroke(); g.restore();
  text(label, x + 24, y, { px: 30, weight: 600, a }); return w;
}

function altPanel(t) {
  const a = span(t, 58.2, 66.1, 0.35); if (a <= 0) return;
  text('Figure · alternative text', 100, 200, { px: 30, weight: 700, a });
  g.save(); g.globalAlpha = a; rr(g, 96, 225, 720, 170, 18); g.fillStyle = '#161a29'; g.fill(); g.strokeStyle = C.accent; g.lineWidth = 3; g.stroke(); g.restore();
  const s = 'Map: water off on Juniper Street and Mill Lane.';
  const shown = s.slice(0, Math.round(s.length * ramp(t, 58.8, 60.9)));
  g.save(); font(34, 'UI'); const lines = wrap(shown, 660); g.restore();
  lines.forEach((l, i) => text(l, 126, 290 + i * 48, { px: 34, a }));
  if (t < 61.2 && Math.floor(t * 2.5) % 2 === 0) { g.save(); font(34, 'UI'); const w = g.measureText(lines.at(-1) ?? '').width; g.restore(); g.fillStyle = C.accent; g.globalAlpha = a; g.fillRect(128 + w, 258 + (lines.length - 1) * 48, 3, 40); g.globalAlpha = 1; }
  const r = ease(ramp(t, at.r4, at.r4 + 0.3));
  if (r > 0) {
    text('SCREEN READER', 100, 470, { px: 22, weight: 700, color: C.accent, a: a * r, track: 5 }); wave(t, 340, 462, 470, C.accent, a * r);
    text('Graphic', 100, 525, { px: 27, fam: 'Mono', color: C.accent, a: a * r });
    g.save(); font(38, 'UI', 600); const l2 = wrap('Map: water off on Juniper Street and Mill Lane.', 700); g.restore();
    l2.forEach((l, i) => text(l, 100, 575 + i * 48, { px: 38, weight: 600, a: a * r }));
  }
  // the app's own summary after applying
  const k = ease(ramp(t, 63.6, 64.1));
  if (k > 0) {
    g.save(); g.globalAlpha = a * k; const y = 690 + (1 - k) * 30; rr(g, 96, y, 720, 208, 18); g.clip(); g.drawImage(DONE, 1904, 166, 938, 270, 96, y, 722, 208); g.restore();
  }
}

function stakes(t) {
  const a = span(t, 28.2, 34.7, 0.4); if (a <= 0) return;
  g.save(); g.translate(W / 2, 540); g.scale(1, 0.42); const sc = g.createRadialGradient(0, 0, 200, 0, 0, 1050); sc.addColorStop(0, 'rgba(9,11,19,0.93)'); sc.addColorStop(0.65, 'rgba(9,11,19,0.8)'); sc.addColorStop(1, 'rgba(9,11,19,0)'); g.globalAlpha = a; g.fillStyle = sc; g.fillRect(-1100, -1100, 2200, 2200); g.restore();
  const s1 = a * (1 - eio(t, wt('n4', 'And') - 0.3, wt('n4', 'And') + 0.1));
  text('Most PDFs fail.', W / 2, 560, { px: 130, fam: 'Sit', weight: 700, a: s1, align: 'center' });
  const s2 = a * eio(t, wt('n4', 'large') - 0.15, wt('n4', 'large') + 0.4);
  text('ADA Title II · web documents must meet WCAG 2.1 AA', W / 2, 340, { px: 34, color: C.dim, a: s2, align: 'center' });
  g.save(); g.translate(W / 2, 590); const z = 0.94 + 0.06 * eio(t, 30, 34.6); g.scale(z, z);
  text('April 26, 2027', 0, 0, { px: 210, fam: 'Sit', weight: 700, a: s2, align: 'center' }); g.restore();
  text('US state and local public bodies serving 50,000 people or more. Smaller ones a year later.', W / 2, 690, { px: 34, color: C.warm, a: s2, align: 'center' });
  text('The European Accessibility Act has applied since June 2025.', W / 2, 745, { px: 30, color: C.dim, a: s2 * ease(ramp(t, 32.4, 32.9)), align: 'center' });
}

function featureLabels(t) {
  const a = span(t, 66.1, 72.4, 0.25); if (a <= 0) return;
  const L = [['Reads scans', '147 words read, one page turned upright', KIND.text], ['Measures contrast', 'faint text outlined on the page', '#e8590c'], ['Fixes a folder', '7 files: 43 → 7 failed checks', C.green]];
  CARDS.forEach((c, i) => {
    const gone = i < 2 ? ramp(t, CARDS[i + 1].t, CARDS[i + 1].t + 0.25) : 0;
    const x = a * ease(ramp(t, c.t + 0.3, c.t + 0.65)) * (1 - gone);
    text(L[i][0], W / 2, 130, { px: 72, fam: 'Sit', weight: 700, a: x, align: 'center' });
    g.save(); g.globalAlpha = x; g.fillStyle = L[i][2]; g.fillRect(W / 2 - 50, 156, 100, 5); g.restore();
    text(L[i][1], W / 2, 900, { px: 36, color: C.warm, a: x, align: 'center' });
  });
  text('results on the project’s own test files', W / 2, 1052, { px: 22, color: C.dim, a: a * ease(ramp(t, 69, 70)), align: 'center' });
}

function privacy(t) {
  const a = span(t, 72.45, 78.8, 0.35); if (a <= 0) return;
  // left: the computer, with the file inside it
  const k = eio(t, 72.45, 73.4), cx = 560, cy = 470;
  g.save(); g.globalAlpha = a; g.strokeStyle = C.accent; g.lineWidth = 5; g.lineJoin = 'round';
  g.setLineDash([2400 * k, 2400]); rr(g, cx - 300, cy - 230, 600, 390, 26); g.stroke(); g.beginPath(); g.moveTo(cx - 380, cy + 196); g.lineTo(cx + 380, cy + 196); g.stroke(); g.setLineDash([]);
  g.drawImage(PAGE, cx - 116, cy - 190, 232, 300);
  // the file circles inside and never leaves
  for (let i = 0; i < 14; i++) {
    const q = t * 0.9 + i * 0.449; const x = cx + Math.cos(q) * 215, y = cy - 35 + Math.sin(q) * 165;
    g.globalAlpha = a * k * (0.25 + 0.6 * (i / 14)); g.fillStyle = C.accent; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
  }
  g.restore();
  const n = ease(ramp(t, wt('n9', 'Nothing'), wt('n9', 'Nothing') + 0.4));
  text('0 uploads', cx, 780, { px: 76, fam: 'Sit', weight: 700, a: a * n, align: 'center' });
  text('no server, no account', cx, 830, { px: 28, color: C.dim, a: a * n, align: 'center' });
  // right: what stays with a person
  const h = ease(ramp(t, wt('n9', 'What') - 0.2, wt('n9', 'What') + 0.2));
  text('NEEDS A PERSON', 1140, 290, { px: 24, weight: 700, color: C.accent, a: a * h, track: 5 });
  ['Reading order makes sense', 'Alt text is accurate', 'Color is not the only signal', 'Headers and footers are artifacts', 'Link text says where it goes'].forEach((s, i) => {
    const x = a * ease(ramp(t, wt('n9', 'What') + i * 0.22, wt('n9', 'What') + 0.3 + i * 0.22)), y = 370 + i * 82;
    g.save(); g.globalAlpha = x; g.strokeStyle = C.accent; g.lineWidth = 3; g.beginPath(); g.arc(1158, y - 12, 15, 0, 7); g.stroke(); g.restore();
    text(s, 1200 + (1 - x) * 20, y, { px: 38, a: x });
  });
  text('never counted as passed', 1140, 810, { px: 30, fam: 'Sit', style: 'italic', color: C.warm, a: a * ease(ramp(t, 76.8, 77.3)) });
}

function endCard(t) {
  const a = eio(t, 78.7, 79.4); if (a <= 0) return;
  const cx = W / 2;
  const boxed = (x, y, w, h, tag, t0, col) => {
    const k = ramp(t, t0, t0 + 0.35); if (k <= 0) return;
    const m = (1 - back(k)) * 24;
    g.save(); g.globalAlpha = ease(k) * a; g.strokeStyle = col; g.lineWidth = 3; rr(g, x - m, y - m, w + 2 * m, h + 2 * m, 10); g.stroke(); g.fillStyle = col + '1c'; g.fill();
    font(22, 'Mono', 700); const tw = g.measureText(tag).width + 22; g.fillStyle = col; rr(g, x - m - 2, y - m - 34, tw, 34, 6); g.fill(); g.fillStyle = '#fff'; g.fillText(tag, x - m + 9, y - m - 10); g.restore();
  };
  g.save(); g.globalAlpha = a; const bob = back(ramp(t, 78.9, 79.6)); g.translate(cx, 208); g.scale(bob, bob); g.drawImage(ICON, -82, -82, 164, 164); g.restore();
  text('ClearTag', cx, 470, { px: 170, fam: 'UI', weight: 700, a, align: 'center', track: -3 });
  boxed(cx - 400, 320, 800, 192, 'H1', at.r5, '#a55cf0');
  text('Check, tag and fix PDF accessibility on your own computer.', cx, 615, { px: 46, fam: 'Sit', color: C.warm, a: a * ease(ramp(t, 79.4, 80)), align: 'center' });
  boxed(cx - 650, 562, 1300, 76, 'P', wt('r5', 'Free') - 0.6, '#6b7bff');
  text('Free and open source  ·  Chrome, Edge, Firefox, or just the website', cx, 728, { px: 32, color: C.dim, a: a * ease(ramp(t, wt('r5', 'Free') - 0.2, wt('r5', 'Free') + 0.4)), align: 'center' });
  const u = a * ease(ramp(t, wt('r5', 'in') - 0.2, wt('r5', 'in') + 0.3));
  text('keerthivasan-venkitajalam.github.io/cleartag', cx, 850, { px: 40, fam: 'Mono', a: u, align: 'center' });
  boxed(cx - 560, 800, 1120, 76, 'Link', wt('r5', 'in'), '#2fbf95');
  wave(t, cx - 225, 975, 450, C.accent, span(t, at.r5, at.r5 + dur('r5') + 0.3, 0.2));
}

const vignette = (() => { const v = g.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); return v; })();
const glow = (x, y, r, color, a) => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, color); v.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.fillStyle = v; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };

window.draw = (t) => {
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  let fade = 1;
  if (t < 28.0 || (t >= 34.6 && t < 66.2)) {
    paintPage(t); pageTex.needsUpdate = true; placePage(t); gl.render(scene, camera);
    fade = Math.min(t < 28 ? 1 - ease(ramp(t, 27.5, 28)) : 1, t >= 34.6 && t < 66.2 ? Math.min(ease(ramp(t, 34.6, 35.3)), 1 - ease(ramp(t, 65.8, 66.2))) : 1, ease(ramp(t, 0.25, 1.4)));
  } else if (t < 34.6) {
    aim(20, W / 2, H / 2);
    const z = (t - 28) * 9 + eio(t, 33.6, 34.8) * 70;
    flock.forEach((m, i) => { m.position.z = 18 - ((((rnd(i + 3) * 150 - z) % 150) + 150) % 150); });
    gl.render(field, camera);
    fade = Math.min(ease(ramp(t, 28, 28.9)), 1 - ease(ramp(t, 34.1, 34.6))) * 0.85;
  } else if (t < 72.5) {
    aim(17.5, W / 2, H / 2 - 12);
    CARDS.forEach((c, i) => {
      const k = eio(t, c.t, c.t + 0.7);
      // each card holds the middle, then steps back to the left when the next one comes
      let back1 = 0, back2 = 0;
      if (i < 2) back1 = eio(t, CARDS[i + 1].t, CARDS[i + 1].t + 0.7);
      if (i < 1) back2 = eio(t, CARDS[i + 2].t, CARDS[i + 2].t + 0.7);
      c.m.position.set(lerp(14, 0, k) - 13.5 * back1 - 5 * back2, -0.35 + 0.07 * Math.sin(t * 1.3 + i * 2), -7 * back1 - 5 * back2);
      c.m.rotation.set(0, -(1 - k) * 0.6 + 0.45 * back1 + 0.1 * back2 + 0.02 * Math.sin(t + i), 0);
      c.m.material.opacity = ease(ramp(t, c.t, c.t + 0.35)); c.m.material.color.setScalar(1 - 0.6 * back1);
    });
    gl.render(cards, camera);
    fade = 1 - ease(ramp(t, 72.0, 72.5));
  } else { gl.setRenderTarget(null); gl.clear(); fade = 0; }
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  g.globalAlpha = clamp(fade); g.drawImage(gl.domElement, 0, 0); g.globalAlpha = 1;

  const mood = t > 8 && t < 28 ? '#5a1d2a' : '#2a3590';
  glow(t > 28 && t < 34.6 ? W / 2 : 160, t > 72 ? 200 : 120, 900, mood, 0.32);
  // left column scrim, so words stay clear of the page
  if ((t < 28 || (t > 34.6 && t < 66.2))) {
    const s = g.createLinearGradient(0, 0, 940, 0); s.addColorStop(0, 'rgba(9,11,19,0.97)'); s.addColorStop(0.82, 'rgba(9,11,19,0.9)'); s.addColorStop(1, 'rgba(9,11,19,0)');
    g.fillStyle = s; g.fillRect(0, 0, 940, H);
  }
  g.fillStyle = vignette; g.fillRect(0, 0, W, H);

  // act 1 words
  const a1 = span(t, 1.2, 8.3, 0.5);
  text('ALDER CREEK WATER DISTRICT', 100, 300, { px: 22, weight: 700, color: C.dim, a: a1, track: 5 });
  text('A notice on', 100, 410, { px: 100, fam: 'Sit', weight: 700, a: a1 * ease(ramp(t, 1.4, 2.0)) });
  text('the door.', 100, 515, { px: 100, fam: 'Sit', weight: 700, a: a1 * ease(ramp(t, 1.8, 2.4)) });
  text('Alder Creek is an invented town.', 1860, 1055, { px: 18, color: C.dim, a: a1 * 0.8, align: 'right' });
  const e = a1 * ease(ramp(t, 4.6, 5.0));
  if (e > 0) chip(100, 630, 'By eye: about a second', '#3aa0c8', e);

  heardLog(t); stakes(t); brandMark(t); treePanel(t); taggedLog(t); altPanel(t); featureLabels(t); privacy(t); endCard(t);
  narrate(t);

  // start and end in black
  const black = Math.max(1 - ramp(t, 0, 0.35), ramp(t, TL.end - 0.9, TL.end - 0.1));
  if (black > 0) { g.globalAlpha = black; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  // a drop of water: the opening and the last image
  for (const [t0, x, y] of [[0.15, 1350, 540], [86.0, 960, 208]]) {
    const q = t - t0; if (q < 0 || q > 1.8) continue;
    for (let i = 0; i < 3; i++) {
      const k = clamp((q - i * 0.22) / 1.3); if (k <= 0 || k >= 1) continue;
      g.save(); g.globalAlpha = (1 - k) * 0.7; g.strokeStyle = '#8fd0ee'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 30 + k * 520, (30 + k * 520) * 0.34, 0, 0, 7); g.stroke(); g.restore();
    }
  }
};
window.ready = true;
