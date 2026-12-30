export default { page: {
  html: (w) => `${w.sheet(['8','6'])}<h2 class="ttl" data-word="0"></h2><p class="small note" data-word="1"></p><p class="voice fixed" data-voice></p>`,
  css: (w) => w.css + `.inv{left:880px;top:30px}.ttl{left:110px;top:250px;width:700px;font-size:96px}.note{position:absolute;left:110px;top:640px;margin:0;font-size:28px;color:var(--quiet)}`,
  play(t, p, w, kit) { p.camera(t, [[0, {}], [5, { at: '.pay', fill: 0.55 }]]); p.light(t, [[0, {}], [1.2, { at: '.inv', dim: 0.3 }], [4.6, { at: '.pay', dim: 0.4 }]]); },
}};
