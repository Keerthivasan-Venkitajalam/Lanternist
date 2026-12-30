const cards = [["Germany", "XRechnung", "#f0c75e", ["RE-2026-1001", "838.31", "EUR"], "KoSIT rules"], ["France", "Factur-X", "#7db8ff", ["FX-2026-0001", "838.31", "EUR"], "Mustang"], ["Croatia", "eRačun", "#ff9bb0", ["14-P1-1", "812.45", "EUR"], "Tax Admin validators"], ["Romania", "CIUS-RO", "#b79bff", ["FCJ-2026-0153", "9392.45", "RON"], "ANAF Schematron"], ["Poland", "KSeF FA(3)", "#ff9f5a", ["FV/2026/10/0042", "5074.80", "PLN"], "Ministry schema"], ["Belgium", "Peppol BIS", "#58d68d", ["INV-2026-0042", "2468.56", "EUR"], "CEN + Peppol rules"]];
// The till, built once: every scene uses the same one.
export default async (kit) => {
  const H = 130;
  const strip = () => '<i></i><i></i>';
  const drum = (i) => `<span class="drum d${i}"><span class="strip">${strip()}</span></span>`;
  const keys = Array.from({ length: 18 }, (_, i) => `<b class="key${i % 6 === 5 ? ' red' : ''}"></b>`).join('');
  const till = (cls = '') => `<div class="till ${cls}">
    <div class="stub"><span></span><span></span></div>
    <div class="bell"><em></em></div>
    <div class="head"><div class="win"><u>€</u>${drum(0)}<s>,</s>${drum(1)}${drum(2)}${drum(3)}<s>.</s>${drum(4)}${drum(5)}</div></div>
    <div class="slot"></div>
    <div class="deck">${keys}</div>
    <div class="crank"><em></em></div>
    <div class="drawer"><em></em></div>
    <div class="foot"></div>
  </div>`;
  // Rolls the drums from a spin to the digits of `to`; k 0..1. k < 0 leaves them blank.
  const roll = (p, sel, to, k) => {
    const d = String(to).replace(/\D/g, '');
    p.all(`${sel} .drum`).forEach((el, i) => {
      const s = el.querySelector('.strip');
      const q = Math.min(1, Math.max(0, k * 1.35 - i * 0.07));
      const e = 1 - Math.pow(1 - q, 3);
      const v = Number(d[i]) + 20 * e;
      const f = v - Math.floor(v), now = Math.floor(v + 1e-6) % 10;
      // only the two figures the window can hold
      s.children[0].textContent = k < 0 ? '' : now;
      s.children[1].textContent = k < 0 || f < 0.02 ? '' : (now + 1) % 10;
      s.style.transform = `translateY(${f < 0.02 ? 0 : -f * H}px)`;
    });
  };
  const css = `
  .stage{background:var(--counter);color:var(--slip);font-family:var(--body)}
  .till{position:absolute;width:900px;height:700px}
  .till>*{position:absolute;box-sizing:border-box}
  .stub{left:110px;top:0;width:230px;height:84px;background:var(--slip);clip-path:polygon(0 12%,8% 0,17% 12%,25% 0,33% 12%,42% 0,50% 12%,58% 0,67% 12%,75% 0,83% 12%,92% 0,100% 12%,100% 100%,0 100%)}
  .stub span{display:block;margin:28px 24px 0;height:6px;background:#9aa49c}.stub span+span{margin-top:14px;width:120px}
  .bell{right:82px;top:6px;width:130px;height:78px;border-radius:66px 66px 8px 8px;background:radial-gradient(circle at 35% 30%,#fff0c4,#d2a94f 45%,#6d5220)}
  .bell em{position:absolute;left:54px;top:-16px;width:22px;height:22px;border-radius:50%;background:#d2a94f}
  .head{left:40px;top:80px;width:820px;height:230px;border-radius:34px 34px 8px 8px;background:linear-gradient(165deg,#f3d78d,#d2a94f 30%,#8a6a2c 75%,#c49a45);box-shadow:0 26px 60px #0008, inset 0 3px 0 #fff6}
  .win{position:absolute;left:30px;right:30px;top:34px;height:162px;border-radius:14px;background:#07110c;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:inset 0 10px 26px #000, 0 0 0 4px #6d5220}
  .win u,.win s{text-decoration:none;font:750 92px/1 var(--head);color:#d2a94f}.win s{align-self:flex-end;margin-bottom:22px;width:22px;text-align:center}
  .drum{display:inline-block;width:88px;height:${H}px;overflow:hidden;border-radius:10px;background:#f3f4ee;position:relative}
  .drum.d4{transform:rotate(1.8deg) translateY(3px)}
  .drum:after{content:'';position:absolute;inset:0;background:linear-gradient(#0005,#0000 24%,#fff2 46%,#0000 76%,#0005)}
  .strip{display:block;font:750 112px/${H}px var(--head);color:#10180f;text-align:center}.strip i{display:block;height:${H}px;font-style:normal}
  .slot{left:250px;top:310px;width:400px;height:16px;background:#050a07;border-radius:8px}
  .deck{left:70px;top:330px;width:760px;height:210px;padding:26px 40px;background:linear-gradient(#5d4620,#a7823a);clip-path:polygon(5% 0,95% 0,100% 100%,0 100%);display:grid;grid-template-columns:repeat(6,1fr);gap:14px;justify-items:center}
  .key{width:66px;height:46px;border-radius:50%;background:radial-gradient(circle at 40% 30%,#fff,#d9dccf 60%,#777b6c);box-shadow:0 8px 0 #2c210d}
  .key.red{background:radial-gradient(circle at 40% 30%,#ffd0c6,#ff6a4d 60%,#8d2d1c)}
  .crank{left:866px;top:340px;width:20px;height:130px;background:#d2a94f;border-radius:10px}.crank em{position:absolute;left:-8px;top:112px;width:56px;height:36px;border-radius:18px;background:radial-gradient(circle at 35% 30%,#555,#111)}
  .drawer{left:22px;top:540px;width:856px;height:130px;border-radius:10px;background:linear-gradient(#e6c678,#b48a38 18%,#7a5c24);box-shadow:0 14px 0 #3b2c10, inset 0 3px 0 #fff7}
  .drawer em{position:absolute;left:390px;top:46px;width:76px;height:34px;border-radius:18px;background:radial-gradient(circle at 40% 30%,#fff0c4,#8a6a2c)}
  .foot{left:50px;top:682px;width:800px;height:18px;background:#1c140a;border-radius:0 0 14px 14px}
  [data-voice]{position:absolute;left:160px;right:160px;bottom:46px;text-align:center;font-size:40px;margin:0}
  .small{font-size:26px;color:var(--quiet)}
  .paper{position:absolute;background:var(--slip);color:#12201a;padding:44px 52px;box-shadow:0 30px 70px #000a;box-sizing:border-box}
  .paper h3{font:750 54px/1.1 var(--head);margin:0 0 6px}.paper .r{display:flex;justify-content:space-between;gap:30px;font-size:34px;padding:16px 0;border-bottom:2px solid #d5d9ce}
  .paper .tot{display:flex;justify-content:space-between;align-items:baseline;margin-top:24px;font:750 40px var(--head)}.paper .tot b{font-size:96px}
  `;
  const lines = `<div class="r"><span>Brand identity workshop</span><span>2 × €950.00 · 21 %</span></div><div class="r"><span>Design books</span><span>4 × €39.99 · 6 %</span></div>`;
    // the glass case the till stands in, with its corner posts and the knob of the bell
  const glass = () => [
    { box: [900, 690, 140], at: [0, 0, -70] },
    { box: [960, 28, 180], at: [0, 362, -70] },
    { rod: [[-450, -345, 0], [-450, 345, 0]], thick: 10 },
    { rod: [[450, -345, 0], [450, 345, 0]], thick: 10 },
    { rod: [[-450, -345, 0], [450, -345, 0]], thick: 10 },
    { lathe: [[4, -420], [14, -412], [40, -394], [52, -358], [70, -346]], at: [300, 0, 0] },
  ];
  return { till, roll, css, lines, cards, glass };
};
