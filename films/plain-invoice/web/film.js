// The film. Everything is a pure function of time: window.frame(t) draws the moment t.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const W = 1920, H = 1080;
const TL = await (await fetch('/tools/timeline.json')).json();
const DOCS = await (await fetch('/work/data.json')).json();
const LOG = await (await fetch('/work/ui/log.json')).json();
const C = TL.cue;

await Promise.all(['700 60px Tight', '400 30px Inter', '600 30px Inter', '30px Mono'].map((f) => document.fonts.load(f, 'Aéčł€')));

// ---------------------------------------------------------------- small maths
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const io = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
const out = (p) => 1 - (1 - p) ** 3;
const back = (p) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;
const win = (t, a, b, fi = 0.4, fo = 0.35) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
/** Camera keyframes [time, [x,y,z], [tx,ty,tz]] with eased, continuous motion. */
function track(keys, t) {
  let i = 0;
  while (i < keys.length - 1 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const p = a === b ? 0 : io(seg(t, a[0], b[0]));
  return [a[1].map((v, k) => lerp(v, b[1][k], p)), a[2].map((v, k) => lerp(v, b[2][k], p))];
}

// ---------------------------------------------------------------- canvas drawing
function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (draw) draw(g, w, h);
  return c;
}
function texture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}
function plane(c, width, opts = {}) {
  const h = (width * c.height) / c.width;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, h), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false, ...opts }));
  return m;
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function text(g, s, x, y, font, fill, align = 'left', spacing = 0) {
  g.font = font; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.letterSpacing = `${spacing}px`;
  g.fillText(s, x, y);
  g.letterSpacing = '0px';
}

// ---------------------------------------------------------------- the invoice on paper
const paperCanvas = canvas(1240, 1754, (g, w, h) => {
  g.fillStyle = '#eeece6'; g.fillRect(0, 0, w, h);
  const ink = '#16181d', mute = '#6a6b72';
  const L = 108, R = w - 108;
  text(g, 'Atelier Lumière BV', L, 170, '700 50px Tight', ink);
  ['Rue de la Loi 16', '1000 Brussel', 'Belgium'].forEach((s, i) => text(g, s, L, 222 + i * 38, '400 28px Inter', mute));
  text(g, 'Invoice', R, 170, '700 50px Tight', ink, 'right');
  text(g, 'INV-2026-0042', R, 222, '400 28px Inter', mute, 'right');
  text(g, 'Bill to', L, 420, '400 25px Inter', mute);
  text(g, 'Brouwerij De Kroon NV', L, 462, '600 30px Inter', ink);
  ['Grote Markt 1', '9000 Gent', 'Belgium', 'VAT BE0765432146'].forEach((s, i) => text(g, s, L, 502 + i * 38, '400 28px Inter', ink));
  [['Date', '28 Dec 2026'], ['Pay by', '27 Jan 2027'], ['Your reference', 'PO-77881']].forEach(([k, v], i) => {
    text(g, k, 700, 462 + i * 40, '400 28px Inter', mute); text(g, v, R, 462 + i * 40, '400 28px Inter', ink, 'right');
  });
  const cols = [L, 640, 800, 930, R];
  ['Description', 'Quantity', 'Price', 'VAT', 'Amount'].forEach((s, i) => text(g, s, cols[i], 760, '600 25px Inter', mute, i ? 'right' : 'left'));
  [['Brand identity workshop', '2 day', '€950.00', '21 %', '€1,900.00'], ['Design books', '4 piece', '€39.99', '6 %', '€159.96']].forEach((row, j) => {
    g.fillStyle = '#c9c7c0'; g.fillRect(L, 786 + j * 78, R - L, 2);
    row.forEach((s, i) => text(g, s, cols[i], 836 + j * 78, '400 29px Inter', ink, i ? 'right' : 'left'));
  });
  [['Total without VAT', '€2,059.96'], ['VAT 21 % on €1,900.00', '€399.00'], ['VAT 6 % on €159.96', '€9.60']].forEach(([k, v], i) => {
    text(g, k, 560, 1012 + i * 46, '400 28px Inter', mute); text(g, v, R, 1012 + i * 46, '400 28px Inter', ink, 'right');
  });
  g.fillStyle = ink; g.fillRect(560, 1140, R - 560, 4);
  text(g, 'To pay', 560, 1212, '700 44px Tight', ink);
  text(g, '€2,468.56', R, 1212, '700 52px Tight', ink, 'right');
  g.fillStyle = '#e2e0d9'; rr(g, L, 1320, R - L, 180, 18); g.fill();
  text(g, 'Account  BE68 5390 0754 7034', L + 36, 1384, '600 28px Inter', ink);
  text(g, 'Reference  INV-2026-0042', L + 36, 1428, '400 28px Inter', ink);
  text(g, 'Within 30 days', L + 36, 1472, '400 28px Inter', mute);
  text(g, 'Atelier Lumière BV · VAT BE0123456749', L, 1660, '400 24px Inter', mute);
});

