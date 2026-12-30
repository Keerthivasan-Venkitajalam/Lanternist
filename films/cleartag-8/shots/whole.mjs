// One window, five states. Checks and fixes are the real output on the letter (film/research/fix.txt); the scan and the folder are the project's own screenshots of its sample files.
const FAILED = ['Document is tagged', 'Marked as a tagged PDF', 'Document has a title', 'XMP metadata stream', 'Window shows the title, not the file name', 'Document language is set', 'Fonts are embedded'];
const AT = [0, 3.5, 6.9, 10.6, 13.3];
export default { page: {
  html: (w) => `<div class="win sheet" data-hero>
    <div class="st s0"><img class="scan" src="assets/scan.jpg"><i class="cover"></i></div>
    <div class="st s1">${w.letter('mini')}<div class="pane"><h4>7 failed checks</h4><ul>${FAILED.map((f) => `<li>✗ ${f}</li>`).join('')}</ul></div></div>
    <div class="st s2">${w.letter('mini')}<div class="pane"><h4>7 → 1</h4><p class="k">Title</p><p class="v">Your operation: Tuesday 12 January</p><p class="k">Language</p><p class="v">en</p><p class="k">Still failing</p><p class="v bad">Fonts are embedded</p></div></div>
    <div class="st s3"><img class="batch" src="assets/batch.jpg"></div>
    <div class="st s4">${w.letter('mini')}<div class="pane"><h4>No uploads</h4><p class="v">Read and changed in memory, on your computer.</p><p class="k">Alt text</p><p class="v">A person writes it.</p></div></div>
  </div>
  <div class="side fixed" style="left:1290px;width:560px;top:330px">${[0, 1, 2, 3, 4].map((i) => `<h2 class="title w${i}" data-word="${i}"></h2>`).join('')}<p data-voice></p></div>`,
  css: (w) => `${w.css} .stage{background:#33240f} .win{position:absolute;left:60px;top:90px;width:1180px;height:900px;background:#0d2429;border:14px solid #c9d3d4;border-radius:26px;overflow:hidden} .st{position:absolute;inset:0;opacity:0} .mini{left:30px;top:24px;transform:scale(.84);transform-origin:0 0} .mini .num{display:none} .pane{position:absolute;left:860px;top:30px;width:280px;color:#fff} .pane h4{font:750 54px/1.1 var(--head);margin:0 0 24px} .pane ul{list-style:none;padding:0;margin:0} .pane li{font-size:30px;line-height:1.25;margin:0 0 16px;color:#ffb4a4} .k{font:500 28px var(--code);color:var(--mist);margin:26px 0 4px} .v{font-size:34px;line-height:1.25;margin:0} .v.bad{color:#ffb4a4} .s0 img{position:absolute;height:872px;left:-20px;top:-76px;width:1578px} .s0 .cover{display:none} .s3 img{position:absolute;width:2150px;left:-330px;top:40px} h2.title{position:absolute;top:0;font-size:64px;line-height:1.1;margin:0;width:560px} [data-voice]{position:absolute;top:250px;width:560px}`,
  play(t, p, w, kit) {
    AT.forEach((a, i) => {
      const k = (i ? kit.ease(t, a, a + 0.2) : 1) * (i < 4 ? 1 - kit.ease(t, AT[i + 1] - 0.2, AT[i + 1]) : 1);
      p.$('.s' + i).style.opacity = k;
    });
    p.all('.s1 li').forEach((e, i) => { e.style.opacity = kit.ease(t, 3.8 + i * 0.23, 4.05 + i * 0.23); });
    p.camera(t, [[0, {}]]);
    p.light(t, [[0, {}], [13.2, { at: '.win', dim: 0.05 }]]);
  },
} };
