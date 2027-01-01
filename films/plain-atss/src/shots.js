// Timeline. Each shot: f(u, api, t) -> scene state; u is seconds into the shot.
// World: x along the table, y up, z = -(table y).
export const DURATION = 85;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const ease = k => { k = cl(k); return k * k * (3 - 2 * k); };
const ease5 = k => { k = cl(k); return k * k * k * (k * (k * 6 - 15) + 10); };
const out = k => 1 - Math.pow(1 - cl(k), 3);
const seg = (t, a, b) => cl((t - a) / (b - a));
// smooth path through camera keys [time, value]
const keys = (t, K) => {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)];
  const h = p2[0] - p1[0], s = cl((t - p1[0]) / h), s2 = s * s, s3 = s2 * s;
  return p1[1].map((_, j) => {
    const m1 = (p2[1][j] - p0[1][j]) / (p2[0] - p0[0] || 1) * h, m2 = (p3[1][j] - p1[1][j]) / (p3[0] - p1[0] || 1) * h;
    return (2 * s3 - 3 * s2 + 1) * p1[1][j] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2[1][j] + (s3 - s2) * m2;
  });
};
const T = (x, y, h = 0) => [x, h, -y];  // table coordinates and height
const HIDE = {visible: false};
const HELP = 245.5;

const macro = (a, b, from, to, at, o = {}) => ({t0: a, t1: b, f: (u) => {
  const k = u / (b - a), pos = L3(from, to, ease(k) * .6 + k * .4), tgt = at;
  return {sim: 0, cam: {pos, tgt, fov: o.fov || 30, ap: o.ap ?? .0032}, robot: HIDE, edge: 0,
    light: {at: tgt, span: .35, dir: o.dir || [-.7, .75, -.35], key: 2.6, lamp: .1, env: .5}, exposure: .95, dust: false, bloom: .35, ...(o.x ? o.x(u) : {})};
}});

