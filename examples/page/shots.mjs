// film/shots/slip.mjs: the thing, near, with its real lines. Then the camera goes back and we see where it belongs.
export default { page: {
  html: '<h2 class="title t fixed">One red pill.<br>It belongs to the evening.</h2>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.slip, { fill: 0.85, yaw: -6, pitch: 58, side: 0.16 })], [4, kit.see(w.hero, { fill: 0.62, yaw: -16, pitch: 30, side: 0.1, lift: -0.1 })]],
  play(t, p, w, kit) {
    w.others.forEach((o) => { o.visible = false; });
    w.chambers.forEach((c, i) => { c.lid.rotation.x = -1.9 * kit.arrive(t, 2.6 + i * 0.15, 3.6 + i * 0.15); });
    w.red.position.set(kit.mix(-1.5, 0, kit.ease(t, 3.6, 4.8)), 0.06 + 0.9 * Math.sin(Math.PI * kit.ease(t, 3.6, 4.8)), 0.1);
  } } };

// film/shots/wrong.mjs: the fault HAPPENS to the thing: the pill goes to the wrong hour. The light goes down with it.
export default { page: {
  html: '<h2 class="title t fixed">The machine reads down.<br>So it says eight.</h2>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.red, { wide: 2.6, yaw: 14, pitch: 30, side: 0.12, lift: -0.1 })], [3.5, kit.see(w.chambers[0], { wide: 1.9, yaw: 10, pitch: 26, side: 0.16, lift: -0.08 })]],
  play(t, p, w, kit) {
    w.others.forEach((o) => { o.visible = false; });
    w.chambers.forEach((c) => { c.lid.rotation.x = -1.9; });
    const k = kit.ease(t, 1, 2.6); w.red.position.set(kit.mix(0, -0.66, k), 0.06 + 0.5 * Math.sin(Math.PI * k), 0.1);
    p.room(t, this.views(w, kit), { light: { from: 'window', exposure: 1 - 0.55 * kit.ease(t, 2.4, 3.2) } });
  } } };

// film/shots/whole.mjs: and that is not all. The same thing again and again, each one falls into its place, the camera goes back and up.
export default { page: {
  html: '<h2 class="title t fixed">Every slip,<br>every hour.</h2>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.6, yaw: 20, pitch: 24, side: 0.14 })], [4.5, kit.see([0, 0.2, -1.7], { wide: 5.6, yaw: 30, pitch: 34, side: 0.12, lift: -0.06 })]],
  play(t, p, w, kit) {
    w.red.position.set(0, 0.06, 0.1); w.slip.visible = false;
    w.hero.chambers.forEach((c) => { c.lid.rotation.x = -1.9 * (1 - kit.ease(t, 0.4, 1.4)); });
    w.others.forEach((o, i) => { o.position.y = 2.4 * (1 - kit.drop(t, 1.4 + i * 0.5, 0.5, 0.06)); o.visible = t > 1.4 + i * 0.5; });
  } } };

// film/shots/end.mjs: the last page. The same place, at rest, seen from the front, and beside it the logo, the name, one line, the address.
export default { page: {
  html: '<div class="end"><svg class="logo" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="#17323a"/><rect x="18" y="38" width="64" height="26" rx="13" fill="#fbfaf6"/><path d="M50 38h19a13 13 0 0 1 0 26H50z" fill="#c8352b"/></svg><h1 class="display">pillhour</h1><p class="line">Every pill has its hour.</p><p class="code">pillhour.example</p></div>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.44, yaw: -4, pitch: 22, side: 0.22 })], [5, kit.see(w.hero, { fill: 0.47, yaw: 4, pitch: 20, side: 0.22 })]],
  play(t, p, w, kit) {
    w.red.position.set(0, 0.06, 0.1); w.slip.visible = false; w.others.forEach((o) => { o.visible = false; });
    p.arrive(t, '.end > *', 0.3, { every: 0.25, y: 24 });
  } } };