// ---------------------------------------------------------------- the invoice as JSON
const JSON_LINES = `{
  "number": "INV-2026-0042",
  "issueDate": "2026-12-28",
  "currency": "EUR",
  "buyerReference": "PO-77881",
  "seller": { "name": "Atelier Lumière BV", "vatId": "BE0123456749" },
  "buyer":  { "name": "Brouwerij De Kroon NV", "vatId": "BE0765432146" },
  "lines": [
    { "name": "Brand identity workshop",
      "quantity": 2, "unitPrice": 950, "vat": { "rate": 21 } },
    { "name": "Design books",
      "quantity": 4, "unitPrice": 39.99, "vat": { "rate": 6 } }
  ]
}`.split('\n');
function jsonLine(g, line, x, y) {
  const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|([^"\d-]+|-)/g;
  let m;
  while ((m = re.exec(line))) {
    const s = m[1] ? m[1] + (m[2] || '') : m[0];
    g.fillStyle = m[1] ? (m[2] ? '#7fd4ff' : '#8df0b4') : m[3] ? '#ffc46b' : '#c9d1dc';
    g.fillText(s, x, y);
    x += g.measureText(s).width;
  }
}
const jsonCanvas = canvas(1800, 1100, (g) => {
  g.font = '40px Mono'; g.textBaseline = 'alphabetic';
  JSON_LINES.forEach((l, i) => jsonLine(g, l, 80, 110 + i * 66));
});

// ---------------------------------------------------------------- the six cards
const FORMATS = [
  { k: 'be', country: 'Belgium +', name: 'Peppol BIS Billing 3.0', sub: 'Netherlands · Nordics · Slovakia', check: 'UBL XSD · CEN · OpenPeppol rules', hue: '#ff6f6f' },
  { k: 'de', country: 'Germany', name: 'XRechnung 3.0', sub: 'UBL or CII', check: 'KoSIT XRechnung rules', hue: '#ffa152' },
  { k: 'fr', country: 'France', name: 'Factur-X 1.10', sub: 'PDF/A-3 with the data inside', check: 'Mustang · veraPDF · XSD', hue: '#ffd45e' },
  { k: 'hr', country: 'Croatia', name: 'eRačun', sub: 'HR CIUS 2025 · KPD codes', check: 'Tax Administration validators', hue: '#58e08c' },
  { k: 'ro', country: 'Romania', name: 'CIUS-RO 1.0.1', sub: 'RO e-Factura', check: 'ANAF Schematron', hue: '#52c4ff' },
  { k: 'pl', country: 'Poland', name: 'KSeF FA(3)', sub: 'with official QR codes', check: "Ministry of Finance schema", hue: '#b592ff' },
];
function xmlLines(xml) {
  return xml.replace(/ xmlns(:\w+)?="[^"]*"/g, '').split('\n').filter((l) => l.trim() && !l.startsWith('<?xml')).slice(0, 26);
}
function cardCanvas(f) {
  return canvas(900, 1260, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#171b24'); bg.addColorStop(1, '#0d1016');
    g.fillStyle = bg; rr(g, 4, 4, w - 8, h - 8, 40); g.fill();
    g.save(); g.clip();
    const glow = g.createRadialGradient(w / 2, -60, 10, w / 2, -60, 620);
    glow.addColorStop(0, f.hue + '66'); glow.addColorStop(1, f.hue + '00');
    g.fillStyle = glow; g.fillRect(0, 0, w, 600);
    g.fillStyle = f.hue; g.fillRect(0, 0, w, 14);
    g.restore();
    g.strokeStyle = '#ffffff24'; g.lineWidth = 3; rr(g, 4, 4, w - 8, h - 8, 40); g.stroke();
    text(g, f.country, 60, 160, '700 112px Tight', '#f3f1ea', 'left', -3);
    text(g, f.name, 62, 236, '600 50px Inter', f.hue);
    text(g, f.sub, 62, 292, '400 34px Inter', '#9aa1ad');
    g.fillStyle = '#05070a'; rr(g, 36, 340, w - 72, 790, 24); g.fill();
    g.save(); rr(g, 36, 340, w - 72, 790, 24); g.clip();
    g.font = '26px Mono'; g.textAlign = 'left';
    xmlLines(DOCS[f.k]).forEach((line, i) => {
      let x = 66; const y = 392 + i * 30.5;
      const indent = line.match(/^\s*/)[0].length;
      x += indent * 13;
      for (const part of line.trim().split(/(<[^>]*>)/).filter(Boolean)) {
        g.fillStyle = part.startsWith('<') ? '#77b9ee' : '#f0d9a0';
        g.fillText(part, x, y); x += g.measureText(part).width;
      }
    });
    const fade = g.createLinearGradient(0, 960, 0, 1130);
    fade.addColorStop(0, '#05070a00'); fade.addColorStop(1, '#05070a');
    g.fillStyle = fade; g.fillRect(0, 960, w, 180);
    g.restore();
    text(g, 'TESTED AGAINST', 62, 1176, '600 24px Inter', '#6f7784', 'left', 3);
    text(g, f.check, 62, 1222, '600 36px Inter', '#e8e6df');
  });
}
const stampCanvas = canvas(320, 320, (g) => {
  g.fillStyle = '#149a54'; g.beginPath(); g.arc(160, 160, 122, 0, 7); g.fill();
  g.strokeStyle = '#8df0b4'; g.lineWidth = 8; g.beginPath(); g.arc(160, 160, 146, 0, 7); g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 30; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(104, 164); g.lineTo(144, 204); g.lineTo(220, 122); g.stroke();
});
/** The product's own mark: the Studio favicon, drawn large. */
function drawIcon(g, s) {
  g.save(); g.scale(s / 32, s / 32);
  g.fillStyle = '#128a4b'; rr(g, 0, 0, 32, 32, 8); g.fill();
  g.fillStyle = '#fff'; g.fill(new Path2D('M9 6.5h10l4.5 4.5v14.5H9z'));
  g.strokeStyle = '#128a4b'; g.lineWidth = 2.3; g.lineCap = 'round'; g.lineJoin = 'round';
  g.stroke(new Path2D('m12.5 17.6 2.7 2.7 5-5.4'));
  g.restore();
}
const iconCanvas = canvas(640, 640, (g) => drawIcon(g, 640));

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 100);
const scene = new THREE.Scene();
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.55, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const lens = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uAb: { value: 0.0012 }, uFlash: { value: new THREE.Vector4(0, 0, 0, 0) } },
  vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uAb; uniform vec4 uFlash; varying vec2 v;
    void main(){ vec2 d=v-.5; float r=dot(d,d);
      vec3 c=vec3(texture2D(tDiffuse,v-d*uAb*r*6.).r, texture2D(tDiffuse,v).g, texture2D(tDiffuse,v+d*uAb*r*6.).b);
      c*=1.-r*.55; c+=uFlash.rgb*uFlash.a*(0.35+r*1.3); gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(lens);

// ---------------------------------------------------------------- backdrop and dust
const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { uCol: { value: new THREE.Color() }, uPos: { value: new THREE.Vector2(0.5, 0.6) }, uT: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform vec3 uCol; uniform vec2 uPos; uniform float uT; varying vec2 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){ vec2 p=(v-uPos)*vec2(1.78,1.); float g=exp(-dot(p,p)*2.1);
      vec3 c=vec3(.0022,.0031,.0055)+uCol*g;
      c+=(h(v*vec2(1920.,1080.))-.5)*.0016;
      gl_FragColor=vec4(max(c,0.),1.); }`,
}));
backdrop.frustumCulled = false; backdrop.renderOrder = -10;
scene.add(backdrop);

const dustGeo = new THREE.BufferGeometry();
{
  const p = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) p.set([(rnd() - 0.5) * 22, (rnd() - 0.5) * 12, (rnd() - 0.5) * 12 - 1], i * 3);
  dustGeo.setAttribute('position', new THREE.BufferAttribute(p, 3));
}
const dot = canvas(64, 64, (g) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  r.addColorStop(0, '#fff'); r.addColorStop(0.35, '#ffffffaa'); r.addColorStop(1, '#fff0');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: texture(dot), size: 0.035, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
scene.add(dust);

// ---------------------------------------------------------------- paper
const PW = 2.3, PH = (PW * 1754) / 1240;
const paperMat = new THREE.ShaderMaterial({
  side: THREE.DoubleSide, transparent: true,
  uniforms: { map: { value: texture(paperCanvas) }, uT: { value: 0 }, uCurl: { value: 1 }, uOp: { value: 1 }, uInk: { value: 1 }, uSweep: { value: -1 } },
  vertexShader: `uniform float uT,uCurl; varying vec2 v; varying vec3 n;
    float f(vec2 q){ return uCurl*(.07*sin(q.x*1.9+uT*.9)+.05*sin(q.y*1.6-uT*.7)+.045*q.x*q.x*q.y*.5); }
    void main(){ v=uv; vec3 p=position; p.z+=f(p.xy);
      float e=.02; n=normalize(vec3(-(f(p.xy+vec2(e,0))-f(p.xy-vec2(e,0)))/(2.*e), -(f(p.xy+vec2(0,e))-f(p.xy-vec2(0,e)))/(2.*e),1.));
      n=normalMatrix*n; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  fragmentShader: `uniform sampler2D map; uniform float uOp,uInk,uSweep; varying vec2 v; varying vec3 n;
    void main(){ vec4 t=texture2D(map,v); vec3 N=normalize(n); if(!gl_FrontFacing) N=-N;
      float l=.34+.66*max(dot(N,normalize(vec3(-.45,.55,.72))),0.);
      float spot=1.06-.55*distance(v,vec2(.3,.85));
      vec3 paper=vec3(.855,.838,.791);
      vec3 c=mix(paper,t.rgb,uInk)*l*spot;
      float s=exp(-pow((v.x+v.y*.5)-uSweep,2.)*40.); c+=s*.12;
      gl_FragColor=vec4(c,uOp); }`,
});
const paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH, 60, 80), paperMat);
scene.add(paper);
const shadow = plane(canvas(256, 256, (g) => {
  g.filter = 'blur(28px)'; g.fillStyle = '#000'; g.fillRect(60, 60, 136, 136);
}), 3.8);
shadow.material.opacity = 0.75; shadow.renderOrder = -5;
scene.add(shadow);

