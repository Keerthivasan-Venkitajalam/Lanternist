// The first post goes dark, the second turns green, and from above the posts are the lamps of the real page.
export default {
  build(s) {
    const { THREE, world, make, press } = s, root = new THREE.Group(), P = world.posts(s), me = s.traveller(2.1);
    const court = make.mesh(make.box(58, 0.1, 13), s.press.ink(['#17261c', '#24382b', '#3f5f43']), 0, 0, -3.4);
    const night = make.mesh(make.box(400, 0.02, 300), press.flat('#181a17'), 0, -0.02, 0); night.visible = false;
    const halo = press.glow('#46e08a', 5, 0.9, 'round');
    const hollow = make.mesh(make.tube(0.46, 0.46, 0.03), press.flat('#181a17'), world.cell(0)[0], 2.2, -6.9);
    root.add(hollow, s.t.land(), court, night, P.root, me, halo);
    P.list.forEach((p) => { const [x, , z] = world.cell(p.i); p.g.position.set(x, 0.05, z); });
    return {
      root,
      place(t) {
        const b = s.say(2), c = s.say(3), green = c + 1.7, up = s.ease(t, s.said(3) - 0.25, s.len - 0.9);
        P.list.forEach((p) => { const f = s.ease(up, 0.1, 0.7), q = 1 + 0.55 * f; p.high(s.mix(world.height(p.i), 1.5, f)); const z0 = world.cell(p.i)[2]; p.g.position.z = s.mix(z0, -6.9 - z0, f); p.top.scale.set(q, 1, q); p.front.visible = p.plate.visible = p.stick.visible = up < 0.4; });
        P.list.forEach((p) => p.light(up > 0.35 ? P.inks.dim : P.inks.on));
        if (t > b + 0.2) P.list[0].light(P.inks.off);
        if (t > green) P.list[1].light(P.inks.green);
        const f = s.settle(t, b + 0.2, 0.9, 0.3); P.list[0].front.rotation.z = P.list[0].plate.rotation.z = -0.5 * f;
        const [x, , z] = world.cell(1), h = world.height(1);
        halo.position.set(x, s.mix(h + 0.25, 1.4, up), s.mix(z + 0.3, -6.9, s.ease(up, 0.1, 0.7))); halo.visible = t > green; halo.scale.setScalar(0.4 + 0.6 * s.ease(t, green, green + 0.6));
        P.list[0].strike.visible = t > b + 0.2 && up < 0.4; hollow.visible = up > 0.35;
        me.position.set(x + 2.75, 0, 1.5); me.rotation.y = -2.2; me.visible = up < 0.6;
        court.visible = up < 0.5; night.visible = up >= 0.5;
        const n = s.ease(t, 0, c + 1), X = x + 0.4;
        return { cam: { eye: [s.mix(s.mix(X - 2.2, X - 0.6, n), 0, up), s.mix(s.mix(2.9, 2.5, n), 47, up), s.mix(s.mix(8.6, 6.4, n), -2.3, up)], look: [s.mix(X + 0.6, 0, up), s.mix(1.75, 0, up), s.mix(0, -2.4, up)], fov: 42 }, sun: [-0.5, 0.6, 0.65], sky: s.sky('noon', 'noon', { disc: [0.8, 0.2, 0.05] }), haze: up > 0.5 ? '#181a17' : '#a9d8c6', reach: [60, 220] };
      },
    };
  },
};