export const shots = [
  // 1-4: what lunch leaves behind
  {...macro(0, 3.4, T(.54, .41, .10), T(.64, .47, .075), T(.72, .56, .004), {ap: .0035, x: u => ({fade: ease(u / 1.4)})})},
  macro(3.4, 4.58, T(.335, .345, .085), T(.355, .360, .078), T(.405, .432, .002)),
  macro(4.58, 5.66, T(.555, .185, .13), T(.575, .198, .118), T(.628, .300, 0), {dir: [-.35, .9, -.25], x: () => ({exposure: .92})}),
  macro(5.66, 7.8, T(.430, .540, .150), T(.440, .535, .165), T(.482, .665, 0), {dir: [-.4, .9, -.2], x: () => ({exposure: .9})}),

  // 5: the table is a world
  {t0: 7.8, t1: 14.4, f: (u, A, t) => {
    const pos = keys(t, [[7.8, T(.43, .50, .17)], [9.6, T(.52, -.10, .70)], [11.8, T(.70, -.78, 1.12)], [13.0, T(1.62, -.52, .74)], [14.4, T(1.86, -.24, .36)]]);
    const tgt = keys(t, [[7.8, T(.48, .65, 0)], [9.6, T(.62, .50, 0)], [11.8, T(.70, .38, -.14)], [13.0, T(.92, .36, -.14)], [14.4, T(1.16, .36, -.10)]]);
    return {sim: 0, cam: {pos, tgt, fov: lerp(30, 38, ease((t - 7.8) / 2.5)), ap: lerp(.006, .001, ease((t - 7.8) / 2))}, robot: {visible: t > 10},
      edge: ease(seg(t, 11.5, 12.4)) * (1 + .5 * Math.exp(-Math.pow((t - 12.4) * 3, 2))), edgeDraw: ease(seg(t, 11.5, 13.0)),
      light: {at: T(.7, .43), span: 1.05, dir: [-.5, 1, .35], key: 2.4, lamp: lerp(.4, 1.4, ease(seg(t, 8, 11)))}, bloom: .6};
  }},

  // 6: the robot, and its name
  {t0: 14.4, t1: 18.0, f: (u, A) => {
    const k = u / 3.6, y = A.podY, a = lerp(-.70, -.38, ease(k) * .5 + k * .5), d = lerp(.68, .60, out(k));
    return {sim: 0, cam: {pos: T(.118 + Math.cos(a) * d, y + Math.sin(a) * d, .25), tgt: T(.09 - .09 * Math.sin(a) * -1, y - .04 - .09, .105), fov: 34, ap: .006}, edge: .75,
      robot: {led: ease(seg(u, .5, 1.3))}, light: {at: T(.15, y), span: .45, dir: [.5, .9, .6], key: 2.3, rim: 1.6, lamp: .3}, bloom: .55};
  }},

  // 7: before it wipes anything
  {t0: 18.0, t1: 25.9, f: (u, A, t) => {
    const sim = keys(t, [[18, [0]], [19.2, [1.4]], [25.9, [12.4]]])[0];
    const pos = keys(t, [[18, T(.66, -.22, .50)], [21.5, T(.46, -.40, .66)], [25.9, T(.14, -.36, .74)]]);
    const tgt = keys(t, [[18, T(.14, .15, .03)], [21.5, T(.17, .14, .02)], [25.9, T(.22, .15, 0)]]);
    const p = A.poseAt(sim), sens = SENSOR_T.map(s => s == null || sim < s ? 0 : Math.max(.55, 1.6 - (sim - s) * 1.1));
    return {sim, cam: {pos, tgt, fov: 36, ap: .003}, edge: .9, sensors: sens, robot: {led: .8},
      light: {at: T(p.x, p.y), span: .55, dir: [-.4, 1, .5], key: 2.4}, bloom: .6};
  }},

  // 8: row by row
  {t0: 25.9, t1: 30.6, f: (u, A) => {
    const k = u / 4.7, sim = lerp(41.0, 69.5, k * .85 + ease(k) * .15), p = A.poseAt(sim);
    return {sim, cam: {pos: L3(T(-.22, -.38, 1.38), T(.34, -.52, 1.40), ease(k)), tgt: L3(T(.38, .24), T(.52, .24), ease(k)), fov: 38, ap: .002},
      edge: .6, trail: 1, roll: sim * 14, robot: {led: .8}, light: {at: T(.55, .43), span: 1.0, dir: [-.5, 1, .35], key: 2.5}, bloom: .5};
  }},

  // 9: what it sees
  {t0: 30.6, t1: 38.4, f: (u, A, t) => {
    const sim = keys(t, [[30.6, [26.0]], [32.2, [27.6]], [36.2, [29.4]], [38.4, [31.4]]])[0], p = A.poseAt(sim);
    const k = u / 7.8;
    const pos = L3(T(.96, -.20, .74), T(.90, .02, .88), ease(k)), tgt = L3(T(.56, .39), T(.57, .46), ease(k));
    return {sim, cam: {pos, tgt, fov: 38, ap: .002}, edge: .35, trail: .5, roll: sim * 14, robot: {led: .7},
      grid: {a: ease(seg(t, 31.6, 32.1)), view: viewAt(A, sim), sweep: seg(t, 31.8, 33.2) * 1.1, x: p.x, y: p.y, th: p.th},
      light: {at: T(.6, .42), span: .8, dir: [-.5, 1, .35], key: 2.1}, bloom: .5};
  }},

  // 10: around your things
  {t0: 38.4, t1: 43.8, f: (u, A) => {
    const k = u / 5.4, sim = lerp(184.2, 195.0, k), a = lerp(-2.05, -1.45, ease(k) * .6 + k * .4);
    return {sim, cam: {pos: T(.52 + Math.cos(a) * .86, .50 + Math.sin(a) * .86, .52), tgt: T(.56, .52, .02), fov: 33, ap: .004}, edge: .4, trail: .6, roll: sim * 14,
      robot: {led: .8}, light: {at: T(.45, .48), span: .6, dir: [.35, 1, .55], key: 2.4}, bloom: .45};
  }},

  // 11: the other kind of robot
  {t0: 43.8, t1: 50.0, f: (u, A, t) => {
    const B = BOUNCE, end = B.path[B.path.length - 1][0], tp = Math.min(end, Math.max(0, (u - .1) * 1.15));
    let i = 0; while (i < B.path.length - 2 && B.path[i + 1][0] <= tp) i++;
    const a = B.path[i], b = B.path[i + 1], f = cl((tp - a[0]) / (b[0] - a[0]));
    let dth = b[3] - a[3]; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
    const g = {x: lerp(a[1], b[1], f), y: lerp(a[2], b[2], f), th: a[3] + dth * f, l: 0, r: 0};
    let d = 0; for (let j = 1; j <= i; j++) d += Math.hypot(B.path[j][1] - B.path[j - 1][1], B.path[j][2] - B.path[j - 1][2]);
    g.l = g.r = d;
    const tf = (u - .1 - end / 1.15) * .55;  // since it went over, in slow motion
    if (tf > 0) {
      const tip = Math.min(3.2, 2.2 * tf + 5.5 * tf * tf), drop = 2.4 * Math.max(0, tf - .22) ** 2, back = .10 * tf;
      g.x -= Math.cos(g.th) * back; g.y -= Math.sin(g.th) * back;
      g.tip = {pivot: -.095, a: -tip, drop, fwd: 0};
    }
    const last = B.path[B.path.length - 1];
    const ex = last[1], over = ease(seg(tf, -.05, .75));
    const pos = L3(T(ex + .62, -.62, .30), T(ex + .50, -.55, .20), ease(u / 6.2));
    const tgt = L3(keys(u, [[0, T(ex, .16, .02)], [3.8, T(ex, .06, 0)], [6.2, T(ex, .04, 0)]]), T(ex, -.10, -.30), over);
    return {sim: 0, ghost: g, robot: HIDE, cam: {pos, tgt, fov: 34, ap: .004}, edge: lerp(.5, 1.25, ease(seg(tf, -.5, .05))), edgeRed: ease(seg(tf, -.5, .05)),
      light: {at: T(ex, .1), span: .9, dir: [.5, 1, .6], key: 2.4, hemi: .4, rim: .25}, bloom: .6, fade: 1 - ease(seg(u, 5.55, 6.2))};
  }},

  // 12: this one stops
  {t0: 50.0, t1: 57.8, f: (u, A, t) => {
    const sim = keys(t, [[50, [45.7]], [53.0, [47.9]], [54.8, [48.05]], [57.8, [50.6]]])[0], p = A.poseAt(sim);
    const pos = L3(T(1.02, .93, .17), T(.90, .99, .24), ease(u / 7.8)), tgt = L3(T(.15, .86, .045), T(.15, .84, .04), ease(u / 7.8));
    return {sim, cam: {pos, tgt, fov: 36, ap: .004, focus: Math.hypot(pos[0] - p.x, pos[1] - .05, pos[2] + p.y)}, edge: 1.1, trail: .5, roll: sim * 14, robot: {led: .9},
      sensors: SENS_EDGE(A, sim), light: {at: T(p.x, p.y), span: .55, dir: [.5, .9, -.5], key: 2.4, rim: 1.2}, bloom: .65, fade: ease(seg(u, 0, .35))};
  }},

  // 13: home
  {t0: 57.8, t1: 65.7, f: (u, A, t) => {
    const sim = keys(t, [[57.8, [232.6]], [61.2, [237.4]], [63.6, [240.6]], [65.7, [242.4]]])[0], y = A.podY;
    const pos = keys(t, [[57.8, T(.62, y + .56, .50)], [61.4, T(.14, y + .54, .60)], [65.7, T(-.24, y + .52, .52)]]);
    const tgt = keys(t, [[57.8, T(.16, y, .08)], [61.4, T(.02, y, .06)], [65.7, T(.02, y, .065)]]);
    const beep = [63.62, 64.02].reduce((s, b) => s + (t > b && t < b + .22 ? 1 : 0), 0);
    return {sim, cam: {pos, tgt, fov: 34, ap: .0035}, edge: .8, trail: .4, things: false,
      robot: {led: t > 63.6 ? (beep ? 1 : .35) : .75, ledColor: t > 63.6 ? '#3cf078' : '#ffd60a', tray: ease(seg(t, 61.5, 62.5)) * (1 - ease(seg(t, 63.9, 64.8)))},
      crumbs: t - 62.1, light: {at: T(.1, y), span: .5, dir: [-.15, 1, -.65], key: 2.4, rim: 1.2}, bloom: .6, prep: (_, {container}) => { container.children.forEach(m => { if (m.material && m.material.color.getHexString() === '5d6b73') { m.material.transparent = true; m.material.opacity = .32; m.material.depthWrite = false; } }); }};
  }},

  // 14: everything in it
  {t0: 65.7, t1: 76.8, f: (u, A, t) => {
    const ex = ease5(seg(t, 66.3, 68.6)) * (1 - ease5(seg(t, 74.7, 76.5)));
    const a = lerp(-1.05, .35, (u / 11.1) * .7 + ease(u / 11.1) * .3), d = lerp(.72, 1.26, ex), h = lerp(.36, .58, ex);
    const rx = Math.cos(a), rz = -Math.sin(a), side = -.055 * ex * (1 - ease(seg(t, 70.7, 71.7)));
    const c = [.70, 0, -.43];
    return {sim: 0, table: false, container: false, dust: true, cam: {pos: [c[0] + Math.sin(a) * d + rx * side, h, c[2] + Math.cos(a) * d + rz * side], tgt: [c[0] + rx * side, lerp(.05, .128, ex), c[2] + rz * side], fov: 34, ap: .0025},
      edge: 0, robot: {x: .70, y: .43, th: -.1, explode: ex, l: u * .05 * (1 - ex), r: u * .05 * (1 - ex), led: 0},
      light: {at: c, span: .65, dir: [-.4, 1, .6], key: 3.6, rim: 2.2, env: 1.25, hemi: 1.1}, exposure: 1.15, bloom: .3, vig: .5, fade: ease(seg(u, 0, .4))};
  }},

  // 15: the end card
  {t0: 76.8, t1: 85, f: (u) => {
    const a = lerp(.35, .80, out(u / 8.2)), d = .66, c = [.70, 0, -.43];
    const right = [Math.cos(a), 0, -Math.sin(a)], off = -.17;  // robot sits to the right of the words
    const tgt = [c[0] + right[0] * off, .075, c[2] + right[2] * off];
    return {sim: 0, table: false, container: false, cam: {pos: [tgt[0] + Math.sin(a) * d, .37, tgt[2] + Math.cos(a) * d], tgt, fov: 34, ap: .002},
      edge: 0, robot: {x: .70, y: .43, th: -1.35 + u * .02, led: ease(seg(u, .6, 1.5)), ledColor: '#ffd60a'},
      light: {at: c, span: .4, dir: [.3, 1, .7], key: 2.5, rim: 1.0, env: .75, hemi: .6}, bloom: .25, fade: 1 - ease(seg(u, 7.6, 8.2))};
  }},
];