// ---------------------------------------------------------------- ink that lifts off
function sample(c, test, n) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const hit = [];
  for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) {
    const i = (y * c.width + x) * 4;
    if (test(d[i], d[i + 1], d[i + 2], d[i + 3])) hit.push([x / c.width, 1 - y / c.height, d[i] / 255, d[i + 1] / 255, d[i + 2] / 255]);
  }
  return Array.from({ length: n }, () => hit[Math.floor(rnd() * hit.length)]);
}
const N = 90000;
const JW = 5.2, JH = (JW * 1100) / 1800;
const from = sample(paperCanvas, (r, g, b) => r + g + b < 390, N);
const to = sample(jsonCanvas, (r, g, b, a) => a > 140, N);
// Keep neighbours together so the flight reads as ink flowing, not static.
from.sort((a, b) => b[1] - a[1] + (a[0] - b[0]) * 0.3);
to.sort((a, b) => b[1] - a[1] + (a[0] - b[0]) * 0.3);
const HUES = FORMATS.map((f) => new THREE.Color(f.hue));
const CLOUD = [[-2.9, 1.3], [0, 1.65], [2.9, 1.3], [-2.9, -0.45], [0, -0.75], [2.9, -0.45]];
const inkGeo = new THREE.BufferGeometry();
{
  const a = new Float32Array(N * 3), m = new Float32Array(N * 3), b = new Float32Array(N * 3), cm = new Float32Array(N * 3), cb = new Float32Array(N * 3), s = new Float32Array(N * 2);
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const k = Math.floor(rnd() * 6);
    a.set([(from[i][0] - 0.5) * PW, (from[i][1] - 0.5) * PH, 0.02], i * 3);
    const r = 0.95 * Math.cbrt(rnd()), th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
    m.set([CLOUD[k][0] + r * Math.sin(ph) * Math.cos(th), CLOUD[k][1] + r * Math.sin(ph) * Math.sin(th) * 0.6, r * Math.cos(ph)], i * 3);
    b.set([(to[i][0] - 0.5) * JW, (to[i][1] - 0.5) * JH, 0], i * 3);
    cm.set([HUES[k].r, HUES[k].g, HUES[k].b], i * 3);
    col.setRGB(to[i][2], to[i][3], to[i][4], THREE.SRGBColorSpace);
    cb.set([col.r, col.g, col.b], i * 3);
    s.set([rnd(), from[i][1] * 0.5 + from[i][0] * 0.2 + rnd() * 0.3], i * 2);
  }
  inkGeo.setAttribute('position', new THREE.BufferAttribute(a, 3));
  for (const [n, v, z] of [['mid', m, 3], ['end', b, 3], ['cmid', cm, 3], ['cend', cb, 3], ['seed', s, 2]]) inkGeo.setAttribute(n, new THREE.BufferAttribute(v, z));
}
const inkMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uA: { value: 0 }, uB: { value: 0 }, uT: { value: 0 }, uOp: { value: 0 } },
  vertexShader: `attribute vec3 mid,end,cmid,cend; attribute vec2 seed; uniform float uA,uB,uT; varying vec3 vc; varying float va;
    float e(float p){ return p<.5?4.*p*p*p:1.-pow(-2.*p+2.,3.)/2.; }
    void main(){
      float a=e(clamp(uA*1.9-(1.-seed.y)*.9,0.,1.));
      float b=e(clamp(uB*1.6-seed.x*.6,0.,1.));
      vec3 p=mix(position,mid,a);
      float fl=sin(3.14159*a);
      p+=vec3(sin(p.y*2.3+uT*1.7+seed.x*6.),cos(p.x*2.1-uT*1.3+seed.x*9.),sin(p.x*1.7+p.y*1.9+uT)) *(.55*fl+.07*a*(1.-b));
      p.z+=fl*1.1*seed.x;
      p=mix(p,end,b);
      p+=vec3(sin(seed.x*40.+uT*2.),cos(seed.x*31.+uT*1.6),sin(seed.x*53.))*.35*sin(3.14159*b)*seed.x;
      vec3 dark=vec3(.012,.013,.018);
      vec3 hot=mix(vec3(.45,1.25,.75),cmid*1.02,smoothstep(.45,1.,a));
      vc=mix(mix(dark,hot,smoothstep(0.,.28,a)),cend,smoothstep(.25,1.,b));
      va=mix(1.,.6,fl);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      float sz=mix(mix(.0085,.014+.012*seed.x*seed.x,a),.0095,b);
      gl_PointSize=sz*1712./-mv.z;
    }`,
  fragmentShader: `uniform float uOp; varying vec3 vc; varying float va;
    void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vc,va*uOp*smoothstep(.5,.25,d)); }`,
});
const ink = new THREE.Points(inkGeo, inkMat);
ink.frustumCulled = false;
scene.add(ink);
const jsonPlane = plane(jsonCanvas, JW);
scene.add(jsonPlane);
const jsonGlass = plane(canvas(1800, 1100, (g) => {
  g.fillStyle = '#0b0f16e6'; rr(g, 4, 4, 1792, 1092, 40); g.fill();
  g.strokeStyle = '#ffffff22'; g.lineWidth = 3; rr(g, 4, 4, 1792, 1092, 40); g.stroke();
}), JW);
jsonGlass.position.z = -0.02;
scene.add(jsonGlass);
jsonGlass.renderOrder = 0; ink.renderOrder = 2; jsonPlane.renderOrder = 3;

const cloudNames = FORMATS.map((f, i) => {
  const m = plane(canvas(640, 130, (g) => {
    g.shadowColor = '#000'; g.shadowBlur = 24;
    for (let k = 0; k < 3; k++) text(g, f.country.replace(' +', ''), 320, 90, '700 72px Tight', '#f6f4ee', 'center', -1);
  }), 1.7, { depthTest: false });
  m.position.set(CLOUD[i][0] * 0.97, CLOUD[i][1] * 0.97, 0.3);
  m.renderOrder = 5;
  scene.add(m);
  return m;
});

