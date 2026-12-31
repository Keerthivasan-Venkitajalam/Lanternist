// The two strokes of the equals sign fall out of the gate. After the tenth guard it stays shut, and the eleventh turns round.
export default {
  build(s) {
    const { THREE, world } = s, root = new THREE.Group(), gate = world.gate(s);
    root.add(s.t.land(), gate.root);
    const ten = world.traveller(2.4, 10), me = world.traveller(2.4, 11); root.add(ten, me);
    const trees = [-15, -9.5, 9.5, 15, 21, -21].map((x, i) => { const g = world.tree(s, i); g.position.set(x, 0, -9 - (i % 2) * 3); root.add(g); return g; });
    return {
      root,
      place(t) {
        const f = 1.2, pass = s.ease(t, 1.9, 4.6), home = s.say(2) - 0.2;
        gate.rest(Math.max(0, (t - f) / 0.75));
        const shut = s.settle(t, 3.9, 0.7, 0.3); gate.open(1 - shut); gate.sent(t > 3.2 ? 10 : 9);
        ten.position.set(s.mix(0.2, 2.9, pass * pass), Math.abs(Math.sin(t * 7)) * 0.08 * (pass > 0 && pass < 1 ? 1 : 0), s.mix(-3, 6.2, pass)); ten.rotation.y = 0.12 * pass;
        const turn = s.ease(t, home, home + 0.9), away = s.ease(t, home + 0.6, s.len + 1.5);
        me.position.set(s.mix(-0.6, -1.6, away), away > 0 ? Math.abs(Math.sin(t * 6)) * 0.07 : 0, s.mix(s.mix(-6, -1, s.ease(t, 2.4, 4.2)), -11, away)); me.rotation.y = Math.PI * turn;
        const near = s.ease(t, 1.5, 4.2), go = s.ease(t, home - 0.4, s.len);
        return { cam: { eye: [s.mix(4.6, -2.6, near) + t * 0.08, s.mix(5.4, 2.2, near), s.mix(12.5, 18.5, near) - 2.2 * go], look: [s.mix(2.2, 0, near), s.mix(6.4, 3.9, near) - 0.1 * go, 0], fov: 42 }, sun: [-0.5, 0.6, 0.65], sky: s.sky('noon', 'noon', { disc: [0.18, 0.2, 0.06] }), haze: '#c9e6cf', reach: [40, 170] };
      },
    };
  },
};
