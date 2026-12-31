// What several scenes share: the guard, the apple tree, the 75 posts, the gate, and the real numbers.
import { RANKS } from './ranks.mjs';

export default (kit) => {
  const { THREE } = kit;

  // The guard. The number on his coat is what the wrong program answers for ten trees.
  const traveller = (high = 1.7, no = '11') => {
    const { make, t, press } = kit, { mesh, box, tube, ball, lathe, printed, card, text } = make, g = new THREE.Group();
    const coat = t.red({ span: [0.05, 0.95] }), dark = t.iron({ span: [0, 0.75] }), skin = press.ink(['#8c5b34', '#e3b684', '#fbe3c0'], { span: [0.1, 0.9] }), brass = t.brass();
    for (const x of [-0.13, 0.13]) g.add(mesh(box(0.17, 0.12, 0.3), dark, x, 0.06, 0.04), mesh(tube(0.075, 0.075, 0.4), dark, x, 0.3, 0));
    g.add(mesh(lathe([[0.02, 0.4], [0.42, 0.4], [0.4, 0.5], [0.33, 0.85], [0.29, 1.15], [0.25, 1.32], [0.12, 1.4], [0.02, 1.4]]), coat, 0, 0, 0));
    g.add(mesh(tube(0.15, 0.17, 0.09), dark, 0, 1.41, 0), mesh(ball(0.155), skin, 0, 1.55, 0));
    g.add(mesh(tube(0.2, 0.17, 0.12), dark, 0, 1.69, 0), mesh(tube(0.21, 0.21, 0.03), dark, 0, 1.63, 0), mesh(box(0.24, 0.025, 0.16), dark, 0, 1.625, 0.17), mesh(ball(0.035), brass, 0, 1.69, 0.19));
    g.add(mesh(tube(0.06, 0.075, 0.56), coat, -0.33, 1.02, 0.04, 0, 0, -0.35), mesh(tube(0.06, 0.075, 0.5), coat, 0.38, 1.12, 0.1, -0.5, 0, 0.85));
    for (const x of [-0.045, 0.045]) g.add(mesh(ball(0.017), dark, x, 1.56, 0.15));
    const sheet = printed(400, 360, (c, W, H) => { c.fillStyle = kit.p.paper; c.fillRect(0, 0, W, H); text(c, String(no), W / 2, H * 0.83, 330, { font: kit.fonts.head, weight: 800, colour: String(no) === '11' ? kit.p.red[1] : kit.p.ink, max: W * 0.9 }); });
    for (const [z, y] of [[0.365, 0], [-0.365, Math.PI]]) { const q = card(0.42, 0.378, sheet); q.position.set(0, 0.9, z); q.rotation.y = y; g.add(q); }
    g.add(mesh(tube(0.012, 0.012, 0.18), dark, 0.6, 1.16, 0.26), mesh(tube(0.08, 0.1, 0.04), dark, 0.6, 1.07, 0.26), mesh(tube(0.07, 0.07, 0.17), press.flat(kit.p.gold), 0.6, 0.97, 0.26), mesh(tube(0.1, 0.1, 0.03), dark, 0.6, 0.87, 0.26));
    const all = new THREE.Group(); all.add(g); g.scale.setScalar(high / 1.78); return all;
  };

  const tree = (s, i = 0) => {
    const { mesh, ball, lathe, tube, lot } = s.make, g = new THREE.Group();
    const bark = s.t.wood({ span: [0.2, 0.95] }), leaf = s.press.ink(s.p.body, { span: [0.2, 0.92], spray: 0.9 }), red = s.t.red({ span: [0.1, 0.8] });
    g.add(mesh(lathe([[0.02, 0], [0.62, 0], [0.4, 0.3], [0.28, 1.2], [0.24, 2.6], [0.3, 3.4], [0.02, 3.4]]), bark, 0, 0, 0), mesh(tube(0.09, 0.16, 1.9), bark, -0.6, 3.1, 0, 0, 0, 0.8), mesh(tube(0.09, 0.16, 1.9), bark, 0.6, 3.2, 0, 0, 0, -0.75));
    const j = (k) => (lot(i * 9 + 5, k) - 0.5) * 0.5, puffs = [[0, 5.3 + j(1), 0, 1.75], [-1.45 + j(2), 4.5 + j(3), 0.2, 1.25], [1.45 + j(4), 4.6 + j(5), 0.1, 1.3], [-0.8 + j(6), 6.0, -0.2, 1.2], [0.9, 6.1, 0, 1.15], [0, 4.4, 0.8, 1.2]];
    puffs.forEach(([x, y, z, r], k) => { const b = mesh(ball(r), leaf, x, y, z); b.scale.y = 0.88; g.add(b); });
    const at = [];
    for (let k = 0; at.length < 13 && k < 200; k++) {
      const [x, y, z, r] = puffs[Math.floor(lot(i * 31 + k) * 6)], a = (lot(i * 17 + k, 3) - 0.5) * 2.4, b = (lot(i * 13 + k, 5) - 0.6) * 1.6;
      const q = [x + Math.sin(a) * Math.cos(b) * r, y + Math.sin(b) * r * 0.88, z + Math.cos(a) * Math.cos(b) * r];
      if (puffs.some(([X, Y, Z, R]) => Math.hypot(q[0] - X, (q[1] - Y) / 0.88, q[2] - Z) < R - 0.02) || at.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < 0.6)) continue;
      at.push(q); g.add(mesh(ball(0.2), red, ...q));
    }
    return g;
  };

  // One post for each possible change: a pole, a sign with the change on it, and a round lamp on top.
  const height = (i) => 1.5 + 6.5 * Math.log(RANKS[i][1] / RANKS[0][1]) / Math.log(RANKS[74][1] / RANKS[0][1]);
  const cell = (i) => [(i % 24) * 2.3 - 26.45, 0, Math.floor(i / 24) * -2.3];          // as the lamps lie on the real page, 24 in a row
  const wild = (i) => { const l = (k) => kit.chance(i, k); return [((i * 7) % 15 - 7) * 3.1 + (l(4) - 0.5) * 1.6, 0, 4 - Math.floor(i / 15) * 5.2 - (l(5)) * 3]; };
  const posts = (s) => {
    const { mesh, box, tube, printed, text } = s.make, root = new THREE.Group();
    const pole = s.t.iron({ span: [0.1, 0.9] }), cap = s.t.iron({ span: [0, 0.5] });
    const list = RANKS.map(([words], i) => {
      const g = new THREE.Group(), stick = mesh(tube(0.07, 0.09, 1), pole, 0, 0.5, 0), top = new THREE.Group();
      const sheet = printed(640, 170, (c, w, h) => { c.fillStyle = s.p.paper; c.fillRect(0, 0, w, h); c.strokeStyle = s.p.ink; c.lineWidth = 8; c.strokeRect(9, 9, w - 18, h - 18); text(c, words.replace(/:$/, ''), w / 2, h * 0.67, 88, { font: s.fonts.code, weight: 700, colour: s.p.ink, max: w * 0.88 }); });
      const plate = mesh(box(2.0, 0.53, 0.06), s.press.ink([s.p.wood[0], s.p.wood[1], s.p.wood[2]]), 0, -0.55, 0.08), front = s.make.card(2.0, 0.53, sheet);
      front.position.set(0, -0.55, 0.125);
      const ink = s.press.flat(s.p.gold), lamp = mesh(tube(0.42, 0.42, 0.3), ink, 0, 0.18, 0);
      top.add(mesh(tube(0.5, 0.42, 0.1), cap, 0, 0, 0), lamp, mesh(tube(0.34, 0.46, 0.08), cap, 0, 0.36, 0), plate, front);
      const lid = mesh(tube(0.4, 0.4, 0.03), ink, 0, 0.42, 0); top.add(lid);
      g.add(stick, top); root.add(g);
      const strike = new THREE.Group(); for (const a of [0.24, -0.24]) strike.add(mesh(box(2.1, 0.1, 0.03), s.press.flat(s.p.red[1]), 0, -0.55, 0.15, 0, 0, a)); strike.visible = false; top.add(strike);
      const me = { g, top, strike, stick, lamp, lid, front, plate, i, high(h) { stick.scale.y = h; stick.position.y = h / 2; top.position.y = h; }, light(colour) { lamp.material = lid.material = colour; } };
      me.high(height(i)); return me;
    });
    return { root, list, inks: { on: s.press.flat(s.p.gold), off: s.press.flat('#4b5a4e'), dim: s.press.flat('#8d9382'), green: s.press.flat('#46e08a') } };
  };

  // The gate is the line itself: while b <= x. The two strokes of the equals sign can fall out of it.
  const gate = (s) => {
    const { mesh, box, tube, printed, drawn, card, text } = s.make, root = new THREE.Group();
    const stone = s.t.cream({ span: [0.25, 1] }), dark = s.t.iron({ span: [0, 0.6] }), red = s.press.flat(s.p.red[1]), gold = s.press.ink(['#b98a1e', s.p.gold, '#fff3bd'], { span: [0, 0.7] });
    for (const x of [-4.6, 4.6]) root.add(mesh(box(1.7, 6.4, 1.8), stone, x, 3.2, 0), mesh(box(2.1, 0.4, 2.2), dark, x, 0.2, 0), mesh(box(2.1, 0.35, 2.2), dark, x, 6.4, 0));
    root.add(mesh(box(13.4, 2.9, 1.2), s.press.flat(s.p.iron[0]), 0, 8, 0), mesh(box(13.8, 0.25, 1.6), stone, 0, 9.55, 0), mesh(box(13.8, 0.25, 1.6), stone, 0, 6.5, 0));
    const word = (t, w, x) => { const c = card(w, 2.2, printed(Math.round(w * 160), 352, (c, W, H) => { c.fillStyle = s.p.iron[0]; c.fillRect(0, 0, W, H); text(c, t, W / 2, H * 0.72, 270, { font: s.fonts.code, weight: 700, colour: s.p.paper, max: W }); })); c.position.set(x, 8, 0.62); root.add(c); };
    word('while b', 6.3, -3.3); word('x:', 1.9, 5.05);
    const less = new THREE.Group(), eq = [0, 1].map(() => mesh(box(1.25, 0.26, 0.4), gold));
    less.add(mesh(box(1.45, 0.27, 0.4), gold, 0, 0.29, 0, 0, 0, 0.42), mesh(box(1.45, 0.27, 0.4), gold, 0, -0.29, 0, 0, 0, -0.42)); less.position.set(1.35, 8, 0.85);
    root.add(less, ...eq);
    const rest = (k) => eq.forEach((e, i) => {      // k: 0 in its place, then it falls
      const f = Math.max(0, k - i * 0.22), t = Math.min(1, f), y0 = 8.24 - i * 0.48, land = 0.14;
      const y = y0 - (y0 - land) * t * t; const b = f > 1 ? Math.abs(Math.sin((f - 1) * 5)) * Math.exp(-(f - 1) * 4) * 0.8 : 0;
      e.position.set(3.0 + 0.2 * Math.min(1.5, f) * (i ? -1 : 1), y + b, 0.85 + 1.5 * Math.min(1.2, f)); e.rotation.set(0, 0.5 * Math.min(1.5, f) * (i ? 1 : -1), f > 0 && f < 1 ? Math.sin(f * 3.14) * 1.2 : 0);
    });
    rest(0);
    // the arm across the way
    const arms = [-1, 1].map((side) => { const arm = new THREE.Group(); for (let k = 0; k < 5; k++) arm.add(mesh(box(0.74, 0.32, 0.22), k % 2 ? stone : red, -side * (0.37 + k * 0.74), 0, 0)); arm.position.set(side * 3.72, 1.35, 1.2); root.add(arm, mesh(box(0.5, 1.7, 0.6), dark, side * 3.72, 0.85, 1.1)); return arm; });
    // the counters on the pillars
    const box2 = (x, head) => { let v = ''; const m = drawn(300, 300, (c, w, h) => { c.fillStyle = s.p.paper; c.fillRect(0, 0, w, h); text(c, head, w / 2, 66, 54, { font: s.fonts.head, weight: 700, colour: s.p.ink, max: w * 0.9 }); text(c, v, w / 2, 250, 200, { font: s.fonts.head, weight: 800, colour: v === '11' ? s.p.red[1] : s.p.ink, max: w * 0.9 }); }); const c = card(1.5, 1.5, m); c.position.set(x, 4.3, 0.95); root.add(mesh(box(1.66, 1.66, 0.1), dark, x, 4.3, 0.88), c); let last; return (n) => { v = String(n); if (v !== last) { last = v; m.redo(0); } }; };
    const sent = box2(-4.6, 'SENT'), trees = box2(4.6, 'TREES'); trees(10); sent(0);
    return { root, rest, less, eq, sent, open: (k) => { arms[0].rotation.z = 1.4 * k; arms[1].rotation.z = -1.4 * k; } };
  };

  return { traveller, tree, posts, gate, height, cell, wild, RANKS };
};
