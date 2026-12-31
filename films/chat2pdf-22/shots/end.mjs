export default { page: {
  html: '<div class="fixed" style="position:absolute;left:100px;top:330px;width:760px;display:flex;flex-direction:column;gap:30px"><h1 class="display" style="margin:0" data-word="0"></h1><p class="line" style="margin:0;font-size:40px" data-word="1"></p><p class="code" style="margin:0;font-size:28px" data-word="2"></p></div><p class="voice fixed" style="left:100px;width:640px;bottom:auto;top:800px;text-align:left" data-voice></p>',
  css: (w) => w.css,
  views: (w, kit) => [[0, kit.see([0.3, 0, 0.75], { wide: 2.4, yaw: 3, pitch: 76 })], [0.8, kit.see([0.3, 0, 0.75], { wide: 2.4, yaw: 3, pitch: 76 })], [6.2, kit.see([-1.6, 0.35, 0.1], { wide: 4.8, yaw: -7, pitch: 26, side: 0.23 })]],
  play(t, p, w, kit) {
    w.out.visible = true; w.out.position.set(kit.mix(0.3, -1.55, kit.ease(t, 1.2, 5.4)), 0, 0.75);
    w.lamp.position.x = -40; w.pencil.position.x = -40;
  },
} };
