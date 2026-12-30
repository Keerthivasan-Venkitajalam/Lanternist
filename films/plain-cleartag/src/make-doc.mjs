// The demo document: an invented town's water notice, printed by Chrome as an UNTAGGED PDF.
// Its blocks are placed by position and written in a scrambled order, as design tools often do.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, FILM } from './lib.mjs';

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });

// A small street map, drawn as a picture.
await page.setContent('<canvas id="c" width="720" height="460"></canvas>');
const map = await page.evaluate(() => {
  const g = document.getElementById('c').getContext('2d');
  g.fillStyle = '#e8eee6'; g.fillRect(0, 0, 720, 460);
  g.fillStyle = '#b9d4e8'; g.beginPath(); g.moveTo(560, 0); g.bezierCurveTo(500, 150, 700, 280, 600, 460); g.lineTo(660, 460); g.bezierCurveTo(760, 280, 570, 150, 640, 0); g.fill();
  g.strokeStyle = '#fff'; g.lineCap = 'round';
  const road = (w, pts) => { g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  road(30, [[0, 110], [720, 90]]); road(30, [[0, 250], [720, 262]]); road(30, [[0, 385], [720, 370]]);
  road(22, [[130, 0], [150, 460]]); road(22, [[360, 0], [345, 460]]);
  g.strokeStyle = '#d9534f'; road(14, [[150, 110], [352, 101]]); road(14, [[145, 254], [351, 257]]); road(14, [[352, 101], [351, 257]]);
  g.fillStyle = '#33414d'; g.font = '600 24px Segoe UI';
  g.fillText('Juniper Street', 172, 76); g.fillText('Mill Lane', 185, 230); g.fillText('Orchard Road', 390, 350);
  return document.getElementById('c').toDataURL('image/png');
});

const at = (x, y, w, html) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px">${html}</div>`;
const cell = (x, y, t, b) => `<div style="position:absolute;left:${x}px;top:${y}px;font-size:16px;white-space:nowrap;${b ? 'font-weight:700' : ''}">${t}</div>`;
const rows = [['Street', 'Day', 'Water off', 'Back on'], ['Juniper Street', 'Tuesday 12', '9:00', '15:00'], ['Mill Lane', 'Tuesday 12', '9:00', '15:00'], ['Orchard Road', 'Thursday 14', '8:00', '12:00']];
const xs = [72, 300, 480, 620];
let table = '';
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) table += cell(xs[c], 368 + r * 36, rows[r][c], r === 0);
let rules = '';
for (let r = 0; r < 5; r++) rules += `<div style="position:absolute;left:72px;top:${358 + r * 36}px;width:672px;height:${r === 1 ? 2 : 1}px;background:${r === 1 ? '#16324a' : '#c9d1d8'}"></div>`;

const parts = {
  foot: at(72, 996, 672, `<div style="font-size:12px;color:#66737d">Alder Creek Water District &nbsp;·&nbsp; 40 Weir Street &nbsp;·&nbsp; Notice 2027-03</div>`),
  list: ['Fill a jug for drinking.', 'Keep medicine that needs water close by.', 'Leave your taps closed.', 'Run the cold tap afterwards until it is clear.'].map((t, i) => cell(76, 582 + i * 28, '•') + cell(94, 582 + i * 28, t)).join(''),
  h2b: at(72, 536, 330, `<h2>Before it starts</h2>`),
  fig: at(428, 540, 316, `<img src="${map}" style="width:316px;border-radius:6px">`),
  table: rules + table,
  help: at(72, 800, 672, `<p>If someone in your home depends on water for medical care, call us on <b>555&#8209;0142</b> before Monday. We will deliver water to your door.</p>`),
  h2c: at(72, 758, 672, `<h2>If you need water</h2>`),
  h2a: at(72, 310, 672, `<h2>When your water will be off</h2>`),
  intro: at(72, 204, 640, `<p>Crews are replacing the main under three streets. If you live on one of them, your taps will run dry for several hours.</p>`),
  title: at(72, 108, 672, `<h1>Your water will be off</h1>`),
};
const body = ['foot', 'list', 'help', 'table', 'fig', 'intro', 'title', 'h2b', 'h2c', 'h2a'].map((k) => parts[k]).join('');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Water notice</title><style>
@page{size:8.5in 11in;margin:0} html,body{font-kerning:none;font-variant-ligatures:none;text-rendering:geometricPrecision;margin:0;width:816px;height:1055px;overflow:hidden;background:#fff;color:#16222c;font-family:'Segoe UI';-webkit-print-color-adjust:exact}
h1{font:700 52px/1.1 Georgia;margin:0;color:#10263a} h2{font:700 24px Georgia;margin:0;color:#16324a}
p{font-size:17px;line-height:1.55;margin:0}
.band{position:absolute;left:0;top:0;width:816px;height:14px;background:#1d6f8f}
</style></head><body><div class="band"></div>${body}</body></html>`;
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
writeFileSync(join(FILM, 'assets', 'notice.pdf'), await page.pdf({ width: '8.5in', height: '11in', printBackground: true, tagged: false }));
await page.setViewportSize({ width: 816, height: 1056 });
const hi = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
await hi.setContent(html);
await hi.screenshot({ path: join(FILM, 'assets', 'page.png') });
await browser.close();
console.log('ok');
