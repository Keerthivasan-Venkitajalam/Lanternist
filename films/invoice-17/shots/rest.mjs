// The first picture again, the sum now right, then the name.
export default { page: {
  html: '<div class="end fixed"><svg viewBox="0 0 32 32" width="150" height="150"><rect width="32" height="32" rx="8" fill="#128a4b"/><path d="M9 6.5h10l4.5 4.5v14.5H9z" fill="#fff"/><path d="M19 6.5V11h4.5z" fill="#b9dcc8"/><path d="m12.5 17.6 2.7 2.7 5-5.4" fill="none" stroke="#128a4b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg><h1 class="display" data-word="0"></h1><p class="line" data-word="1"></p><p class="code" data-word="2"></p></div><p data-voice class="v"></p>', css: (w) => w.css + ' .end{position:absolute;left:100px;top:190px;width:1100px;color:var(--ink);text-shadow:0 3px 24px rgba(0,0,0,.9)} .end h1{margin:28px 0 8px;font-size:150px} .end p{margin:14px 0} .end .code{font-size:34px;color:var(--ink);white-space:nowrap}',
  views: (w, kit) => [[0, kit.see(w.hero, { wide: 3.0, yaw: -10, pitch: 46, side: 0.3 })], [8.7, kit.see(w.hero, { wide: 3.4, yaw: -16, pitch: 40, side: 0.3 })]],
  play(t, p, w, kit) {
    w.show('right');
    p.room(t, this.views(w, kit), { light: { from: 'studio', exposure: 0.85 - 0.15 * kit.ease(t, 3, 4) } });
  },
} };
