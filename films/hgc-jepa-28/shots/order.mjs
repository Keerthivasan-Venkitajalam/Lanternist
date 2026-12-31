// The same posts go to their places. Each is as high as the network's guess is far from the right run (its real energy, on a log scale).
export default {
  build(s) {
    const { THREE, world, make } = s, root = new THREE.Group(), P = world.posts(s), me = s.traveller(2.1);
    const court = make.mesh(make.box(58, 0.1, 13), s.press.ink(['#17261c', '#24382b', '#3f5f43']), 0, 0, -3.4);
    root.add(s.t.land(), court, P.root, me);
    P.list.forEach((p) => p.light(P.inks.on));
    return {
      root,
      place(t) {
        const a = 1.6, b = s.say(2), c = s.say(3);
        P.list.forEach((p) => {
          const w = world.wild(p.i), z = world.cell(p.i), k = s.ease(t, a + (p.i % 24) * 0.05 + Math.floor(p.i / 24) * 0.2, a + 2.6 + (p.i % 24) * 0.05 + Math.floor(p.i / 24) * 0.2);
          const h = s.ease(t, b - 0.2 + p.i * 0.012, b + 1.6 + p.i * 0.012);
          p.g.position.set(s.mix(w[0], z[0], k), 0.05, s.mix(w[2], z[2], k)); p.g.rotation.y = (s.chance(p.i, 3) - 0.5) * 0.5 * (1 - k);
          p.high(s.mix(2.6 + 1.6 * s.chance(p.i, 6), world.height(p.i), h));
        });
        court.visible = t > a + 0.1; court.scale.x = Math.max(0.001, s.ease(t, a, a + 2));
        me.position.set(-28.7, 0, 1.2); me.rotation.y = 0.9;
        const g = s.ease(t, c - 0.6, s.len), n = s.ease(t, 0.6, 4.2);
        return { cam: { eye: [s.mix(s.mix(-2, -11, n), -31.2, g) + t * 0.15, s.mix(s.mix(6.2, 6.8, n), 2.9, g), s.mix(s.mix(17.5, 25, n), 9.4, g)], look: [s.mix(0, -21.4, g), s.mix(s.mix(1.6, 2.4, n), 2.4, g), s.mix(-3, -2, g)], fov: 44 }, sun: [-0.5, 0.55, 0.65], sky: s.sky('dawn', 'dawn', { disc: [0.72, 0.5, 0.1] }), haze: '#fbcfb4', reach: [50, 190] };
      },
    };
  },
};
