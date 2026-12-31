// The race on 833 real mistakes as a range of four hills. Left is one try, right is twenty; the height is the share repaired, from zero.
import { CURVES } from '../curves.mjs';
export default {
  build(s) {
    const { THREE, make, press, p, world } = s, { mesh, card, printed, text, tube } = make, root = new THREE.Group();
    const X = (k) => -20 + (k - 1) * 1.3, H = 17; root.add(s.t.land());
    const kinds = [['blind', 'LUCK', p.wood, 3, 23.4], ['network', 'H-GC-JEPA', p.red, 0, 16.6], ['lines', 'OLD TRICK', ['#1d4f5e', '#4aa3b8', '#a9d8c6'], -3, 9.4], ['both', 'BOTH', p.brass, -6, 2.4]];
    const board = (name, small, w, h) => card(w, h, printed(Math.round(w * 110), Math.round(h * 110), (q, W, HH) => { q.fillStyle = p.paper; q.fillRect(0, 0, W, HH); text(q, name, W / 2, HH * (small ? 0.44 : 0.7), HH * (small ? 0.4 : 0.6), { font: s.fonts.head, weight: 700, colour: p.ink, max: W * 0.9 }); if (small) text(q, small, W / 2, HH * 0.88, HH * 0.4, { font: s.fonts.head, weight: 700, colour: p.red[1], max: W * 0.9 }); }));
    const hills = kinds.map(([key, name, ink, z, on]) => {
      const c = CURVES[key], sh = new THREE.Shape(), top = c[19] * H; sh.moveTo(X(1) - 16, -0.2); c.forEach((v, i) => sh.lineTo(X(i + 1), v * H)); sh.lineTo(X(20) + on + 1.4, top); sh.lineTo(X(20) + on + 3.6, top * 0.5); sh.lineTo(X(20) + on + 12, -0.2);
      const g = new THREE.Group(); g.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false }), press.ink(ink, { span: [0.05, 1.05], spray: 0.9 }), 0, 0, z - 1.2));
      const w = Math.max(4.4, name.length * 0.8), flag = board(name, `${Math.round(c[19] * 100)} %`, w, 3), x = X(20) + on;
      flag.position.set(x, top + 3.1, z); g.add(mesh(tube(0.1, 0.1, 1.8), s.t.iron(), x, top + 0.9, z), flag); root.add(g); return g;
    });
    for (const [k, words] of [[1, '1 TRY'], [20, '20 TRIES']]) { const b = board(words, '', 5.6, 1.6); b.position.set(X(k), 1.7, 5.4); root.add(b, mesh(tube(0.09, 0.09, 1.2), s.t.iron(), X(k), 0.6, 5.3)); }
    const net = world.traveller(2.8), a = world.traveller(2.8), old = s.t.person(3), b = s.t.person(3); old.scale.multiplyScalar(1.6); b.scale.multiplyScalar(1.6); root.add(net, a, old, b);
    const at = (g, k, m, z, more) => { const c = CURVES[m], i = 1 + 19 * k, f = Math.min(18, Math.floor(i) - 1), y = s.mix(c[f], c[f + 1], i - 1 - f) * H; g.position.set(X(i) + more, y + Math.abs(Math.sin(i * 4)) * 0.12, z); g.rotation.y = 1.0; };
    return {
      root,
      place(t) {
        const T = [0.2, s.say(2) - 0.3, s.say(2) + 1.2, s.say(4) - 0.5];
        hills.forEach((g, i) => { const k = s.ease(t, T[i], T[i] + (i ? 1.5 : 5.2)); g.position.y = -19 * (1 - k); g.visible = k > 0; });
        at(net, s.ease(t, T[1] + 1.1, T[1] + 4.6), 'network', 0, 0); net.visible = t > T[1] + 1.1 && t < T[3] + 0.4;
        at(old, s.ease(t, T[2] + 1.3, T[2] + 5), 'lines', -3, 1.2); old.visible = t > T[2] + 1.3 && t < T[3] + 0.4;
        const k = s.ease(t, T[3] + 1.3, T[3] + 3.5); at(a, k, 'both', -6, -1.6); at(b, k, 'both', -6, 0); a.position.y = Math.max(0, a.position.y - 0.25); a.visible = b.visible = t > T[3] + 1.3;
        const n = s.ease(t, 0, s.len), z = s.ease(t, T[3], T[3] + 3);
        return { cam: { eye: [s.mix(0, 7, n), s.mix(5, 8, n), s.mix(47, 48, n) - 3 * z], look: [s.mix(3.4, 5, n), s.mix(6.4, 6.8, n), -2], fov: 42 }, sun: [-0.55, 0.5, 0.65], sky: s.sky('dusk', 'dusk', { disc: [0.2, 0.4, 0.11] }), haze: '#ee9a78', reach: [70, 260] };
      },
    };
  },
};
