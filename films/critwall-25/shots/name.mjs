export default { page: {
  html: '<h2 class="t l fixed" data-word="0"></h2><p class="s fixed" style="top:560px" data-word="1"></p><p class="v fixed" data-voice></p>', css: `.l{} .t{position:absolute;left:100px;top:58px;width:1720px;margin:0;font-size:92px;line-height:1.05;color:var(--ink)} .v{position:absolute;left:300px;right:300px;bottom:40px;margin:0;text-align:center;font-size:38px;color:var(--ink)} .s{position:absolute;left:100px;top:640px;margin:0;width:560px;font-size:36px;color:#0b0c0e;font-weight:700} h2.t.l{top:230px;width:600px;font-size:104px;line-height:1.08} .c{position:absolute;right:100px;top:80px;bottom:auto !important;bottom:120px;margin:0;font-size:40px;color:var(--ink)}`,
  views: (w, kit) => [[0, kit.see([0, 1.45, 0], { wide: 4.4, yaw: -26, pitch: 24, side: 0.2 })], [5, kit.see([0, 1.62, 0], { wide: 3.7, yaw: -16, pitch: 22, side: 0.2 })]],
  play(t, p, w, kit) {
    w.opinions.forEach((o) => { o.visible = false; }); w.measured.forEach((o) => { o.visible = false; }); w.ring.forEach((r) => { r.visible = false; }); w.swatch.visible = false; w.done.visible = false; w.pad.visible = false; w.slips.forEach((o) => { o.visible = false; });
    const spot = [[-1.3, 2.05, 38], [-1.3, 1.45, -20], [0.14, 1.84, 205], [1.32, 1.55, 160]];
    w.pencils.forEach((c, i) => { const k = kit.ease(t, 1.2 + i * 0.6, 2.2 + i * 0.6), [x, y, turn] = spot[i], x0 = -0.75 + i * 0.5;
      c.position.set(kit.mix(x0, x, k), kit.mix(0.9, y, k), 0.09 + 0.3 * Math.sin(Math.PI * k)); c.rotation.z = kit.degrees(turn * k); });
    const drawn = kit.ease(t, 3.6, 5.2); w.ring.forEach((r, i) => { r.visible = drawn > i / 24; });
    if (t > 3.4 && t < 5.4) { const a = 2.6 + drawn * Math.PI * 2; w.pencils[2].position.set(-0.43 + Math.cos(a) * 0.47 + 0.24, 1.867 + Math.sin(a) * 0.095 + 0.14, 0.1); w.pencils[2].rotation.z = kit.degrees(212); }
  } } };