// ---------------------------------------------------------------- beams and prism
const beamMat = (color) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uCol: { value: new THREE.Color(color) }, uP: { value: 0 }, uT: { value: 0 }, uOp: { value: 1 } },
  vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 uCol; uniform float uP,uT,uOp; varying vec2 v;
    void main(){ if(v.x>uP) discard; float d=abs(v.y-.5)*2.;
      float core=exp(-d*d*60.)*1.9, halo=exp(-d*d*5.)*.22;
      float pulse=.8+.35*pow(.5+.5*sin(v.x*26.-uT*11.),6.);
      float head=exp(-pow((uP-v.x)*9.,2.))*step(uP,.999);
      gl_FragColor=vec4(uCol*(core*pulse+halo+head*core*2.), uOp); }`,
});
function beam(a, b, color, width) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(d.length(), width), beamMat(color));
  m.position.copy(A).addScaledVector(d, 0.5);
  const x = d.clone().normalize(), z = new THREE.Vector3(0, 0, 1), y = z.clone().cross(x).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));
  scene.add(m);
  return m;
}
const PRISM = [0, 2.55, 0];
const prism = new THREE.Group();
{
  const geo = new THREE.CylinderGeometry(0.62, 0.62, 0.6, 3, 1);
  geo.rotateX(Math.PI / 2);
  const glass = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uOp: { value: 1 } },
    vertexShader: 'varying vec3 n,p; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); p=mv.xyz; gl_Position=projectionMatrix*mv;}',
    fragmentShader: `uniform float uOp; varying vec3 n,p; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(-p))),2.);
      vec3 rb=.5+.5*cos(6.283*(f*.9+vec3(0.,.33,.66)+p.x*.3)); gl_FragColor=vec4((vec3(.025,.035,.055)+rb*f*.55)*uOp,1.); }`,
  }));
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: new THREE.Color(1.5, 1.7, 2.1), transparent: true }));
  prism.add(glass, edges);
}
prism.position.set(...PRISM);
scene.add(prism);
const CARD_W = 1.55;
const cardPos = (i) => [(i - 2.5) * 1.78, -0.12, -((i - 2.5) ** 2) * 0.075];
const cards = FORMATS.map((f, i) => {
  const m = plane(cardCanvas(f), CARD_W);
  m.material.depthWrite = true; m.material.alphaTest = 0.02;
  scene.add(m);
  return m;
});
const stamps = FORMATS.map(() => { const m = plane(stampCanvas, 0.72, { depthTest: false }); m.renderOrder = 8; scene.add(m); return m; });
const beamIn = beam([-9, 2.55, 0], [-0.3, 2.55, 0], '#dfe8ff', 0.34);
const beams = FORMATS.map((f, i) => {
  const p = cardPos(i);
  return beam([0.0, 2.42, 0], [p[0], p[1] + 1.08, p[2] - 0.02], f.hue, 0.24);
});
const scanner = plane(canvas(256, 64, (g) => {
  const l = g.createLinearGradient(0, 0, 256, 0);
  l.addColorStop(0, '#2bff9000'); l.addColorStop(0.5, '#baffd8'); l.addColorStop(0.55, '#2bff9000');
  g.fillStyle = l; g.fillRect(0, 0, 256, 64);
}), 0.55, { blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.7 });
scanner.scale.y = 17; scanner.renderOrder = 9;
scene.add(scanner);

// ---------------------------------------------------------------- the amount that gets tampered with
const digits = [];
{
  const s = '€2,468.56';
  const m = canvas(10, 10).getContext('2d');
  m.font = '700 300px Tight';
  const widths = [...s].map((c) => (/\d/.test(c) ? m.measureText('0').width : m.measureText(c).width) + 6);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = -total / 2;
  const U = 5.6 / total;
  [...s].forEach((c, i) => {
    const make = (col) => canvas(Math.ceil(widths[i]) + 40, 380, (g, w) => text(g, c, w / 2, 290, '700 300px Tight', col, 'center'));
    const white = plane(make('#f4f2ec'), (Math.ceil(widths[i]) + 40) * U);
    const red = plane(make('#ff5b52'), (Math.ceil(widths[i]) + 40) * U);
    const g = new THREE.Group(); g.add(white, red);
    g.userData = { x: (x + widths[i] / 2) * U, white, red };
    x += widths[i];
    scene.add(g); digits.push(g);
  });
}
const errorCard = plane(canvas(1500, 330, (g, w, h) => {
  g.fillStyle = '#1c1c1ef2'; rr(g, 4, 4, w - 8, h - 8, 44); g.fill();
  g.strokeStyle = '#ff5b5288'; g.lineWidth = 4; rr(g, 4, 4, w - 8, h - 8, 44); g.stroke();
  g.fillStyle = '#ff6961'; g.beginPath(); g.arc(100, 105, 34, 0, 7); g.fill();
  text(g, '!', 100, 122, '700 50px Tight', '#000', 'center');
  text(g, 'Amount to pay', 170, 122, '600 52px Inter', '#f5f5f7');
  text(g, 'The file says 2486.56, but its lines add up to 2468.56.', 170, 205, '400 46px Inter', '#f5f5f7');
  text(g, 'BR-CO-16', 170, 275, '38px Mono', '#ff8f88');
}), 5.4);
scene.add(errorCard);

// ---------------------------------------------------------------- the Studio, as recorded
const loader = new THREE.TextureLoader();
const shots = {};
await Promise.all(LOG.map(async (s) => {
  const t = await loader.loadAsync(`/work/ui/${s.name}.png`);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  shots[s.name] = t;
  renderer.initTexture(t);
}));
const SW = 6.4, SH = 4.0, BAR = 0.24;
const studio = new THREE.Group();
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: shots.s000, color: 0xe4e4e4 }));
const chrome = plane(canvas(2880, 108, (g, w, h) => {
  g.fillStyle = '#dcdce0'; g.beginPath(); g.roundRect(0, 0, w, h, [40, 40, 0, 0]); g.fill();
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(70 + i * 56, 54, 17, 0, 7); g.fill(); });
  g.fillStyle = '#f2f2f4'; rr(g, 1040, 22, 800, 64, 18); g.fill();
  text(g, 'localhost:8787/studio', 1440, 66, '400 34px Inter', '#55565c', 'center');
}), SW);
chrome.position.y = SH / 2 + BAR / 2;
const studioShadow = plane(canvas(256, 256, (g) => { g.filter = 'blur(22px)'; g.fillStyle = '#000'; g.fillRect(48, 48, 160, 160); }), 10);
studioShadow.position.set(0, -0.2, -0.5); studioShadow.scale.y = 0.68;
studio.add(studioShadow, screen, chrome);
scene.add(studio);
const ring = plane(canvas(512, 160, (g) => {
  g.strokeStyle = '#19b866'; g.lineWidth = 10; g.shadowColor = '#19b866'; g.shadowBlur = 18; rr(g, 24, 24, 464, 112, 30); g.stroke();
}), 1);
studio.add(ring);

// When each recorded state appears.
const typed = LOG.slice(3, 15);
const STATES = [[0, 's000'], [59.25, 's001'], [60.15, 's002'], ...typed.map((s, i) => [60.45 + i * 0.2, s.name]), [63.15, 's015'], [64.8, 's016'], [65.15, 's017']];
const stateAt = (t) => STATES.reduce((a, [at, n]) => (t >= at ? n : a), 's000');
const ui = (px, py) => [(px / 1440 - 0.5) * SW, (0.5 - py / 900) * SH];
const studioKeys = (() => {
  const k = (t, px, py, zoom, yaw = 0, pitch = 0) => { const [x, y] = ui(px, py); const d = 6.9 / zoom; return [t, [x + d * yaw, y + d * pitch, d], [x, y, 0]]; };
  return [
    k(57.6, 720, 450, 0.74, -0.38, 0.14), k(58.9, 720, 430, 0.94, -0.14, 0.04),
    k(59.7, 830, 330, 1.45, 0.1, 0), k(60.3, 830, 330, 1.45, 0.1, 0),
    k(61.1, 540, 660, 2.35, -0.07, 0), k(63.4, 560, 650, 2.45, -0.03, 0),
    k(64.55, 1150, 270, 2.0, 0.07, -0.02), k(65.95, 1150, 265, 2.12, 0.05, 0),
    k(67.4, 720, 440, 0.95, 0.0, 0), k(67.6, 720, 440, 0.93, 0.01, 0),
  ];
})();

// ---------------------------------------------------------------- the mark, assembled
const END_Y = 1.02, ICON = 1.15;
const endInk = (() => {
  const n = 26000;
  const pts = sample(iconCanvas, (r, g, b, a) => a > 200, n);
  const geo = new THREE.BufferGeometry();
  const a = new Float32Array(n * 3), b = new Float32Array(n * 3), col = new Float32Array(n * 3), s = new Float32Array(n);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const th = rnd() * Math.PI * 2, r = 2.5 + rnd() * 6;
    a.set([Math.cos(th) * r, Math.sin(th) * r * 0.6, (rnd() - 0.5) * 4], i * 3);
    b.set([(pts[i][0] - 0.5) * ICON, (pts[i][1] - 0.5) * ICON + END_Y, 0], i * 3);
    c.setRGB(pts[i][2], pts[i][3], pts[i][4], THREE.SRGBColorSpace); col.set([c.r, c.g, c.b], i * 3);
    s[i] = rnd();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
  geo.setAttribute('end', new THREE.BufferAttribute(b, 3));
  geo.setAttribute('col', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uP: { value: 0 }, uOp: { value: 1 } },
    vertexShader: `attribute vec3 end,col; attribute float seed; uniform float uP; varying vec3 vc; varying float va;
      void main(){ float p=clamp(uP*1.7-seed*.7,0.,1.); float q=1.-pow(1.-p,3.);
        float an=(1.-q)*2.4; mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an));
        vec3 s=position; s.xy=R*s.xy; vec3 x=mix(s,end,q);
        vc=mix(vec3(.3,1.05,.6),col,smoothstep(.7,1.,p)); va=mix(.3,1.,p*p);
        vec4 mv=modelViewMatrix*vec4(x,1.); gl_Position=projectionMatrix*mv; gl_PointSize=mix(.008,.017,p)*1712./-mv.z; }`,
    fragmentShader: 'uniform float uOp; varying vec3 vc; varying float va; void main(){ if(length(gl_PointCoord-.5)>.5) discard; gl_FragColor=vec4(vc,uOp*va); }',
  }));
  m.frustumCulled = false; scene.add(m);
  return m;
})();
const mark = plane(iconCanvas, ICON);
mark.position.y = END_Y;
scene.add(mark);

// ---------------------------------------------------------------- the 3D state of the world at t
const tmp = new THREE.Color();
function world(t) {
  for (const o of scene.children) if (o !== backdrop && o !== dust) o.visible = false;
  const show = (...o) => o.forEach((x) => { x.visible = true; });
  dust.rotation.y = t * 0.006; dust.position.y = Math.sin(t * 0.11) * 0.3;
  const bg = backdrop.material.uniforms;
  lens.uniforms.uFlash.value.set(0, 0, 0, 0);
  const flash = (at, rgb, k, len = 0.55) => { if (t >= at && t < at + len) lens.uniforms.uFlash.value.set(...rgb, k * (1 - out(seg(t, at, at + len)))); };
  let pos = [0, 0, 6], tar = [0, 0, 0];
  const col = (hex, k) => bg.uCol.value.set(hex).multiplyScalar(k);
  bg.uPos.value.set(0.5, 0.62);
  bloom.strength = 0.55;

  if (t < C.json + 0.4) {
    // Paper, then its ink taking flight.
    col('#4a6488', 0.16);
    const lift = seg(t, C.lift, C.lift + 2.3);
    const op = 1 - io(seg(t, C.lift + 0.7, C.lift + 2.0));
    if (op > 0) {
      show(paper, shadow);
      const arrive = out(seg(t, 0, 3.2));
      paper.position.set(0, lerp(-0.9, 0, arrive) + Math.sin(t * 0.8) * 0.025, 0);
      paper.rotation.set(lerp(-0.75, -0.06, arrive), lerp(0.55, -0.1, arrive) + Math.sin(t * 0.45) * 0.07, lerp(-0.12, -0.015, arrive));
      const flat = 1 - io(seg(t, C.lift - 1.0, C.lift));
      paper.rotation.x *= flat; paper.rotation.y *= flat; paper.rotation.z *= flat; paper.position.y *= flat;
      paperMat.uniforms.uCurl.value = flat * lerp(1.6, 0.85, arrive);
      paperMat.uniforms.uT.value = t;
      paperMat.uniforms.uOp.value = op * out(seg(t, 0.1, 1.4));
      paperMat.uniforms.uInk.value = 1 - seg(t, C.lift, C.lift + 0.45);
      paperMat.uniforms.uSweep.value = lerp(-0.3, 1.8, seg(t, C.flip - 0.2, C.flip + 1.1));
      shadow.position.set(0.22, -0.2, -0.8); shadow.scale.set(0.9, 1.18, 1); shadow.material.opacity = 0.7 * op * arrive;
    }
    if (t >= C.lift) {
      show(ink);
      const u = inkMat.uniforms;
      u.uA.value = lift;
      u.uB.value = seg(t, 13.85, 16.7);
      u.uT.value = t;
      u.uOp.value = 1 - seg(t, C.json - 0.15, C.json + 0.4);
      cloudNames.forEach((m, i) => {
        const a = win(t, 11.55 + i * 0.12, 14.1, 0.45, 0.35);
        if (a > 0) { m.visible = true; m.material.opacity = a; m.scale.setScalar(lerp(0.85, 1, out(seg(t, 11.55 + i * 0.12, 12.4 + i * 0.12)))); }
      });
    }
    [pos, tar] = track([
      [0, [0.5, -0.35, 7.6], [0, 0, 0]], [3.0, [-0.25, 0.05, 6.1], [0, 0, 0]], [6.0, [0.35, -0.12, 5.6], [0, -0.05, 0]],
      [8.6, [0.05, -0.2, 5.75], [0.08, -0.12, 0]], [C.lift, [0, 0, 5.4], [0, 0, 0]], [11.8, [-0.6, 0.1, 8.0], [0, 0, 0]],
      [13.8, [0.6, -0.1, 7.6], [0, 0, 0]], [16.8, [0, 0, 6.8], [0, 0.08, 0]],
    ], t);
    flash(C.lift, [0.35, 1.0, 0.6], 0.5, 0.9);
  }
  if (t >= C.json - 0.2 && t < C.prism + 0.5) {
    col('#2f6f78', 0.12);
    const inA = seg(t, C.json - 0.2, C.json + 0.45);
    const fold = io(seg(t, 21.0, C.prism + 0.25));
    show(jsonPlane, jsonGlass);
    jsonPlane.material.opacity = inA * (1 - seg(t, 21.45, 21.9));
    jsonGlass.material.opacity = seg(t, C.json, C.json + 0.8) * (1 - fold);
    for (const m of [jsonPlane, jsonGlass]) { m.scale.set(1 + fold * 0.5, Math.max(0.006, 1 - fold), 1); m.position.y = 0; }
    jsonPlane.material.color.setScalar(1 + fold * 5);
    if (t >= C.json + 0.4) [pos, tar] = track([[C.json + 0.4, [0, 0, 6.8], [0, 0.08, 0]], [19.8, [-0.55, 0.05, 6.55], [0, 0.06, 0]], [21.0, [0, 0, 6.8], [0, 0.08, 0]], [22.0, [0, 0.4, 7.6], [0, 0.6, 0]]], t);
  }
  if (t >= C.prism && t < C.totals) {
    // One beam in, six documents out.
    col('#4a4f8a', 0.11); bg.uPos.value.set(0.5, 0.8);
    bloom.strength = 0.75;
    show(prism, beamIn);
    const rise = out(seg(t, C.prism, C.prism + 1.0));
    prism.position.y = PRISM[1];
    prism.scale.setScalar(Math.max(0.001, back(seg(t, C.prism, C.prism + 0.8))));
    prism.rotation.set(0, Math.sin(t * 0.6) * 0.25, 0);
    beamIn.material.uniforms.uP.value = out(seg(t, C.prism, C.prism + 0.7));
    beamIn.material.uniforms.uT.value = t;
    let focus = -1;
    C.cards.forEach((at, i) => { if (t >= at - 0.35) focus = i; });
    cards.forEach((card, i) => {
      const at = 22.5 + i * 0.13;
      const bm = beams[i];
      bm.visible = t > at;
      bm.material.uniforms.uP.value = io(seg(t, at, at + 0.55));
      bm.material.uniforms.uT.value = t + i;
      const a = out(seg(t, at + 0.4, at + 1.1));
      if (a <= 0) return;
      card.visible = true;
      const p = cardPos(i);
      const lit = focus < 0 || focus === i || t >= C.fan ? 1 : 0;
      const hot = focus === i && t < C.fan ? out(seg(t, C.cards[i] - 0.35, C.cards[i] + 0.2)) : 0;
      card.position.set(p[0], p[1] - (1 - a) * 0.7 + Math.sin(t * 1.1 + i) * 0.012, p[2] + hot * 0.22);
      card.rotation.set(0, -(i - 2.5) * 0.075 * (1 - hot), 0);
      card.material.opacity = a;
      card.material.color.setScalar(lit ? 0.93 : 0.32);
      bm.material.uniforms.uOp.value = lit ? 1 : 0.25;
    });
    const keys = [[C.prism, [0, 0.4, 7.6], [0, 0.6, 0]], [23.0, [0.0, 1.0, 12.4], [0, 1.0, 0]]];
    C.cards.forEach((at, i) => {
      const p = cardPos(i), side = (i - 2.5) * 0.12;
      keys.push([at + 0.3, [p[0] - 0.45 + side, 0.2, p[2] + 4.55], [p[0], 0.1, p[2]]]);
      keys.push([at + 1.95, [p[0] + 0.3 + side, 0.16, p[2] + 4.3], [p[0], 0.08, p[2]]]);
    });
    keys.push([39.4, [0, 0.72, 10.9], [0, 0.72, 0]], [C.totals, [0, 0.72, 10.4], [0, 0.72, 0]]);
    [pos, tar] = track(keys, t);
    void rise;
    flash(C.prism + 0.35, [0.6, 0.7, 1.0], 0.55, 0.8);
  }
  if (t >= C.totals && t < C.scan) { col('#1f6a48', 0.13); bg.uPos.value.set(0.62, 0.5); [pos, tar] = [[0, 0, 6], [0, 0, 0]]; }
  if (t >= C.scan && t < C.tamper) {
    col('#1f7a4c', 0.13);
    const sweep = lerp(-6.6, 6.6, seg(t, C.scan + 0.4, C.scan + 3.1));
    cards.forEach((card, i) => {
      card.visible = true;
      const p = cardPos(i), a = out(seg(t, C.scan + i * 0.05, C.scan + 0.6 + i * 0.05));
      const passed = seg(sweep, p[0] - 0.1, p[0] + 0.5);
      card.position.set(p[0], p[1] - (1 - a) * 0.5, p[2]);
      card.rotation.set(0, -(i - 2.5) * 0.075, 0);
      card.material.opacity = a;
      card.material.color.setScalar(lerp(0.5, 0.93, passed));
      const s = stamps[i];
      const at = C.scan + 0.4 + 2.7 * seg(p[0] + 0.25, -6.6, 6.6);
      if (t >= at) {
        s.visible = true;
        const k = out(seg(t, at, at + 0.22));
        s.position.set(p[0], p[1] - 0.2, p[2] + 0.2);
        s.scale.setScalar(lerp(2.1, 1, k)); s.material.opacity = k;
        s.rotation.z = lerp(-0.5, -0.08, k);
      }
    });
    if (t > C.scan + 0.4 && t < C.scan + 3.1) { show(scanner); scanner.position.set(sweep, -0.12, 0.6); }
    [pos, tar] = track([[C.scan, [-0.6, 0.35, 10.5], [0, 0.12, 0]], [C.tamper, [0.5, 0.25, 9.8], [0, 0.1, 0]]], t);
  }
  if (t >= C.tamper && t < C.studio) {
    const bad = seg(t, C.alarm, C.alarm + 0.25);
    col(bad > 0 ? '#8a1f1a' : '#3a4a68', lerp(0.13, 0.16, bad));
    bg.uPos.value.set(0.5, 0.55);
    const sw = io(seg(t, C.swap, C.alarm));
    const lift = out(seg(t, 52.7, 53.5));
    digits.forEach((g, i) => {
      g.visible = true;
      const a = out(seg(t, C.tamper + i * 0.035, C.tamper + 0.55 + i * 0.035));
      let x = g.userData.x, y = 0, z = 0;
      // Characters: € 2 , 4 6 8 . 5 6  → the 6 (index 4) and the 8 (index 5) trade places.
      if (i === 4 || i === 5) {
        const other = digits[i === 4 ? 5 : 4].userData.x;
        x = lerp(g.userData.x, other, sw);
        y = Math.sin(Math.PI * sw) * (i === 4 ? 0.85 : -0.85);
        z = Math.sin(Math.PI * sw) * (i === 4 ? 0.5 : -0.3);
      }
      const shake = t >= C.alarm ? Math.sin((t - C.alarm) * 70) * 0.07 * Math.exp(-(t - C.alarm) * 7) : 0;
      g.position.set(x + shake, y + lerp(0.1, 0.62, lift) - (1 - a) * 0.6, z);
      const red = (i === 4 || i === 5) ? seg(t, C.swap, C.swap + 0.3) : bad;
      g.userData.white.material.opacity = a * (1 - red);
      g.userData.red.material.opacity = a * red;
    });
    const e = back(seg(t, 52.9, 53.6));
    if (t >= 52.9) { show(errorCard); errorCard.position.set(0, lerp(-1.9, -0.8, e), 0.1); errorCard.material.opacity = seg(t, 52.9, 53.3); }
    [pos, tar] = track([[C.tamper, [0.9, 0.2, 8.4], [0, 0.1, 0]], [C.alarm, [-0.2, 0, 7.0], [0, 0.1, 0]], [52.5, [0, 0, 7.3], [0, 0.05, 0]], [57.6, [-0.55, 0.05, 7.0], [0, 0, 0]]], t);
    flash(C.alarm, [1.0, 0.12, 0.08], 0.75, 0.9);
  }
  if (t >= C.studio && t < C.end) {
    col('#2e6f55', 0.14); bg.uPos.value.set(0.5, 0.45);
    bloom.strength = 0.15;
    show(studio);
    screen.material.map = shots[stateAt(t)];
    const rect = LOG[0];
    const r = (box, a) => {
      const [x, y] = ui(box[0] + box[2] / 2, box[1] + box[3] / 2);
      ring.position.set(x, y, 0.02);
      ring.scale.set((box[2] / 1440) * SW * 1.16, ((box[3] / 900) * SH * 1.5) / (160 / 512), 1);
      ring.material.opacity = a; ring.visible = a > 0;
    };
    ring.visible = false;
    if (t > 59.3 && t < 60.3) r([1243, 186, 150, 42], win(t, 59.3, 60.3, 0.2, 0.2));
    if (t > 65.2 && t < 66.4) r(rect.status, win(t, 65.2, 66.4, 0.25, 0.3));
    [pos, tar] = track(studioKeys, t);
    flash(C.studio, [0.7, 0.8, 0.75], 0.35, 0.6);
  }
  if (t >= C.end) {
    col('#1d7a4a', 0.15); bg.uPos.value.set(0.5, 0.68);
    const p = seg(t, C.end, C.end + 1.7);
    endInk.material.uniforms.uP.value = p;
    endInk.material.uniforms.uOp.value = 1 - seg(t, C.end + 1.55, C.end + 1.9);
    show(endInk);
    const a = seg(t, C.end + 1.4, C.end + 1.75);
    if (a > 0) { show(mark); mark.material.opacity = a; mark.material.color.setScalar(0.86); }
    bloom.strength = 0.22;
    [pos, tar] = [[Math.sin((t - C.end) * 0.25) * 0.15, 0, lerp(6.3, 5.95, seg(t, C.end, 76.8))], [0, 0, 0]];
    flash(C.end + 1.6, [0.3, 1.0, 0.55], 0.4, 0.8);
  }
  camera.position.set(...pos);
  camera.lookAt(...tar);
}

// ---------------------------------------------------------------- type on top
const film = canvas(W, H);
document.body.append(film);
const g = film.getContext('2d');
const IVORY = '#f4f2ec', MUTE = '#98a1ae', GREEN = '#46e08a';

function words(t, at, s, x, y, font, fill, { until = 1e9, align = 'left', spacing = -1, step = 0.07 } = {}) {
  if (t < at || t > until) return;
  g.font = font; g.letterSpacing = `${spacing}px`;
  const parts = s.split(' '), space = g.measureText(' ').width;
  const widths = parts.map((p) => g.measureText(p).width);
  const total = widths.reduce((a, b) => a + b, 0) + space * (parts.length - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const fade = 1 - seg(t, until - 0.35, until);
  parts.forEach((p, i) => {
    const a = out(seg(t, at + i * step, at + 0.55 + i * step));
    g.globalAlpha = a * fade;
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 26;
    text(g, p, cx, y + (1 - a) * 26, font, fill, 'left', spacing);
    cx += widths[i] + space;
  });
  g.globalAlpha = 1; g.shadowBlur = 0; g.letterSpacing = '0px';
}
const label = (t, at, until, s, x, y, align = 'left') => words(t, at, s.toUpperCase(), x, y, '600 24px Inter', MUTE, { until, align, spacing: 4, step: 0.03 });

/** A calendar leaf that turns over. */
function calendar(t) {
  const a = win(t, 1.0, C.lift + 0.15, 0.7, 0.3);
  if (a <= 0) return;
  const x = 150, y = 380, w = 300, h = 310;
  const p = seg(t, C.flip, C.flip + 0.7);
  const leaf = (d, m, yr, accent) => {
    g.fillStyle = '#f1efe9'; rr(g, x, y, w, h, 28); g.fill();
    g.fillStyle = accent; g.beginPath(); g.roundRect(x, y, w, 76, [28, 28, 0, 0]); g.fill();
    text(g, m, x + w / 2, y + 51, '600 30px Inter', '#fff', 'center', 5);
    text(g, d, x + w / 2, y + 232, '700 170px Tight', '#15171c', 'center', -6);
    text(g, yr, x + w / 2, y + 280, '600 28px Inter', '#6a6b72', 'center', 3);
  };
  g.save(); g.globalAlpha = a;
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 50; g.shadowOffsetY = 20;
  g.fillStyle = '#000'; rr(g, x, y, w, h, 28); g.fill();
  g.shadowColor = 'transparent';
  if (p <= 0) leaf('31', 'DECEMBER', '2026', '#555a66');
  else {
    leaf('1', 'JANUARY', '2027', '#128a4b');
    if (p < 1) {
      // the old leaf falls away
      g.translate(x + w / 2, y);
      g.transform(1, 0, 0, 1, 0, p * p * 560);
      g.rotate(p * 0.45); g.scale(1, Math.max(0.05, 1 - p * 0.7)); g.translate(-(x + w / 2), -y);
      g.globalAlpha = a * (1 - p);
      leaf('31', 'DECEMBER', '2026', '#555a66');
    }
  }
  g.restore();
}

function overlay(t) {
  calendar(t);
  words(t, 1.5, 'This is an invoice.', 1330, 520, '700 62px Tight', IVORY, { until: 3.9 });
  words(t, 7.0, 'Paper stops', 1330, 505, '700 68px Tight', IVORY, { until: C.lift + 0.1 });
  words(t, 7.25, 'being enough.', 1330, 585, '700 68px Tight', IVORY, { until: C.lift + 0.1 });

  if (t > C.lift && t < C.json) {
    words(t, C.lift, 'Data.', 960, 590, '700 190px Tight', IVORY, { until: 11.35, align: 'center', spacing: -6 });
    label(t, 11.9, 16.2, 'New from 1 January 2027', 960, 956, 'center');
    words(t, 12.1, 'Germany, above €800,000 turnover  ·  Croatia, outside VAT  ·  Poland, the smallest firms  ·  Slovakia', 960, 1004, '400 28px Inter', IVORY, { until: 16.2, align: 'center', spacing: 0, step: 0.015 });
  }
  words(t, 17.0, 'Write it one way.', 960, 100, '700 70px Tight', IVORY, { until: 21.2, align: 'center', spacing: -2 });
  label(t, 17.9, 21.2, 'One JSON invoice · exact totals are worked out for you', 960, 1038, 'center');

  words(t, 39.0, 'Six national formats.', 960, 995, '700 66px Tight', IVORY, { until: C.totals, align: 'center', spacing: -2 });

  if (t >= C.totals && t < C.scan) {
    const fade = 1 - seg(t, C.scan - 0.3, C.scan);
    words(t, C.totals + 0.1, 'To the', 150, 470, '700 104px Tight', IVORY, { until: C.scan, spacing: -3 });
    words(t, C.totals + 0.3, 'exact cent.', 150, 580, '700 104px Tight', GREEN, { until: C.scan, spacing: -3 });
    label(t, C.totals + 0.8, C.scan, 'Exact decimal arithmetic, not floating point', 154, 660);
    const rows = [['2 × 950.00', '1,900.00'], ['4 × 39.99', '159.96'], ['VAT 21 % on 1,900.00', '399.00'], ['VAT 6 % on 159.96', '9.60']];
    rows.forEach(([k, v], i) => {
      const a = out(seg(t, C.totals + 0.35 + i * 0.32, C.totals + 0.85 + i * 0.32));
      g.globalAlpha = a * fade;
      const y = 330 + i * 92;
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(1040, y + 30, 730 * a, 2);
      text(g, k, 1040 + (1 - a) * 60, y, '400 40px Inter', MUTE);
      text(g, v, 1770 + (1 - a) * 60, y, '600 46px Inter', IVORY, 'right');
    });
    const s = seg(t, C.totals + 1.8, C.totals + 2.7);
    g.globalAlpha = out(seg(t, C.totals + 1.7, C.totals + 2.0)) * fade;
    text(g, 'To pay', 1040, 790, '700 54px Tight', IVORY);
    text(g, '€' + (2468.56 * out(s)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), 1770, 800, '700 104px Tight', GREEN, 'right', -3);
    g.globalAlpha = 1;
  }
  if (t >= C.scan && t < C.tamper) {
    words(t, C.scan + 0.1, 'Tested against the official validators.', 960, 150, '700 68px Tight', IVORY, { until: C.tamper - 0.05, align: 'center', spacing: -2 });
    words(t, C.scan + 1.6, '415 tests  ·  CEN  ·  OpenPeppol  ·  KoSIT  ·  Mustang  ·  ANAF  ·  Porezna uprava', 960, 960, '600 30px Inter', MUTE, { until: C.tamper - 0.05, align: 'center', spacing: 0, step: 0.03 });
  }
  label(t, C.tamper + 0.4, C.alarm, 'A file you received', 960, 150, 'center');
  words(t, 50.0, 'Two digits, swapped.', 960, 945, '700 60px Tight', IVORY, { until: 52.7, align: 'center', spacing: -2 });
  words(t, 54.2, 'The rule that broke, in plain words.', 960, 1002, '700 60px Tight', IVORY, { until: C.studio, align: 'center', spacing: -2 });

  if (t >= C.studio && t < C.end) {
    const a = win(t, C.studio + 0.4, C.end - 0.1);
    g.globalAlpha = a;
    g.fillStyle = 'rgba(10,12,16,.9)'; rr(g, 60, 958, 800, 74, 37); g.fill();
    g.fillStyle = GREEN; g.beginPath(); g.arc(102, 995, 9, 0, 7); g.fill();
    text(g, 'Invoice Studio', 132, 1006, '700 32px Tight', IVORY);
    text(g, 'every rule, checked as you type', 370, 1006, '400 29px Inter', '#c3c9d2');
    g.globalAlpha = 1;
  }
  if (t >= C.end) {
    const E = C.end;
    words(t, E + 1.0, 'eu-einvoice', 960, 678, '700 132px Tight', IVORY, { align: 'center', spacing: -5 });
    words(t, E + 2.9, 'Write it once. Be understood across borders.', 960, 758, '400 42px Inter', '#cdd3dc', { align: 'center', spacing: 0, step: 0.09 });
    const a = out(seg(t, E + 3.9, E + 4.7));
    g.globalAlpha = a;
    FORMATS.forEach((f, i) => {
      const x = 960 + (i - 2.5) * 190;
      g.fillStyle = f.hue; rr(g, x - 70, 806 + (1 - a) * 20, 140, 5, 3); g.fill();
      text(g, f.country.replace(' +', ''), x, 848 + (1 - a) * 20, '600 27px Inter', IVORY, 'center');
    });
    g.globalAlpha = out(seg(t, E + 4.6, E + 5.4));
    text(g, 'Free and open source · MIT', 960, 925, '600 30px Inter', GREEN, 'center');
    text(g, 'keerthivasan-venkitajalam.github.io/eu-einvoice', 960, 972, '30px Mono', IVORY, 'center');
    g.globalAlpha = 0.75 * out(seg(t, E + 5.2, E + 6.0));
    text(g, 'Sending over Peppol needs a certified Access Point, and Croatia’s eRačun goes out through an intermediary. Not tax advice.', 960, 1044, '400 20px Inter', MUTE, 'center');
    g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- film grain
const grains = Array.from({ length: 8 }, () => canvas(480, 270, (c, w, h) => {
  const d = c.createImageData(w, h);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.floor(rnd() * 255); d.data.set([v, v, v, 255], i); }
  c.putImageData(d, 0, 0);
}));

const probe = new THREE.Vector3();
function screenOf(t) {
  world(t); camera.updateMatrixWorld();
  return [[-2, -1, 0], [2, 1, 0]].map((p) => { probe.set(...p).project(camera); return [probe.x * W / 2, probe.y * H / 2]; });
}
window.frame = (t, sub) => {
  // Motion blur: average several instants inside the shutter time.
  const shutter = 0.5 / TL.fps;
  if (!sub) {
    const a = screenOf(t - shutter / 2), b = screenOf(t + shutter / 2);
    const move = Math.max(...a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1])));
    sub = Math.round(clamp(move / 2.5, 5, 16));
  }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < sub; i++) {
    world(t + (sub > 1 ? (i / (sub - 1) - 0.5) * shutter : 0));
    composer.render();
    g.globalAlpha = 1 / (i + 1);
    g.drawImage(renderer.domElement, 0, 0);
  }
  g.globalAlpha = 1;
  overlay(t);
  g.globalCompositeOperation = 'overlay';
  g.globalAlpha = 0.045;
  g.drawImage(grains[Math.floor(t * TL.fps) % 8], 0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  const black = Math.max(1 - seg(t, 0, 0.8), seg(t, TL.duration - 0.7, TL.duration));
  if (black > 0) { g.fillStyle = `rgba(0,0,0,${black})`; g.fillRect(0, 0, W, H); }
};
window.still = (t, sub) => { window.frame(t, sub); return film.toDataURL('image/jpeg', 0.96); };
window.ready = true;
