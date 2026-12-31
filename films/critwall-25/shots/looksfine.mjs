export default { enter: 'cut', page: {
  html: '<div class="dip"></div><h2 class="t l fixed" data-word="0"></h2><p class="v fixed" data-voice></p>', css: `.l{} .dip{position:absolute;inset:0;background:#8d7153;opacity:0;pointer-events:none} .t{position:absolute;left:100px;top:58px;width:1720px;margin:0;font-size:92px;line-height:1.05;color:var(--ink)} .v{position:absolute;left:300px;right:300px;bottom:40px;margin:0;text-align:center;font-size:38px;color:var(--ink)} .s{position:absolute;left:100px;top:640px;margin:0;width:560px;font-size:36px;color:#0b0c0e;font-weight:700} h2.t.l{top:230px;width:600px;font-size:104px;line-height:1.08} .c{position:absolute;right:100px;top:80px;bottom:auto !important;bottom:120px;margin:0;font-size:40px;color:var(--ink)}`,
  views: (w, kit) => [[0, kit.see([0, 1.7, 0], { wide: 2.9, yaw: 20, pitch: 3, side: 0.2 })], [4.5, kit.see([0, 1.45, 0], { wide: 3.4, yaw: 24, pitch: 18, side: 0.2, lift: 0.1 })]],
  play(t, p, w, kit) {
    p.$('.dip').style.opacity = 0.9 * (1 - kit.ease(t, 0.05, 2.4));
    w.opinions.forEach((o) => { o.visible = false; }); w.measured.forEach((o) => { o.visible = false; }); w.ring.forEach((r) => { r.visible = false; }); w.swatch.visible = false; w.done.visible = false; w.pad.visible = false; w.slips.forEach((o) => { o.visible = false; });
    const s = w.opinions[0]; s.visible = true;
    const on = kit.arrive(t, 0.5, 1.3), slip = kit.ease(t, 4.6, 5.2), fall = kit.leave(t, 5.2, 6.2);
    s.position.set(kit.mix(1.9, -0.3, on), 1.62 - 0.05 * slip - 1.4 * fall, 0.07 + 0.25 * fall);
    s.rotation.set(0, 0, kit.degrees(-4 - 14 * slip - 70 * fall)); s.scale.setScalar(1.3);
  } } };
