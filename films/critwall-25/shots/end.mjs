export default { page: {
  html: '<div class="end"><img class="logo" src="assets/icon.svg"><h1 data-word="0"></h1><h3 data-word="1"></h3><p class="code" data-word="2"></p><p class="addr" data-word="3"></p></div>',
  css: `.end{position:absolute;left:100px;top:150px;width:900px;color:var(--ink)} .logo{width:150px;height:150px} .end h1{font:700 150px var(--head);margin:24px 0 0;line-height:1} .end h3{font:450 46px var(--body);margin:20px 0 70px} .end .code{font-size:38px;margin:0 0 24px;white-space:nowrap;color:#000;font-weight:700} .addr{font:800 32px var(--head);margin:0;white-space:nowrap;color:#000}`,
  views: (w, kit) => [[0, kit.see([0, 1.65, 0], { wide: 4.3, yaw: -8, pitch: 6, side: 0.25 })], [4, kit.see([0, 1.7, 0], { wide: 4.1, yaw: 0, pitch: 3, side: 0.22 })]],
  play(t, p, w, kit) {
    w.opinions.forEach((o) => { o.visible = false; }); w.measured.forEach((o) => { o.visible = false; }); w.ring.forEach((r) => { r.visible = false; }); w.swatch.visible = false; w.done.visible = false; w.pad.visible = false; w.slips.forEach((o) => { o.visible = false; });
    w.old.visible = false; w.fresh.visible = true;
    p.room(t, this.views(w, kit), { light: { from: 'studio', exposure: 1.35 } });
    w.pins[3].position.z = 0.12 * (1 - kit.drop(t, 0.5, 0.3, 0.05));
    p.arrive(t, '.logo', 0.4, { y: 24 });
  } } };
