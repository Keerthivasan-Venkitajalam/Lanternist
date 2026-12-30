export default { page: {
  html: () => `<div class="obj" data-hero></div><h2 class="title fixed t" data-word="0"></h2>`,
  css: (w) => `${w.css} .obj{left:510px;top:20px;width:900px;height:830px} .t{position:absolute;left:0;right:0;bottom:50px;text-align:center}`,
  play(t, p, w, kit) {
    w.slot.say(t > 3.3 ? '#f0a21c' : '#3a2a18');
    // one coin comes down and goes into the slot
    const d = kit.clamp((t - 1.5) / 1.8);
    w.slot.coin.visible = t > 1.5 && d < 1;
    w.slot.coin.position.set(0.62 * (1 - kit.ease(d, 0, 0.55)), 1.24 + 0.3 * (1 - kit.ease(d, 0, 0.55)), 0.48 - 0.36 * kit.ease(d, 0.6, 1));
    w.slot.coin.rotation.set(0, Math.PI / 2 * kit.ease(d, 0.2, 0.6), 0);
    const k = kit.settle(t, 0, 1.4, 0.2);
    p.solid(t, '.obj', w.slot, { yaw: -34 + 30 * k + 2 * t, pitch: 8 });
    p.mood(t, [[0, null], [1.6, '#6a4a14']]);
  },
} };
