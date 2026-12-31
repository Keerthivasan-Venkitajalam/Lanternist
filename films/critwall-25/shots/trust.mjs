export default { enter: 'dissolve', page: {
  html: '<h2 class="t fixed" data-word="0"></h2><p class="s fixed" style="top:180px;width:1400px" data-word="1"></p><p class="v fixed" data-voice></p>', css: `.l{} .t{position:absolute;left:100px;top:58px;width:1720px;margin:0;font-size:92px;line-height:1.05;color:var(--ink)} .v{position:absolute;left:300px;right:300px;bottom:40px;margin:0;text-align:center;font-size:38px;color:var(--ink)} .s{position:absolute;left:100px;top:640px;margin:0;width:560px;font-size:36px;color:#0b0c0e;font-weight:700} h2.t.l{top:230px;width:600px;font-size:104px;line-height:1.08} .c{position:absolute;right:100px;top:80px;bottom:auto !important;bottom:120px;margin:0;font-size:40px;color:var(--ink)}`,
  views: (w, kit) => [[0, kit.see([-9.0, 1.7, 0], { wide: 5.0, yaw: 9, pitch: 6, lift: -0.03 })], [6, kit.see([-9.0, 1.7, 0], { wide: 4.6, yaw: -5, pitch: 4, lift: -0.03 })]],
  play(t, p, w, kit) {
    w.opinions.forEach((o) => { o.visible = false; }); w.measured.forEach((o) => { o.visible = false; }); w.ring.forEach((r) => { r.visible = false; }); w.swatch.visible = false; w.done.visible = false; w.pad.visible = false; w.slips.forEach((o) => { o.visible = false; });
    w.ours.position.z = 0.03 + 0.5 * (1 - kit.drop(t, 0.6, 0.35, 0.06)); w.theirs.visible = t > 4.9; w.theirs.position.z = 0.03 + 0.5 * (1 - kit.drop(t, 5.0, 0.35, 0.06));
  } } };
