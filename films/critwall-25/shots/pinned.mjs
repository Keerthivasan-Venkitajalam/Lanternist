export default { page: {
  html: '<div class="dip"></div><h2 class="t l fixed" data-word="0"></h2><p class="s fixed" data-word="1"></p>', css: `.l{} .dip{position:absolute;inset:0;background:#8d7153;opacity:0;pointer-events:none} .t{position:absolute;left:100px;top:58px;width:1720px;margin:0;font-size:92px;line-height:1.05;color:var(--ink)} .v{position:absolute;left:300px;right:300px;bottom:40px;margin:0;text-align:center;font-size:38px;color:var(--ink)} .s{position:absolute;left:100px;top:640px;margin:0;width:560px;font-size:36px;color:#0b0c0e;font-weight:700} h2.t.l{top:230px;width:600px;font-size:104px;line-height:1.08} .c{position:absolute;right:100px;top:80px;bottom:auto !important;bottom:120px;margin:0;font-size:40px;color:var(--ink)}`,
  views: (w, kit) => [[0, kit.see([0, 1.66, 0], { wide: 3.7, yaw: -7, pitch: 5, side: 0.2 })], [1.7, kit.see([0, 1.66, 0], { wide: 3.6, yaw: -5, pitch: 4, side: 0.2 })], [3.8, kit.see([-0.42, 1.87, 0], { wide: 1.15, yaw: 3, pitch: 2, side: 0.02, lift: 0.04 })]],
  play(t, p, w, kit) {
    p.$('.dip').style.opacity = 0.92 * kit.ease(t, 3.4, 5.35);
    w.opinions.forEach((o) => { o.visible = false; }); w.measured.forEach((o) => { o.visible = false; }); w.ring.forEach((r) => { r.visible = false; }); w.swatch.visible = false; w.done.visible = false; w.pad.visible = false; w.slips.forEach((o) => { o.visible = false; });
    const out = 1 - kit.ease(t, 1.9, 2.3); p.$('.t').style.opacity = out; p.$('.s').style.opacity = out * kit.ease(t, 0.3, 0.6);
  } } };
