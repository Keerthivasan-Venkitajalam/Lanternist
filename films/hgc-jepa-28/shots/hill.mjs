// Every possible change is a post with its real words. Whoever tries them blind puts out twenty-five lamps.
export default {
  build(s) {
    const { THREE, world } = s, root = new THREE.Group(), P = world.posts(s), me = s.traveller(2.1);
    root.add(s.t.land(), P.root, me);
    const order = P.list.map((p) => p.i).filter((i) => i !== 1 && i !== 40).sort((a, b) => s.chance(a, 9) - s.chance(b, 9)).slice(0, 24);
    P.list.forEach((p) => { const [x, , z] = world.wild(p.i); p.g.position.set(x, 0, z); p.g.rotation.y = (s.chance(p.i, 3) - 0.5) * 0.5; p.high(2.6 + 1.6 * s.chance(p.i, 6)); });
    return {
      root,
      place(t) {
        const c = s.say(2), up = s.ease(t, c - 1.8, c + 1.6);
        P.list.forEach((p) => p.light(P.inks.on));
        order.forEach((i, k) => { const on = t > c + 0.3 + k * 0.13; P.list[i].strike.visible = on; if (on) P.list[i].light(P.inks.off); });
        me.position.set(s.mix(1.5, 4.5, s.ease(t, 0, s.len)), Math.abs(Math.sin(t * 5)) * 0.05, s.mix(5.4, 3.6, s.ease(t, 0, s.len))); me.rotation.y = 2.6;
        return { cam: { eye: [s.mix(-1, 2, up) + t * 0.12, s.mix(2.6, 7.2, up), s.mix(14 - t * 0.2, 17.5, up)], look: [s.mix(0.5, 0.5, up), s.mix(2.7, 1.9, up), s.mix(0, -4, up)], fov: 40 }, sun: [0.5, 0.6, 0.6], sky: s.sky('night', 'night', { disc: [0.8, 0.2, 0.05] }), haze: '#23505a', reach: [30, 120] };
      },
    };
  },
};
