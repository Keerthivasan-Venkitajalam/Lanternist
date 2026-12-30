export default { page: {
  html: `<div class="end fixed"><svg viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#128a4b"/><path d="M9 6.5h10l4.5 4.5v14.5H9z" fill="#fff"/><path d="m12.5 17.6 2.7 2.7 5-5.4" fill="none" stroke="#128a4b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg><h1 class="display" data-word="0"></h1><p class="line" data-word="1"></p><p class="code" data-word="2"></p></div><p data-voice class="fixed"></p>`, css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0, 0.05, -0.2], { wide: 2.8, yaw: -12, pitch: 40, side: 0.22 })], [5, kit.see([0, 0.05, -0.15], { wide: 2.6, yaw: -5, pitch: 44, side: 0.22 })]],
  play(t, p, w, kit) {
    w.lay(w.head, w.lines, w.total, ...(t > 0.9 ? [w.okTick] : []), w.tear);
    w.total.position.z = w.Z.claim; w.pencil.visible = false; w.coins.forEach((c) => { c.visible = false; }); w.tear.visible = false; w.okTick.position.set(0.2, 0.02, 0.14);
  } } };