// ---------------------------------------------------------------- data the shots need
const BOUNCE = await fetch('/src/data/bounce.json').then(r => r.json());
const SENSOR_T = [5.8, 5.7, 4.9, 8.5, 9.8, 7.1];  // when each sensor first saw the edge (from the trace)
const SENS = [[.102, .070], [.102, 0], [.102, -.070], [-.115, 0], [.035, .115], [.035, -.115]];
function SENS_EDGE(A, sim) {
  const p = A.poseAt(sim), c = Math.cos(p.th), s = Math.sin(p.th);
  return SENS.map(([u, v]) => { const x = p.x + u * c - v * s, y = p.y + u * s + v * c; return (x < 0 || y < 0 || x > A.TW || y > A.TH) ? 1 : 0; });
}
function viewAt(A, sim) {
  const S = A.run.shots; let a = 0, b = Math.min(S.length, A.views.length / 27792) - 1;
  while (a < b) { const m = (a + b + 1) >> 1; S[m][0] + .3 <= sim ? a = m : b = m - 1; }
  return a;
}

// ---------------------------------------------------------------- words on the picture
const INK = '#f6f3ec', DIM = 'rgba(246,243,236,.62)', YEL = '#ffd60a';
function text(g, s, x, y, {size = 40, font = 'In', w = 400, color = INK, a = 1, align = 'left', track = 0, rise = 0, shadow = true} = {}) {
  if (a <= 0.003) return 0;
  g.save(); g.globalAlpha = a; g.font = `${w} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.letterSpacing = track + 'px';
  if (shadow) { g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = size * .45; g.shadowOffsetY = 2; }
  g.fillText(s, x, y + rise); const m = g.measureText(s).width; g.restore(); return m;
}
// appear at a, leave at b: returns opacity and a small upward drift
const io = (t, a, b, f = .35) => ({a: Math.min(out(seg(t, a, a + f)), 1 - ease(seg(t, b - f, b))), rise: 22 * (1 - out(seg(t, a, a + .6)))});
const line = (g, x, y, w, a, color = YEL, h = 5) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = color; g.fillRect(x, y, w, h); g.restore(); };
const card = (g, x, y, w, h, a, r = 24) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(14,17,23,.80)'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.5; g.stroke(); g.restore(); };
const shade = (g, a, x0, y0, x1, y1) => { if (a <= 0) return; const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(3,5,8,${.78 * a})`); q.addColorStop(1, 'rgba(3,5,8,0)'); g.fillStyle = q; g.fillRect(0, 0, 1920, 1080); };
const logo = (g, x, y, s, a) => {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s / 120, s / 120);
  const q = g.createLinearGradient(0, 0, 0, 120); q.addColorStop(0, '#3a3d42'); q.addColorStop(1, '#0b0c0e'); g.fillStyle = q; g.beginPath(); g.roundRect(2, 2, 116, 116, 34); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5; g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 10.5; g.lineCap = 'round'; g.beginPath(); g.arc(54, 60, 24.5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(78.5, 35.5); g.lineTo(78.5, 84.5); g.stroke();
  g.fillStyle = YEL; g.beginPath(); g.arc(54, 60, 7.2, 0, 7); g.fill(); g.restore();
};
// a label tied to a point in the scene
function tag(g, A, p, label, dx, dy, a, sub) {
  if (a <= 0) return; const [x, y, front] = A.proj(p); if (!front) return;
  g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.lineTo(x + dx + Math.sign(dx) * 30, y + dy); g.stroke();
  g.fillStyle = YEL; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.restore();
  const tx = x + dx + Math.sign(dx) * 44, al = dx > 0 ? 'left' : 'right';
  text(g, label, tx, y + dy + 10, {size: 30, w: 600, a, align: al});
  if (sub) text(g, sub, tx, y + dy + 46, {size: 23, color: DIM, a, align: al});
}
const simNote = (g, t) => { const a = Math.min(ease(seg(t, 18.2, 18.8)), 1 - ease(seg(t, 65.2, 65.7))); text(g, 'SIMULATION · the project’s own controller and network', 1856, 58, {size: 19, w: 600, color: DIM, a, align: 'right', track: 1.5}); };

