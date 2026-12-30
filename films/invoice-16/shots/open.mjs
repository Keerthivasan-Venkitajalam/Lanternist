export default { page: {
  html: (w) => `<h2 class="title fixed t" data-word="0"></h2>${w.invoice('2,486.56')}<p class="small fixed s" data-word="1"></p>`,
  css: (w) => `${w.css} .inv{left:580px;top:130px} #inv-total{background:var(--claim);color:#170e08} .t{position:absolute;left:0;right:0;bottom:44px;text-align:center} .s{position:absolute;left:0;right:0;top:30px;text-align:center;color:var(--quiet)}`,
  play(t, p, w, kit) {
    // the paper lies on the table, leaning, and its lines rise off it one by one
    p.camera(t, [[0, { at: '#inv', fill: 0.68, lift: -0.07, nod: 34, yaw: -16 }], [3.4, { at: '#inv', fill: 0.68, lift: -0.07, nod: 16, yaw: -8 }], [8.4, { at: '#inv', fill: 0.72, lift: -0.08, nod: 0, yaw: 0 }]]);
    p.lift('.row', kit.ease(t, 1, 3) - kit.ease(t, 5.6, 6.8), { high: 70, step: 22 });
    p.light(t, [[0, {}], [3, { at: '#inv', dim: 0.3 }], [7.4, { at: '.total', dim: 0.55 }]]);
  },
} };
