// The line of the program as a gate. It opens once more after the tenth guard.
export default {
  build(s) {
    const { THREE, world } = s, root = new THREE.Group(), gate = world.gate(s);
    root.add(s.t.land(), gate.root);
    const men = Array.from({ length: 4 }, (_, i) => { const g = world.traveller(2.4, 8 + i); root.add(g); return g; });   // the eighth, ninth, tenth and eleventh
    return {
      root,
      place(t) {
        const a = s.say(2), c = s.say(3);
        const starts = [a - 1.9, a - 0.6, a + 0.25, c - 0.2];
        let n = 7; men.forEach((m, i) => { const k = (t - starts[i]) / 5.2, z = -7 + 20 * k; m.visible = k > -0.2; const zz = i === 3 ? Math.max(-6, Math.min(z, 7.2)) : (k < 0 ? -7 - i * 1.8 : z); m.position.set(i === 3 ? 0.2 : -0.6 + 0.6 * (i % 2) + (zz > 3 ? (zz - 3) * 0.8 : 0), k > 0 && !(i === 3 && z > 7.2) ? Math.abs(Math.sin(t * 7 + i)) * 0.08 : 0, zz); if (z > 0.5) n++; });
        const shut = s.ease(t, c - 0.6, c - 0.1), again = s.ease(t, c + 0.6, c + 1.3);
        gate.open(Math.min(1, 1 - shut + again)); gate.sent(n);
        const near = s.ease(t, 0, a), back = s.ease(t, a - 0.6, a + 2.2);
        const glint = s.pulse(t, 1.2, 2.6); gate.less.scale.setScalar(1 + 0.12 * glint);
        return { cam: { eye: [s.mix(s.mix(3.6, 2.6, near), -1.8, back), s.mix(4.8, 2.4, back), s.mix(s.mix(11, 8.6, near), 21, back) - t * 0.05], look: [s.mix(1.7, 0, back), s.mix(7.9, 4.0, back), 0], fov: 42 }, sun: [-0.5, 0.5, 0.7], sky: s.sky('dusk', 'dusk', { disc: [0.7, 0.45, 0.13] }), haze: '#ee9a78', reach: [40, 170] };
      },
    };
  },
};
