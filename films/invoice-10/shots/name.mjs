export default { page: {
  html: (w) => `<h2 class="ttl" data-word="0"></h2>
<div class="typed">${w.sheet(['8','6'])}</div>
<div class="json glass"><p class="cap">From the data sent: the two lines</p><pre>{ "quantity": 2,
  "unitPrice": 950 }

{ "quantity": 4,
  "unitPrice": 39.99 }</pre><p class="no">no total in it</p></div><p class="voice fixed" data-voice></p>`,
  css: (w) => w.css + `.ttl{left:0;right:0;top:66px;text-align:center;font-size:90px}.typed .inv{left:70px;top:190px;scale:.88;transform-origin:0 0}
.json{position:absolute;left:830px;top:220px;width:1040px;height:680px;padding:36px 46px;box-sizing:border-box;--c:#55d39a}
.json pre{font:450 56px/1.45 var(--code);margin:14px 0;color:var(--ink)}.cap{margin:0;font-size:28px;color:var(--quiet)}.no{margin:8px 0 0;font:700 40px var(--head);color:var(--accent)}`,
  play(t, p, w, kit) {
    p.become(t, '.typed .inv', '.json', 0.25, { seconds: 1.0 });
  },
}};
