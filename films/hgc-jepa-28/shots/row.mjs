// Ten apple trees, a guard under each, and one guard more than there are trees.
export default {
  build(s) {
    const { THREE, world } = s, root = new THREE.Group(), GAP = 6.4, END = 10 * GAP;
    root.add(s.t.land());
    for (let i = 0; i < 10; i++) { const t = world.tree(s, i); t.position.set(i * GAP, 0, 0); root.add(t); }
    const guards = Array.from({ length: 11 }, (_, i) => { const g = world.traveller(2.3, i + 1); g.position.set(i * GAP + 1.5, 0, 2.4); g.rotation.y = 0.5; root.add(g); return g; });
    return {
      root,
      place(t) {
        const a = s.said(2), b = s.say(3);
        const go = s.ease(t, 0.3, b + 0.3), come = s.ease(t, a - 1.4, b + 0.9), turn = s.ease(t, b + 0.9, b + 1.2) - s.ease(t, b + 1.4, b + 1.9);
        const me = guards[10]; me.position.set(s.mix(END - 5.5, END + 2.6, come), Math.abs(Math.sin(come * 14)) * 0.09 * (come < 1 ? 1 : 0), 5.6); me.rotation.y = s.mix(1.3, 0.25, s.ease(t, b + 0.3, b + 1)) - 0.9 * turn;
        const x = s.mix(3, END + 5, go), d = t * 0.06;
        return { cam: { eye: [x + d + s.mix(0, 2.4, go), s.mix(3, 2.6, go), s.mix(15.5, 14.2, go)], look: [x - s.mix(-1, 10.5, go), s.mix(2.7, 2.2, go), s.mix(0, -1, go)], fov: 40 }, sun: [0.65, 0.45, 0.6], sky: s.sky('dawn', 'dawn', { disc: [0.74, 0.4, 0.1] }), haze: '#fbcfb4', reach: [40, 190] };
      },
    };
  },
};
