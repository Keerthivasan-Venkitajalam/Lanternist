// A neutral chat window (not a copy of any site) holding the same conversation, block by block.
import { chromium } from '../../../kit3/node_modules/playwright-core/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const face = (fam, w, f) => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/ttf;base64,${readFileSync('fonts/' + f).toString('base64')})}`;
const fonts = face('Inter', 400, 'Inter-Regular.ttf') + face('Inter', 600, 'Inter-SemiBold.ttf') + face('Inter', 700, 'Inter-Bold.ttf') + face('Mono', 400, 'JetBrainsMono-Regular.ttf');
const svg = readFileSync('assets/diagram.svg', 'utf8');
const css = `${fonts}
body{margin:0;background:#1d2024;color:#e8eaed;font:400 19px/1.65 Inter}
#col{width:820px;padding:30px 40px}
.b{padding:8px 14px;width:792px;box-sizing:border-box;background:#1d2024}
.user{display:flex;justify-content:flex-end}.user span{background:#33373e;border-radius:22px;padding:12px 22px;max-width:600px}
h2{font-size:25px;margin:6px 0}p{margin:4px 0}
table{border-collapse:collapse;font-size:17px}td,th{border-bottom:1px solid #454a52;padding:6px 26px 6px 4px;text-align:left}
pre{margin:0;background:#0f1113;border-radius:12px;padding:16px 20px;font:400 16px/1.6 Mono;color:#dfe3ea}
.k{color:#ff7b9c}.f{color:#8fb4ff}.s{color:#8fe0a8}.c{color:#8a919c}.n{color:#ffc56b}
.dia{background:#fff;border-radius:12px;padding:14px 26px}.dia svg{width:100%!important;height:auto}
math{font-size:23px}`;
const B = [
  ['q', '<div class="user"><span>Why is the sunset red? Show me the maths, and something I can run.</span></div>'],
  ['h', '<h2>Blue light gets lost first</h2>'],
  ['p1', '<p>Air scatters short waves far more than long ones. Rayleigh found that the strength of scattering grows with the <b>fourth power</b> of frequency:</p>'],
  ['eq', '<div id="eq" style="text-align:center;padding:8px"></div>'],
  ['p2', '<p>So compare blue with red:</p>'],
  ['table', '<table><tr><th>Colour</th><th>Wavelength</th><th>Scattered</th></tr><tr><td>Blue</td><td>450 nm</td><td>4.4×</td></tr><tr><td>Green</td><td>530 nm</td><td>2.3×</td></tr><tr><td>Red</td><td>650 nm</td><td>1×</td></tr></table>'],
  ['code', `<pre><span class="k">def</span> <span class="f">scattering</span>(nm, red=<span class="n">650</span>):
    <span class="s">"""How much more than red light."""</span>
    <span class="k">return</span> (red / nm) ** <span class="n">4</span>

<span class="f">print</span>(<span class="f">round</span>(<span class="f">scattering</span>(<span class="n">450</span>), <span class="n">1</span>))  <span class="c"># 4.4</span></pre>`],
  ['dia', `<div class="dia">${svg}</div>`],
  ['p3', '<p>At sunset the light crosses about <b>38 times</b> more air than at noon, so the blue is gone before it arrives.</p>'],
  ['q2', '<div class="user"><span>Then why is the sky blue at noon?</span></div>'],
  ['p4', '<p>Same physics, seen from the side. The blue that leaves the sunbeam is <i>scattered into the sky</i>, and reaches your eyes from every direction.</p>'],
];
const br = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome Beta/Application/chrome.exe' });
const p = await br.newPage({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 2 });
await p.setContent(`<!doctype html><style>${css}</style><div id="col">${B.map(([id, h]) => `<div class="b" id="b-${id}">${h}</div>`).join('')}</div>`);
await p.addScriptTag({ path: '<home>/Downloads/Chat2pdf/node_modules/temml/dist/temml.min.js' });
await p.evaluate(async () => { temml.render(String.raw`I(\lambda) = I_0 \, \frac{8\pi^4 \alpha^2}{\lambda^4 R^2} \left(1 + \cos^2\theta\right)`, document.getElementById('eq'), { displayMode: true }); await document.fonts.ready; });
// positions first, all in page coordinates: taking screenshots scrolls the page
const out = await p.evaluate((ids) => Object.fromEntries(ids.map((id) => { const r = document.getElementById(id === 'col' ? 'col' : 'b-' + id).getBoundingClientRect(); return [id, { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }]; })), [...B.map(([id]) => id), 'col']);
for (const [id] of B) await p.locator(`#b-${id}`).screenshot({ path: `assets/chat-${id}.png` });
await p.locator('#col').screenshot({ path: 'assets/chat-col.png' });
writeFileSync('assets/chat.json', JSON.stringify(out));
console.log(out.col);
await br.close();
