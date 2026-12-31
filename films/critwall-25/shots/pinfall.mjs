export default { page: {
  html: '<h2 class="t fixed" data-word="0"></h2><p class="v fixed" data-voice></p>', css: `.l{} .t{position:absolute;left:100px;top:58px;width:1720px;margin:0;font-size:92px;line-height:1.05;color:var(--ink)} .v{position:absolute;left:300px;right:300px;bottom:40px;margin:0;text-align:center;font-size:38px;color:var(--ink)} .s{position:absolute;left:100px;top:640px;margin:0;width:560px;font-size:36px;color:#0b0c0e;font-weight:700} h2.t.l{top:230px;width:600px;font-size:104px;line-height:1.08} .c{position:absolute;right:100px;top:80px;bottom:auto !important;bottom:120px;margin:0;font-size:40px;color:var(--ink)}`,
  views: (w, kit) => [[0, kit.see([0, 1.75, 0], { wide: 5.6, yaw: 2, pitch: 0, lift: -0.12 })], [6.5, kit.see([0, 1.75, 0], { wide: 4.8, yaw: 0, pitch: 1, lift: -0.11 })], [10.4, kit.see([0.1, 1.6, 0], { wide: 4.6, yaw: -14, pitch: 4, lift: -0.04 })]],
  play(t, p, w, kit) {
    w.opinions.forEach((o) => { o.visible = false; }); w.measured.forEach((o) => { o.visible = false; }); w.ring.forEach((r) => { r.visible = false; }); w.swatch.visible = false; w.done.visible = false; w.pad.visible = false; w.slips.forEach((o) => { o.visible = false; });
    w.ring.forEach((r) => { r.visible = true; }); w.tag.visible = false;
    w.opinions.forEach((s, i) => { s.visible = true; const at = 1.6 + i * 0.95, shake = kit.pulse(t, at - 0.35, at), fall = kit.leave(t, at, at + 0.9), [x, y] = s.userData.home;
      s.position.set(x, y - fall * (y + 0.1) - 0.04 * shake, 0.03 + 0.35 * fall); s.rotation.z = kit.degrees(s.userData.turn + 14 * shake + (i % 2 ? 90 : -90) * fall); });
    w.measured.forEach((m, i) => { m.visible = true; m.scale.setScalar(1 + 0.16 * kit.pulse(t, 7.4 + i * 0.5, 8.2 + i * 0.5)); });
    p.$('.t').style.opacity = 1 - kit.ease(t, 9.0, 9.5);
    w.done.visible = t > 7.9; w.done.position.set(1.68, 1.02, 0.09); w.done.scale.setScalar(1 + 0.6 * (1 - kit.drop(t, 7.9, 0.25)));
  } } };
