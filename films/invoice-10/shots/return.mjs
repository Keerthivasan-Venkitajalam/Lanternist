export default { page: {
  html: (w) => `${w.sheet(['6','8'])}<h1 class="name" data-word="0"></h1><p class="tag" data-word="1"></p><p class="addr" data-word="2"></p><p class="voice fixed" data-voice></p>`,
  css: (w) => w.css + `.inv{left:110px;top:100px}.total{color:var(--worked)}
.name{position:absolute;left:1070px;top:300px;margin:0;font:700 128px var(--head)}.tag{position:absolute;left:1084px;top:490px;margin:0;font:450 48px var(--body);color:#7fe8b8;width:760px}
.addr{position:absolute;left:1086px;top:640px;margin:0;font:450 25px var(--code);color:#d3dbec;white-space:nowrap}.voice{left:1084px;right:60px;bottom:140px;padding:0;text-align:left}`,
  play(t, p, w, kit) { p.camera(t, [[0, { nod: 14, yaw: -16 }], [2.6, {}]]); p.mark('.total', kit.ease(t, 0.8, 1.6), { kind: 'under', colour: '#12784c' }); },
}};
