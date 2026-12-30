export default { page: {
  html: '<div style="position:absolute;left:100px;top:150px;width:880px;color:var(--ink)"><svg class="logo" viewBox="0 0 32 32" style="width:170px;height:170px;display:block"><rect width="32" height="32" rx="8" fill="#128a4b"/><path d="M9 6.5h10l4.5 4.5v14.5H9z" fill="#fff"/><path d="m12.5 17.6 2.7 2.7 5-5.4" fill="none" stroke="#128a4b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg><h1 class="display" data-word="0" style="margin:40px 0 0"></h1><p class="line" data-word="1" style="margin:20px 0 0;font-size:50px"></p><p class="code" data-word="2" style="margin:40px 0 0;font-size:28px;color:#000"></p></div><p data-voice class="voice" style="bottom:80px"></p>', css: (w) => w.css,
  views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.6, yaw: -8, pitch: 60, side: 0.25 })], [5, kit.see(w.hero, { fill: 0.56, yaw: 0, pitch: 58, side: 0.26 })]],
  play(t, p, w, kit) {
    w.label.visible = true; w.sheets.empty.visible = false; w.sheets.full.visible = true;
    p.arrive(t, '.logo', 2.8, { y: 24 });
  },
} };
