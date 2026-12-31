export default { enter: 'cut', page: {
  html: '<div class="dip"></div><h2 class="t l fixed" data-word="0"></h2><p class="s code fixed" style="top:760px" data-word="1"></p><p class="v fixed" data-voice></p>', css: `.l{} .dip{position:absolute;inset:0;background:#8d7153;opacity:0;pointer-events:none} .t{position:absolute;left:100px;top:58px;width:1720px;margin:0;font-size:92px;line-height:1.05;color:var(--ink)} .v{position:absolute;left:300px;right:300px;bottom:40px;margin:0;text-align:center;font-size:38px;color:var(--ink)} .s{position:absolute;left:100px;top:640px;margin:0;width:560px;font-size:36px;color:#000;font-weight:700} h2.t.l{top:230px;width:600px;font-size:104px;line-height:1.08} .c{position:absolute;right:100px;top:80px;bottom:auto !important;bottom:120px;margin:0;font-size:40px;color:var(--ink)}`,
  views: (w, kit) => [[0, kit.see([-0.1, 1.7, 0], { wide: 3.1, yaw: -6, pitch: 4, side: 0.2 })], [3.8, kit.see([-0.4, 1.86, 0], { wide: 1.25, yaw: 3, pitch: 2 })], [6.4, kit.see([-0.4, 1.86, 0], { wide: 1.15, yaw: 1, pitch: 1 })], [8.4, kit.see([2.7, 1.75, 0], { wide: 1.0, yaw: -4, pitch: 3 })], [11.6, kit.see([3.13, 2.0, 0], { wide: 0.66, yaw: -2, pitch: 2 })]],
  play(t, p, w, kit) {
    p.$('.dip').style.opacity = Math.max(0.9 * (1 - kit.ease(t, 0.05, 2.4)), t < 7.4 ? 0.65 * kit.ease(t, 6.4, 7.2) : 0.65 * (1 - kit.ease(t, 7.6, 8.5)));
    w.opinions.forEach((o) => { o.visible = false; }); w.measured.forEach((o) => { o.visible = false; }); w.ring.forEach((r) => { r.visible = false; }); w.swatch.visible = false; w.done.visible = false; w.pad.visible = false; w.slips.forEach((o) => { o.visible = false; });
    const on = t > 3.6; w.old.visible = !on; w.fresh.visible = on;
    w.ring.forEach((r, i) => { r.visible = t < 3.6 + i * 0.02; });
    w.swatch.visible = t > 1.3; w.swatch.scale.setScalar(kit.mix(1.25, 1, kit.arrive(t, 1.3, 1.9)));
    w.pad.visible = true; w.pad.show(1); w.hero.visible = t < 8.0; w.tag.visible = t < 8.0;
    const out = 1 - kit.ease(t, 1.2, 1.7); p.$('.t').style.opacity = out; p.$('.s').style.opacity = out;
    p.$('.v').style.opacity = 0;
  } } };