export function overlay(g, t, s, A) {
  // kitchen words
  const word = (w, a, b) => { const k = io(t, a, b, .22); text(g, w, 128, 930, {size: 112, font: 'IT', w: 700, ...k, track: -3}); line(g, 132, 958 + k.rise, 70 * out(seg(t, a + .1, a + .5)), k.a); };
  { const k = io(t, 1.35, 3.35); if (t < 3.4) text(g, 'Lunch is over.', 128, 930, {size: 84, font: 'IT', w: 700, track: -2, ...k}); }
  if (t >= 3.4 && t < 4.58) word('Rice.', 3.42, 4.9);
  if (t >= 4.58 && t < 5.66) word('Dal.', 4.6, 6.0);
  if (t >= 5.66 && t < 7.8) word('Chai.', 5.72, 7.75);

  if (t >= 7.8 && t < 14.4) {
    const k = io(t, 8.5, 11.5); shade(g, Math.max(k.a, io(t, 11.8, 14.35).a) * .8, 0, 1080, 0, 620);
    text(g, 'To a small robot, a table is a whole world.', 128, 956, {size: 58, font: 'IT', w: 700, track: -1.2, ...k});
    const k2 = io(t, 11.8, 14.35);
    const w = text(g, 'With a ', 128, 956, {size: 58, font: 'IT', w: 700, track: -1.2, ...k2}); const w2 = text(g, 'cliff', 128 + w, 956, {size: 58, font: 'IT', w: 700, color: YEL, track: -1.2, ...k2});
    text(g, ' on every side.', 128 + w + w2, 956, {size: 58, font: 'IT', w: 700, track: -1.2, ...k2});
  }

  if (t >= 14.4 && t < 18) {
    const k = io(t, 14.7, 18.0, .3); shade(g, k.a, 0, 0, 1100, 0);
    logo(g, 128, 300 + k.rise, 128, k.a);
    text(g, 'ATSS', 118, 664, {size: 240, font: 'IT', w: 700, track: -8, ...k});
    const k2 = io(t, 15.3, 18.0, .3);
    text(g, 'An open robot that cleans canteen tables', 128, 736, {size: 38, color: DIM, ...k2});
  }

  if (t >= 18 && t < 25.9) {
    const k = io(t, 18.6, 25.85); shade(g, k.a * .85, 0, 0, 900, 0);
    text(g, 'Before it wipes a thing', 128, 170, {size: 60, font: 'IT', w: 700, track: -1.4, ...k});
    const steps = [['Squares up on two edges', 20.3], ['Turns once on the spot', 21.9], ['Tests every edge sensor', 23.1]];
    steps.forEach(([w, a], i) => { const q = io(t, a, 25.85); line(g, 130, 226 + i * 54, 10, q.a, YEL, 10); text(g, w, 160, 240 + i * 54, {size: 31, color: INK, ...q}); });
    const n = SENSOR_T.filter(x => x <= s.sim).length, c = io(t, 20, 25.85);
    const w = text(g, String(n), 128, 952, {size: 190, font: 'IT', w: 700, color: n === 6 ? '#5ef08a' : YEL, ...c, track: -5});
    text(g, '/ 6', 144 + w, 952, {size: 76, font: 'IT', w: 700, color: DIM, ...c});
    text(g, n === 6 ? 'edge sensors answered' : 'edge sensors', 134, 1004, {size: 30, color: DIM, ...c});
  }

  if (t >= 25.9 && t < 30.6) {
    const k = io(t, 26.1, 30.55); shade(g, k.a * .8, 0, 0, 0, 380);
    text(g, 'Then it goes to work, row by row.', 96, 118, {size: 56, font: 'IT', w: 700, track: -1.2, ...k});
    text(g, 'time-lapse ×6', 1856, 1012, {size: 22, w: 600, color: DIM, align: 'right', a: k.a});
  }

  if (t >= 30.6 && t < 38.4) {
    const k = io(t, 30.9, 38.35); shade(g, k.a, 0, 0, 0, 460); shade(g, io(t, 33.4, 38.35).a * .7, 0, 0, 0, 340);
    text(g, 'It looks ahead, 40 centimetres at a time', 96, 118, {size: 52, font: 'IT', w: 700, track: -1, ...k});
    text(g, 'A Raspberry Pi Zero 2 W and a network of 112,102 parameters. No picture leaves the robot.', 96, 170, {size: 27, color: DIM, ...io(t, 33.4, 38.35)});
    const a = io(t, 31.7, 38.35).a, i = s.grid ? s.grid.view : 0, x = 1270, y = 720;
    card(g, x - 20, y - 56, 600, 360, a);
    text(g, 'camera, flattened', x, y - 20, {size: 22, color: DIM, a, shadow: false}); text(g, 'what the network says', x + 292, y - 20, {size: 22, color: DIM, a, shadow: false});
    if (a > 0) {
      const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'), d = q.createImageData(96, 96), V = A.views.subarray(i * 27792, i * 27792 + 27792);
      for (let p = 0; p < 9216; p++) d.data.set([V[3 * p], V[3 * p + 1], V[3 * p + 2], 255], 4 * p); q.putImageData(d, 0, 0);
      g.save(); g.globalAlpha = a; g.drawImage(c, x, y, 268, 268);
      const COL = ['#262a31', '#ffae1f', '#2f9bff', '#fff', '#ff4d43', '#c66bff', '#777', '#777'];
      for (let r = 0; r < 12; r++) for (let k2 = 0; k2 < 12; k2++) { g.fillStyle = COL[V[27648 + r * 12 + k2]]; g.fillRect(x + 292 + k2 * 22.4, y + r * 22.4, 20.4, 20.4); }
      g.restore();
      [['crumbs', '#ffae1f'], ['object', '#ff4d43'], ['spill', '#2f9bff']].forEach(([w, col], j) => { line(g, x + 2 + j * 150, y + 284, 14, a, col, 14); text(g, w, x + 24 + j * 150, y + 297, {size: 21, color: DIM, a, shadow: false}); });
    }
  }

  if (t >= 38.4 && t < 43.8) {
    const k = io(t, 38.6, 43.75); shade(g, k.a * .8, 0, 0, 0, 380);
    text(g, 'It drives around your things', 96, 118, {size: 56, font: 'IT', w: 700, track: -1.2, ...k});
    const a = io(t, 40.2, 43.75), x = 1360, y = 600 + a.rise;
    card(g, x, y, 464, 372, a.a, 40);
    text(g, 'On your phone', x + 36, y + 58, {size: 22, color: DIM, a: a.a, shadow: false});
    text(g, 'Still on the table', x + 36, y + 106, {size: 36, font: 'IT', w: 700, a: a.a, shadow: false});
    const items = A.run.items.reduce((q, it) => it[0] <= s.sim ? it[1] : q, []);
    items.slice(0, 4).forEach(([ix, iy, , kind], j) => {
      const b = io(t, 40.6 + j * .28, 43.75), yy = y + 166 + j * 56;
      line(g, x + 36, yy - 18, 16, b.a, kind === 1 ? '#fff' : '#ff4d43', 16);
      text(g, kind === 1 ? 'Tissue' : 'Cup or bowl', x + 70, yy, {size: 27, w: 600, a: b.a, shadow: false});
      text(g, `at ${Math.round(ix * 100)}, ${Math.round(iy * 100)} cm`, x + 428, yy, {size: 24, color: DIM, a: b.a, align: 'right', shadow: false});
    });
  }

  if (t >= 43.8 && t < 50) {
    const k = io(t, 44.0, 49.6); shade(g, k.a * .85, 0, 0, 0, 420);
    text(g, 'Same body. Only bumps and turns.', 96, 118, {size: 56, font: 'IT', w: 700, track: -1.2, ...k});
    text(g, 'The simulator’s baseline: 5 falls on 200 tables in the benchmark. Shown here, a run that ends in one.', 96, 170, {size: 28, color: DIM, ...io(t, 45.2, 49.6)});
  }

  if (t >= 50 && t < 57.8) {
    const k = io(t, 52.0, 57.7); shade(g, k.a * .9, 1920, 0, 760, 0);
    text(g, '0', 1790, 470, {size: 420, font: 'IT', w: 700, color: YEL, align: 'right', ...k});
    text(g, 'falls', 1790, 570, {size: 96, font: 'IT', w: 700, align: 'right', track: -2, ...k});
    const k2 = io(t, 52.6, 57.7);
    text(g, 'ATSS, in 13,000 simulated runs', 1790, 640, {size: 33, color: INK, align: 'right', ...k2});
    text(g, 'with all sensors working', 1790, 686, {size: 33, color: DIM, align: 'right', ...k2});
  }

  if (t >= 57.8 && t < 65.7) {
    const k = io(t, 58.2, 65.6); shade(g, k.a * .8, 0, 0, 0, 380);
    text(g, t < 61.3 ? 'Then it goes home' : t < 63.6 ? 'Empties itself into its own box' : 'Beep. Beep.', 96, 118, {size: 56, font: 'IT', w: 700, track: -1.2, a: k.a * (1 - Math.max(0, .9 - Math.abs(t - 61.3) * 5) - Math.max(0, .9 - Math.abs(t - 63.6) * 5)), rise: k.rise});
    text(g, 'The container clamps to the table edge, takes the crumbs and charges the robot.', 96, 170, {size: 28, color: DIM, ...io(t, 59.4, 65.6)});
  }
  if (t >= 18 && t < 65.7) simNote(g, t);

  if (t >= 65.7 && t < 76.8) {
    const k = io(t, 66.4, 70.9);
    text(g, 'All of it is open', 96, 130, {size: 64, font: 'IT', w: 700, track: -1.6, ...k});
    text(g, 'CAD as code · circuit board · firmware · training code', 96, 184, {size: 28, color: DIM, ...k});
    const p = (n, h = .02) => { const q = A.bot.byName[n]; if (!q) return [0, 0, 0]; q.m.updateWorldMatrix(true, false); q.m.geometry.computeBoundingBox(); const c = q.m.geometry.boundingBox.getCenter(q.m.position.clone().set(0, 0, 0)); q.m.localToWorld(c); return [c.x, c.y + h, c.z]; };
    const vis = a => io(t, a, 74.7).a;
    tag(g, A, p('lid', 0), 'Printed body', -240, 110, vis(68.3), '33 files, 38 screws');
    tag(g, A, p('main_board', 0), 'Its own circuit board', 330, -30, vis(68.8), '75 × 50 mm, two layers');
    tag(g, A, p('camera', 0), 'Camera', 130, -20, vis(69.3), '17 cm above the table');
    tag(g, A, p('roller_sleeve', 0), 'Wet soft roller', 90, 90, vis(69.8), 'or a vacuum, same body');
    const k2 = io(t, 71.0, 76.4);
    shade(g, k2.a * .85, 0, 1080, 0, 700);
    text(g, 'If a part could go and nothing broke, it went.', 960, 954, {size: 56, font: 'IT', w: 700, track: -1.2, align: 'center', ...k2});
    text(g, 'Even the arm.', 960, 1024, {size: 56, font: 'IT', w: 700, color: YEL, align: 'center', ...io(t, 73.5, 76.4)});
  }

  if (t >= 76.8) {
    const q = a => io(t, a, 85, .45);
    shade(g, 1, 0, 0, 1150, 0);
    logo(g, 128, 178 + q(77.1).rise, 132, q(77.1).a);
    text(g, 'ATSS', 120, 500, {size: 190, font: 'IT', w: 700, track: -6, ...q(77.3)});
    text(g, 'Small robot. Clean table.', 128, 590, {size: 58, font: 'IT', w: 700, color: YEL, track: -1, ...q(78.9)});
    text(g, 'An open robot that cleans canteen tables.', 128, 668, {size: 34, ...q(79.4)});
    text(g, 'A redesign of the robot that took second place in the', 128, 736, {size: 26, color: DIM, ...q(79.9)});
    text(g, 'Canteen Table Cleaning Robot Challenge, July 2026.', 128, 772, {size: 26, color: DIM, ...q(79.9)});
    text(g, 'github.com/Keerthivasan-Venkitajalam/ATSS', 128, 870, {size: 36, w: 600, ...q(80.3)});
    text(g, 'by Keerthivasan S V  ·  code Apache 2.0, hardware CERN-OHL-P 2.0', 128, 920, {size: 24, color: DIM, ...q(80.7)});
    text(g, 'All results are simulated. This build has not yet been tested on hardware.', 128, 1016, {size: 21, color: DIM, ...q(81)});
  }
}
