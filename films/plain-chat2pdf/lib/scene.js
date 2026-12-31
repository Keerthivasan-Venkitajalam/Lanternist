import * as THREE from '/three/three.module.js';

const W = 1920, H = 1080, DUR = 76.8;
window.DUR = DUR;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const p = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const out = (k) => 1 - (1 - k) ** 3;
const inn = (k) => k * k * k;
const back = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const env = (t, a, b, f = 0.35) => Math.min(out(p(t, a, a + f)), 1 - p(t, b - f, b));
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.setSize(W, H);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, W / H, 10, 30000);
const D = H / 2 / Math.tan((15 * Math.PI) / 180); // at z = 0, one unit is one pixel
const final = canvas(W, H);
const ctx = final.getContext('2d');
const acc = canvas(W, H);
const actx = acc.getContext('2d');
document.body.append(final);

const tex = (source) => {
  const t = new THREE.Texture(source);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = gl.capabilities.getMaxAnisotropy();
  t.needsUpdate = true;
  return t;
};

// A card: rounded picture, can cross-fade into a second picture, be revealed top-down, or wiped.
const cardMat = (map) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false,
  uniforms: {
    map: { value: map }, map2: { value: map }, mixv: { value: 0 }, opacity: { value: 1 }, radius: { value: 0 },
    size: { value: new THREE.Vector2(1, 1) }, reveal: { value: 1 }, wipe: { value: 0 }, dim: { value: 0 }, glow: { value: 0 },
  },
  vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D map, map2; uniform float mixv, opacity, radius, reveal, wipe, dim, glow; uniform vec2 size; varying vec2 v;
    void main(){
      vec2 q = abs(v*size - size*.5) - (size*.5 - radius);
      float d = length(max(q,0.)) + min(max(q.x,q.y),0.) - radius;
      float a = 1. - smoothstep(-.8,.8,d);
      vec4 c = texture2D(map, v);
      if (mixv > 0.) c = mix(c, texture2D(map2, v), mixv);
      if (wipe > 0. && v.x < wipe) c = texture2D(map2, v);
      c.rgb *= 1. - dim;
      c.rgb = mix(c.rgb, vec3(.04,.45,.28), glow*.22);
      a *= smoothstep(0., .04, v.y - (1.04 - reveal*1.08) );
      gl_FragColor = vec4(c.rgb, c.a*a*opacity);
      #include <colorspace_fragment>
    }`,
});

const shadowTex = (() => {
  const c = canvas(512, 512), g = c.getContext('2d');
  g.shadowColor = 'rgba(0,0,0,1)'; g.shadowBlur = 60; g.shadowOffsetX = 2000;
  g.fillRect(96 - 2000, 96, 320, 320);
  return tex(c);
})();

const all = [];
let order = 0;
/** A card with a soft shadow. place(x, y, z, width, height, opacity, rx, ry, rz) */
function card(map, { shadow = 0.5, radius = 0 } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), cardMat(map));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, depthTest: false }));
  g.add(s, m);
  g.visible = false;
  scene.add(g);
  const c = {
    g, m, s, u: m.material.uniforms,
    place(x, y, z, w, h, o = 1, rx = 0, ry = 0, rz = 0) {
      g.visible = o > 0.002;
      g.position.set(x, y, z);
      g.rotation.set(rx, ry, rz);
      m.scale.set(w, h, 1);
      s.scale.set(w * 1.6, h * 1.6, 1);
      s.position.set(0, -h * 0.03, -2);
      s.material.opacity = shadow * o;
      s.visible = shadow > 0;
      c.u.opacity.value = o;
      c.u.size.value.set(w, h);
      c.u.radius.value = radius;
      order += 1;
      s.renderOrder = order * 2;
      m.renderOrder = order * 2 + 1;
      return c;
    },
  };
  all.push(c);
  return c;
}

// ---------- background ----------
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthWrite: false, depthTest: false,
  uniforms: { t: { value: 0 }, warm: { value: 0 }, lift: { value: 0 }, red: { value: 0 } },
  vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform float t, warm, lift, red; varying vec2 v;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    void main(){
      vec2 p = (v-.5)*vec2(1.78,1.);
      vec3 c = vec3(.020,.047,.038);
      float a = exp(-2.6*length(p - vec2(.35*sin(t*.11), .18+.1*cos(t*.17))));
      float b = exp(-3.0*length(p - vec2(-.6+.15*cos(t*.13), -.45)));
      c += mix(vec3(.02,.20,.13), vec3(.24,.11,.03), warm) * a * (1.+lift);
      c += vec3(.015,.10,.085) * b;
      c += vec3(.20,.015,.01) * red * exp(-1.6*length(p));
      c *= 1. - .35*smoothstep(.35,1.05,length(p));
      c += (h(v*vec2(1920.,1080.)+fract(t))-.5)/255.*2.;
      gl_FragColor = vec4(c,1.);
    }`,
}));
bg.renderOrder = -1000;
bg.frustumCulled = false;
scene.add(bg);

// floating paper dust
const dustGeo = new THREE.BufferGeometry();
const N = 420, dp = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { dp[i * 3] = (rnd(i) - 0.5) * 3600; dp[i * 3 + 1] = (rnd(i + 999) - 0.5) * 2200; dp[i * 3 + 2] = -rnd(i + 555) * 1800 - 120; }
dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x8fd9b9, size: 4, transparent: true, opacity: 0.28, depthWrite: false, depthTest: false }));
dust.renderOrder = -900;
scene.add(dust);

// ---------- assets ----------
const A = {};
let chat, page, popupBox;

// the chat ribbon: an endless column, bent away at top and bottom
let ribbon;
function makeRibbon(col) {
  const t = tex(col);
  t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(900, 2600, 2, 200), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
    uniforms: { map: { value: t }, scroll: { value: 0 }, opacity: { value: 1 }, reveal: { value: 1 }, texH: { value: col.height / 2 }, bend: { value: 1 }, dim: { value: 0 } },
    vertexShader: `uniform float bend; varying vec2 v; varying vec3 q; void main(){ v=uv; vec3 pp=position;
      float s=max(abs(pp.y)-260.,0.); pp.z -= bend*s*s/900.; q=pp;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pp,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float scroll, opacity, reveal, texH, dim; varying vec2 v; varying vec3 q;
      void main(){
        float yTop = (1.-v.y)*2600. - 760. + scroll;   // px from the top of the conversation
        float u = yTop / texH;
        vec4 c = texture2D(map, vec2(v.x, 1.-u));
        float a = opacity * smoothstep(1300.,420.,abs(q.y));
        if (yTop < 0.) a = 0.;
        float screenTop = (1.-v.y)*2600.;
        a *= 1. - smoothstep(reveal-60., reveal, screenTop);
        float e = min(v.x, 1.-v.x)*900.;
        c.rgb *= 1.-dim;
        gl_FragColor = vec4(c.rgb, a*smoothstep(0.,1.5,e));
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  return { m, u: m.material.uniforms };
}

// ---------- text drawing on top ----------
function text(s, x, y, { size = 64, weight = 700, family = 'Tight', color = '#f3f8f5', align = 'center', o = 1, track = 0, shadow = 0, maxReveal = 1 } = {}) {
  if (o <= 0.002) return 0;
  ctx.save();
  ctx.globalAlpha = o;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.letterSpacing = `${track}px`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = shadow; }
  ctx.fillStyle = color;
  ctx.fillText(maxReveal < 1 ? s.slice(0, Math.round(s.length * maxReveal)) : s, x, y);
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}
/** A headline that rises into place. */
const title = (s, x, y, t, a, b, o = {}) => {
  const k = env(t, a, b, o.fade ?? 0.4);
  if (k <= 0) return;
  text(s, x, y + (1 - out(p(t, a, a + 0.6))) * 34, { ...o, o: k, size: o.size ?? 84, track: o.track ?? -2 });
};
const tag = (s, x, y, o, align = 'left') => {
  if (o <= 0.002) return;
  ctx.save();
  ctx.globalAlpha = o;
  ctx.font = '400 26px Mono';
  ctx.letterSpacing = '2px';
  const w = ctx.measureText(s).width + 44;
  const l = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.fillStyle = 'rgba(6,24,18,.86)';
  rr(ctx, l, y - 34, w, 52, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(94,220,168,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#a9f0d0';
  ctx.fillText(s, l + 22, y + 1);
  ctx.restore();
};

/** A headline on its own dark slab, for use over white paper. */
function pill(s, x, y, o, size = 72, color = '#f3f8f5', align = 'left') {
  if (o <= 0.002) return;
  ctx.save(); ctx.globalAlpha = o; ctx.font = `700 ${size}px Tight`; ctx.letterSpacing = '-2px';
  const w = ctx.measureText(s).width + size * 0.9;
  const l = align === 'right' ? x - w : x, dy = (1 - o) * 24;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 36;
  ctx.fillStyle = 'rgba(5,22,16,.94)'; rr(ctx, l, y - size * 1.02 + dy, w, size * 1.45, size * 0.3); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = color; ctx.fillText(s, l + size * 0.45, y + dy);
  ctx.restore();
}

// ---------- setup ----------
async function load() {
  const faces = [['Tight', 700, 'InterTight-Bold'], ['Tight', 600, 'InterTight-SemiBold'], ['Inter', 400, 'Inter-Regular'], ['Inter', 500, 'Inter-Medium'], ['Inter', 600, 'Inter-SemiBold'], ['Mono', 400, 'JetBrainsMono-Regular'], ['Serif', 400, 'SourceSerif4-Italic']];
  await Promise.all(faces.map(async ([f, w, n]) => { const ff = new FontFace(f, `url(/fonts/${n}.ttf)`, { weight: String(w) }); await ff.load(); document.fonts.add(ff); }));
  chat = await (await fetch('/assets/chat.json')).json();
  page = await (await fetch('/assets/page.json')).json();
  popupBox = await (await fetch('/assets/popup.json')).json();
  const names = ['classic-1', 'classic-2', 'studio-1', 'academic-1', 'editorial-1', 'terminal-1', 'dyslexia-1', 'phone-1', 'phone-2', 'word-1', 'web', 'popup', 'chat-col', 'hi-eq', 'hi-code', 'hi-dia', 'hi-text', 'sec-raw', 'sec-hid',
    'chat-q', 'chat-h', 'chat-p1', 'chat-eq', 'chat-p2', 'chat-table', 'chat-code', 'chat-dia', 'chat-p3'];
  await Promise.all(names.map(async (n) => { A[n] = await img(`/assets/${n}.png`); }));
  A.icon = await img('/icon.png');
  A.md = await (await fetch('/assets/conversation.md')).text();
  const logos = await (await fetch('/assets/logos.json')).json();
  A.logos = await Promise.all(logos.map(async ([n, svg, c]) => [n, await img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg', '<svg width="128" height="128"'))), c]));
  build();
}

const C = {};
// where each block of the chat lands on the typeset page (pixels of classic-1)
const BLOCKS = [
  ['q', [195, 800, 1925, 897]], ['h', [195, 1055, 900, 1140]], ['p1', [195, 1140, 1925, 1255]], ['eq', [760, 1256, 1360, 1362]],
  ['p2', [195, 1368, 700, 1430]], ['table', [195, 1445, 780, 1682]], ['code', [195, 1712, 1925, 2020]], ['dia', [268, 2045, 1852, 2520]], ['p3', [195, 2536, 1925, 2650]],
];
const crop = (im, [x0, y0, x1, y1]) => { const c = canvas(x1 - x0, y1 - y0); c.getContext('2d').drawImage(im, x0, y0, c.width, c.height, 0, 0, c.width, c.height); return c; };

function build() {
  ribbon = makeRibbon(A['chat-col']);
  C.print1 = card(tex(printSheet(1)), { shadow: 0.7 });
  C.print2 = card(tex(printSheet(2)), { shadow: 0.7 });
  C.popup = card(tex(A.popup), { radius: 26, shadow: 0.8 });
  const white = canvas(64, 64); white.getContext('2d').fillStyle = '#fff'; white.getContext('2d').fillRect(0, 0, 64, 64);
  C.paper = card(tex(white), { shadow: 0.75, radius: 4 });
  C.blocks = BLOCKS.map(([id, r]) => {
    const k = card(tex(A[`chat-${id}`]), { shadow: 0.35, radius: 8 });
    k.u.map2.value = tex(crop(A['classic-1'], r));
    return k;
  });
  const pg = (n, o) => card(tex(A[n]), { shadow: 0.7, radius: 4, ...o });
  C.page = pg('classic-1');
  C.patches = Object.keys(page.patches).map((n) => [page.patches[n], card(tex(A[`hi-${n}`]), { shadow: 0 })]);
  C.word = pg('word-1');
  C.web = card(tex(browserShot()), { shadow: 0.7, radius: 14 });
  C.md = card(tex(markdownShot()), { shadow: 0.7, radius: 14 });
  C.looks = ['classic-1', 'studio-1', 'academic-1', 'editorial-1', 'terminal-1'].map((n) => pg(n));
  C.dys = pg('classic-1'); C.dys.u.map2.value = tex(A['dyslexia-1']);
  C.phone = card(tex(white), { shadow: 0.8, radius: 56 });
  C.screen = card(tex(phoneShot()), { shadow: 0, radius: 40 });
  C.secret = pg('sec-raw', { radius: 18 }); C.secret.u.map2.value = tex(A['sec-hid']);
  const titles = ['Sourdough that does not spread', 'Watering tomatoes in pots', 'Fixing a leaky tap', 'Marathon plan, 16 weeks', 'Kyoto in four days', 'Why is the sea blue?', 'Camping list for two', 'Watercolour basics', 'Letter to the landlord', 'A first aquarium', 'Why sunsets turn red', 'Token bucket rate limits', 'Cover letter, second draft', 'Softmax, explained', 'Northern lights trip', 'Kalman filter intuition', 'Light for a dark room', 'Rayleigh scattering quiz'];
  const hit = (i) => [5, 10, 14, 16, 17].includes(i);
  C.hit = hit;
  C.wallTex = titles.map((s, i) => tex(miniPage(s, i)));
  C.wall = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 15; c++) {
    const i = (c * 5 + r * 7 + (r % 2) * 3) % titles.length;
    const k = card(C.wallTex[i], { shadow: 0.3, radius: 5 });
    C.wall.push({ k, c, r, i });
  }
}

// ---------- pictures made for the film ----------
// What printing the web page gives: the whole window, chopped wherever the paper ends.
function printSheet(n) {
  const c = canvas(1240, 1754), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1240, 1754);
  g.fillStyle = '#555'; g.font = '24px Inter';
  g.fillText('31/12/2026, 17:42', 60, 56); g.textAlign = 'right'; g.fillText('Chat', 1180, 56); g.textAlign = 'left';
  g.fillText('https://chat.example/c/8f3a…', 60, 1710); g.textAlign = 'right'; g.fillText(`${n}/7`, 1180, 1710); g.textAlign = 'left';
  g.save(); g.beginPath(); g.rect(60, 90, 1120, 1575); g.clip();
  g.fillStyle = '#f1f2f3'; g.fillRect(60, 90, 250, 1575);
  for (let i = 0; i < 24; i++) { g.fillStyle = i === 2 ? '#c9cdd1' : '#dcdfe2'; rr(g, 84, 130 + i * 62, 90 + rnd(i) * 110, 22, 11); g.fill(); }
  const col = A['chat-col'], k = 1.34; // wider than the paper: the right side is lost
  const cut = chat.eq.y + chat.eq.h * 0.5; // the page ends half way through the equation
  const top = n === 1 ? 90 + 1575 - cut * k : 90 - cut * k;
  g.filter = 'invert(1) hue-rotate(180deg) contrast(1.15)';
  for (const d of [-1, 0]) g.drawImage(col, 318, top + d * chat.col.h * k, chat.col.w * k, chat.col.h * k);
  g.restore();
  return c;
}

function browserShot() {
  const c = canvas(1600, 1150), g = c.getContext('2d');
  g.fillStyle = '#e7ebe9'; g.fillRect(0, 0, 1600, 1150);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(34 + i * 32, 36, 10, 0, 7); g.fill(); });
  g.fillStyle = '#fff'; rr(g, 160, 14, 700, 44, 22); g.fill();
  g.fillStyle = '#4a544f'; g.font = '22px Inter'; g.fillText('why-sunsets-turn-red.html', 188, 44);
  g.drawImage(A.web, 0, 0, 2400, 1562, 0, 72, 1600, 1041);
  return c;
}

function markdownShot() {
  // the start of the note the project wrote, long lines folded as an editor would
  const lines = A.md.split('\n').flatMap((l) => (l.length > 52 && !l.startsWith('$$') ? [l.slice(0, l.lastIndexOf(' ', 52)), l.slice(l.lastIndexOf(' ', 52) + 1)] : [l.length > 56 ? l.slice(0, 54) + ' …' : l])).map((l) => (l.length > 54 ? l.slice(0, 52) + ' …' : l)).slice(0, 24);
  const c = canvas(1100, 1150), g = c.getContext('2d');
  g.fillStyle = '#101413'; g.fillRect(0, 0, 1100, 1150);
  g.fillStyle = '#1b2220'; g.fillRect(0, 0, 1100, 72);
  g.fillStyle = '#cfe0d8'; g.font = '26px Mono'; g.fillText('why-sunsets-turn-red.md', 40, 46);
  g.font = '28px Mono';
  lines.forEach((l, i) => { g.fillStyle = l.startsWith('#') ? '#5edca8' : l === '---' || l.startsWith('|') ? '#8aa79a' : l.startsWith('$$') ? '#ffc56b' : '#dbe5e0'; g.fillText(l, 56, 134 + i * 43); });
  return c;
}

function phoneShot() {
  const a = A['phone-1'], b = A['phone-2'];
  const c = canvas(a.width, a.height * 2), g = c.getContext('2d');
  g.drawImage(a, 0, 0); g.drawImage(b, 0, a.height);
  return c;
}

function miniPage(s, i) {
  const c = canvas(300, 424), g = c.getContext('2d');
  g.fillStyle = '#fbfdfc'; g.fillRect(0, 0, 300, 424);
  const accent = i % 3 === 1 ? '#c15f3c' : '#0e9f6e';
  g.fillStyle = accent; g.font = '600 13px Inter'; g.fillText(i % 3 === 1 ? 'CLAUDE' : 'CHATGPT', 24, 38);
  g.fillStyle = '#1f2328'; g.font = '700 27px Tight';
  let line = '', y = 74;
  for (const w of s.split(' ')) { if (g.measureText(line + w).width > 252 && line) { g.fillText(line.trim(), 24, y); y += 31; line = ''; } line += w + ' '; }
  g.fillText(line.trim(), 24, y);
  g.fillStyle = '#e8f0fc'; rr(g, 24, y + 22, 252, 34, 8); g.fill();
  for (let k = 0; y + 76 + k * 15 < 396; k++) { g.fillStyle = k % 8 === 5 ? accent : '#c9d0cc'; g.fillRect(24, y + 76 + k * 15, k % 8 === 5 ? 90 : 160 + rnd(i * 31 + k) * 92, 6); }
  return c;
}

// ---------- the film ----------
const PH = 980, PW = (PH * 2121) / 3000; // the page on screen
const onPage = ([x0, y0, x1, y1], cx = 0, cy = 0, h = PH) => {
  const w = (h * 2121) / 3000;
  return { x: cx + ((x0 + x1) / 2 / 2121 - 0.5) * w, y: cy + (0.5 - (y0 + y1) / 2 / 3000) * h, w: ((x1 - x0) / 2121) * w, h: ((y1 - y0) / 3000) * h };
};
const cam = { x: 0, y: 0, z: 1, rx: 0, ry: 0 };
let overlay;

// S1: you asked, it answered, it scrolled away
function s1(t) {
  if (t >= 7.4) return;
  const gone = inn(p(t, 4.7, 7.2));
  ribbon.m.visible = t > 1.2;
  ribbon.u.reveal.value = lerp(700, 2700, io(p(t, 1.4, 3.4)));
  const far = io(p(t, 2.6, 4.8));
  ribbon.u.scroll.value = lerp(0, 330, io(p(t, 1.8, 4.9))) + gone * 7400;
  ribbon.u.opacity.value = p(t, 1.3, 1.8) * (1 - p(t, 6.6, 7.2));
  ribbon.u.bend.value = far;
  ribbon.m.position.set(lerp(0, 330, far), 0, lerp(0, -260, far));
  ribbon.m.rotation.set(lerp(0, -0.12, far), lerp(0, -0.42, far), lerp(0, 0.04, far));
  overlay = () => {
    // the question, typed large, then it takes its place in the chat
    const k = io(p(t, 1.15, 1.75));
    if (t < 1.85) {
      const s = 'Why is the sunset red?';
      const size = lerp(76, 34, k);
      ctx.save();
      ctx.globalAlpha = 1 - p(t, 1.55, 1.85);
      ctx.font = `500 ${size}px Inter`;
      const w = ctx.measureText(s).width + size * 1.4;
      const cx = lerp(960, 1140, k), cy = lerp(540, 250, k);
      ctx.fillStyle = '#33373e'; rr(ctx, cx - w / 2, cy - size, w, size * 2, size); ctx.fill();
      const n = Math.round(s.length * p(t, 0.1, 0.95));
      ctx.fillStyle = '#eef2f0'; ctx.textBaseline = 'middle';
      ctx.fillText(s.slice(0, n) + (t % 0.5 < 0.3 ? '▏' : ''), cx - w / 2 + size * 0.7, cy + 2);
      ctx.restore();
    }
    title('You asked.', 150, 470, t, 2.55, 5.0, { align: 'left', size: 118 });
    title('It answered.', 150, 610, t, 3.0, 5.0, { align: 'left', size: 118 });
    title('Brilliantly.', 150, 750, t, 3.75, 5.0, { align: 'left', size: 118, color: '#5edca8' });
    title('Then it scrolled away.', 960, 580, t, 5.15, 7.2, { size: 120, shadow: 40 });
  };
}

// S2: printing the web page
function s2(t) {
  if (t < 7.2 || t >= 12.5) return;
  const a = out(p(t, 7.25, 8.1)), b = out(p(t, 7.55, 8.4));
  const split = io(p(t, 9.35, 10.15)), away = inn(p(t, 11.6, 12.4));
  const w = 560, h = 792;
  const big = lerp(1, 1.75, split), sw = w * big, sh = h * big, gap = 62;
  C.print2.place(lerp(350, 0, split) + away * 900, lerp(lerp(-1200, -130, b), -sh / 2 - gap, split) - away * 700, -30, sw, sh, 1, 0, lerp(-0.12, 0, split), lerp(-0.045, 0, split) - away * 0.6);
  C.print1.place(lerp(-150, 0, split) - away * 900, lerp(lerp(1200, 10, a), sh / 2 + gap, split) + away * 700, 0, sw, sh, 1, 0, lerp(0.12, 0, split), lerp(0.035, 0, split) + away * 0.6);
  overlay = () => {
    const k = env(t, 7.3, 11.7);
    ctx.save(); ctx.globalAlpha = k;
    [['Ctrl', 1500, 150], ['P', 1690, 90]].forEach(([s, x, wd], i) => {
      const press = i === 1 ? env(t, 7.55, 8.0, 0.1) : env(t, 7.4, 8.0, 0.1);
      ctx.fillStyle = '#0b1b15'; rr(ctx, x, 74 + 10, wd + 20, 100, 18); ctx.fill();
      ctx.fillStyle = '#e9f0ec'; rr(ctx, x, 74 + press * 8, wd + 20, 100, 18); ctx.fill();
      ctx.fillStyle = '#122019'; ctx.font = '600 44px Inter'; ctx.textAlign = 'center'; ctx.fillText(s, x + (wd + 20) / 2, 140 + press * 8);
    });
    ctx.restore();
    // the cut
    const cut = env(t, 9.7, 11.6, 0.25);
    if (cut > 0) {
      ctx.save(); ctx.globalAlpha = cut; ctx.strokeStyle = '#ff5a48'; ctx.lineWidth = 6; ctx.setLineDash([22, 16]); ctx.lineDashOffset = -t * 60;
      const L = out(p(t, 9.8, 10.4));
      ctx.beginPath(); ctx.moveTo(330, 540); ctx.lineTo(330 + 1260 * L, 540); ctx.stroke();
      ctx.restore();
    }
    pill('A picture of a web page.', 60, 990, env(t, 8.2, 11.7), 54);
    pill('Cut in half.', 1860, 990, env(t, 10.0, 11.7), 80, '#ff8a7a', 'right');
  };
}

// S3: one button, and the conversation is set as type
const FLY = 14.55;
function s3(t) {
  if (t < 11.9 || t >= 19.5) return;
  const enter = out(p(t, 12.0, 12.9));
  const centre = io(p(t, 18.3, 19.2));
  const cw = 630, cs = cw / chat.col.w, ch = chat.col.h * cs;
  const cx = lerp(-1500, -400, enter), top = ch / 2 + 6;
  const px = lerp(340, 0, centre);
  const paper = out(p(t, 14.45, 15.2));
  C.paper.place(px, lerp(-80, 0, paper), -4, PW, PH, paper);
  // chat window: its blocks leave one by one
  BLOCKS.forEach(([id, r], i) => {
    const b = chat[id];
    const from = { x: cx + (b.x + b.w / 2 - chat.col.w / 2) * cs, y: top - (b.y - chat.col.y + b.h / 2) * cs, w: b.w * cs, h: b.h * cs };
    const to = onPage(r, px, 0);
    const a = FLY + i * 0.27, k = io(p(t, a, a + 1.25));
    const arc = Math.sin(k * Math.PI);
    const k2 = C.blocks[i];
    k2.u.mixv.value = clamp((k - 0.3) / 0.45);
    const land = env(t, a + 1.2, a + 1.55, 0.1);
    if (t < 18.95) k2.place(lerp(from.x, to.x, k), lerp(from.y, to.y, k) + arc * 90, arc * (260 + 60 * rnd(i)), lerp(from.w, to.w, k), lerp(from.h, to.h, k), 1, arc * -0.35, arc * (0.55 - rnd(i + 4) * 0.3), arc * (rnd(i) - 0.5) * 0.25);
    k2.s.material.opacity = arc * 0.5 + 0.0;
    k2.u.glow.value = land;
  });
  // the finished page: cover and names appear around the blocks
  const full = p(t, 17.9, 18.8);
  if (t < 19.3) C.page.place(px, 0, 0, PW, PH, full);
  // popup
  const up = back(p(t, 12.35, 13.15)), leave = io(p(t, 14.5, 15.2));
  const ph = 930, pw = (ph * 360) / 600;
  const press = env(t, 14.32, 14.55, 0.08);
  const popx = 400 + leave * 1000, popy = lerp(-1200, 0, up);
  C.popup.place(popx, popy, 40 + 0, pw * (1 - press * 0.012), ph * (1 - press * 0.012), 1 - p(t, 15.0, 15.3), 0, -0.1 - leave * 0.6, 0);
  overlay = () => {
    // cursor and click on "Export PDF"
    const k = io(p(t, 13.15, 14.25));
    const s = ph / 600;
    const proj = 2015 / (2015 - 40);
    const bx = 960 + (popx + (popupBox.x + popupBox.w * 0.55 - 180) * s) * proj, by = 540 - (popy + (300 - popupBox.y - popupBox.h * 0.55) * s) * proj;
    if (t > 13.1 && t < 14.9) {
      const x = lerp(1780, bx, k), y = lerp(560, by, k) + Math.sin(k * Math.PI) * 60;
      const ring = p(t, 14.4, 14.85);
      if (ring > 0) { ctx.save(); ctx.globalAlpha = 1 - ring; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8 * (1 - ring) + 1; ctx.beginPath(); ctx.arc(x, y, 20 + ring * 150, 0, 7); ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.translate(x, y); ctx.scale(1.9 - press * 0.3, 1.9 - press * 0.3); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 12;
      const path = new Path2D('M0 0 L0 30 L8 23 L13 34 L19 31 L14 21 L24 21 Z');
      ctx.fillStyle = '#fff'; ctx.fill(path); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.6; ctx.stroke(path); ctx.restore();
    }
    if (t < 15.0) {
      text('Chat2PDF', 690, 70 + (1 - out(p(t, 12.3, 12.9))) * 20, { size: 44, o: env(t, 12.3, 15.0), color: '#a9f0d0' });
    }
    title('Typeset,', 130, 500, t, 16.9, 18.45, { align: 'left', size: 150 });
    title('not printed.', 130, 660, t, 17.2, 18.45, { align: 'left', size: 150, color: '#5edca8' });
    // light passing over the finished page
    const sweep = p(t, 18.0, 19.0);
    if (sweep > 0 && sweep < 1) {
      const sx = 960 + px - PW / 2;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, 50, PW, PH); ctx.clip(); ctx.globalCompositeOperation = 'source-over';
      const y = lerp(-200, 1280, sweep);
      const g = ctx.createLinearGradient(0, y - 160, 0, y + 20);
      g.addColorStop(0, 'rgba(40,220,150,0)'); g.addColorStop(1, 'rgba(40,220,150,.28)');
      ctx.fillStyle = g; ctx.fillRect(sx, y - 160, PW, 180); ctx.fillStyle = '#35d99a'; ctx.fillRect(sx, y + 20, PW, 4); ctx.restore();
    }
  };
}

// S4: close up on the real page
function s4(t) {
  if (t < 19.2 || t >= 28.0) return;
  const focus = (r, z, dx = 0) => { const q = onPage(r); return { x: q.x + dx, y: q.y, z }; };
  const keys = [
    [19.2, { x: 0, y: 0, z: 1 }], [20.15, focus(page.patches.eq, 6.1)], [21.35, focus(page.patches.eq, 6.7)],
    [22.05, focus([195, 1712, 1925, 2020], 2.75)], [23.0, focus([195, 1712, 1925, 2020], 2.9)],
    [23.65, focus(page.patches.dia, 2.75)], [25.0, focus(page.patches.dia, 2.95)],
    [25.75, focus([195, 1055, 1925, 1250], 2.55, 55)], [27.1, focus([195, 1055, 1925, 1250], 2.7, 60)], [28.0, { x: 0, y: 0, z: 1 }],
  ];
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [ta, a] = keys[i], [tb, b] = keys[i + 1];
  const k = io(p(t, ta, tb));
  cam.x = lerp(a.x, b.x, k); cam.y = lerp(a.y, b.y, k); cam.z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), k));
  const tilt = env(t, 19.6, 27.95, 0.8);
  cam.ry = Math.sin((t - 19.2) * 0.9) * 0.16 * tilt;
  cam.rx = (0.06 + Math.cos((t - 19.2) * 0.7) * 0.05) * tilt;
  {
    C.page.place(0, 0, 0, PW, PH, 1);
    for (const [r, c] of C.patches) { const q = onPage(r); c.place(q.x, q.y, 0.3, q.w, q.h, p(t, 19.3, 19.7) * (1 - p(t, 27.3, 27.6))); }
  }
  overlay = () => {
    // text selection, over the real word boxes
    const sel = p(t, 25.7, 27.0);
    if (sel > 0 && t < 27.2) {
      const words = page.words.filter((w) => w[1] > 1140 && w[3] < 1255);
      const lines = [...new Set(words.map((w) => w[5] + ':' + w[6]))].map((key) => { const l = words.filter((w) => w[5] + ':' + w[6] === key); return [Math.min(...l.map((w) => w[0])), Math.min(...l.map((w) => w[1])), Math.max(...l.map((w) => w[2])), Math.max(...l.map((w) => w[3]))]; });
      const total = lines.reduce((s, l) => s + l[2] - l[0], 0);
      let left = total * io(sel);
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#a9cdfd';
      for (const [x0, y0, x1, y1] of lines) {
        const wpx = Math.min(x1 - x0, left); left -= wpx;
        if (wpx <= 0) break;
        const pts = [[x0, y0], [x0 + wpx, y0], [x0 + wpx, y1], [x0, y1]].map(([x, y]) => { const q = onPage([x, y, x, y]); const v = new THREE.Vector3(q.x, q.y, 0.4).project(camera); return [(v.x + 1) * 960, (1 - v.y) * 540]; });
        ctx.beginPath(); pts.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill();
      }
      ctx.restore();
    }
    // bookmarks, as the PDF itself lists them
    const bm = out(p(t, 26.05, 26.6)) * (1 - p(t, 27.05, 27.35));
    if (bm > 0) {
      const x = 1920 - 560 * bm;
      ctx.save(); ctx.fillStyle = 'rgba(10,22,18,.96)'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; rr(ctx, x, 130, 620, 820, 24); ctx.fill(); ctx.restore();
      text('Bookmarks', x + 46, 210, { size: 38, align: 'left' });
      page.toc.forEach(([lvl, s], i) => {
        const o = p(t, 26.25 + i * 0.12, 26.55 + i * 0.12);
        let label = s; if (label.length > 34 - lvl * 2) label = label.slice(0, 33 - lvl * 2).trim() + '…';
        text(label, x + 46 + (lvl - 1) * 40, 300 + i * 108, { size: 27, weight: lvl === 1 ? 600 : 400, family: 'Inter', align: 'left', color: lvl === 1 ? '#e8f3ee' : '#8fbfa9', o });
        ctx.fillStyle = `rgba(94,220,168,${0.18 * o})`; ctx.fillRect(x + 46, 340 + i * 108, 474, 1.5);
      });
    }
    [['REAL EQUATIONS · VECTOR', 19.9, 21.55], ['CODE, COLOURED', 21.75, 23.25], ['MERMAID DIAGRAMS, DRAWN', 23.45, 25.3], ['SELECTABLE TEXT · BOOKMARKS', 25.5, 27.2]].forEach(([s, a, b]) => tag(s, 70, 1010, env(t, a, b, 0.25)));
  };
}

// S5: the formats
function s5(t) {
  if (t < 28.0 || t >= 36.2) return;
  const docs = [
    { c: C.page, at: 27.6, w: PW, h: PH, label: 'PDF' },
    { c: C.word, at: 29.7, w: (PH * 1556) / 2200, h: PH, label: 'Word' },
    { c: C.web, at: 32.85, w: 1200, h: (1200 * 1150) / 1600, label: 'Web page' },
    { c: C.md, at: 34.25, w: 900, h: (900 * 1150) / 1100, label: 'Markdown' },
  ];
  const line = io(p(t, 35.0, 35.7));
  const gone = inn(p(t, 35.75, 36.15));
  const slots = [[-690, 0.55], [-260, 0.55], [230, 0.36], [700, 0.4]];
  docs.forEach((d, i) => {
    const inK = i ? out(p(t, d.at, d.at + 0.7)) : 1;
    // every later arrival pushes the earlier ones to the left
    let pushed = 0;
    for (let j = i + 1; j < docs.length; j++) pushed += io(p(t, docs[j].at, docs[j].at + 0.7));
    let x = lerp(1900, 0, inK) - pushed * 640, y = 0, z = -pushed * 420, s = 1, ry = lerp(-0.7, 0, inK) + Math.min(pushed, 1) * 0.42;
    x = lerp(x, slots[i][0], line); y = lerp(y, 30, line); z = lerp(z, 0, line); s = lerp(1, slots[i][1], line); ry = lerp(ry, 0, line);
    d.c.place(x, y - gone * 1400 * (1 + i * 0.1), z, d.w * s, d.h * s, i && t < d.at ? 0 : 1, 0, ry, 0);
    d.x = x;
  });
  // closing in on Word's own equation
  const zoom = env(t, 30.55, 32.75, 0.7);
  cam.z = 1 + zoom * 1.75;
  const eq = { x: (778 / 1556 - 0.5) * docs[1].w, y: (0.5 - 893 / 2200) * docs[1].h };
  cam.x = eq.x * zoom; cam.y = eq.y * zoom;
  overlay = () => {
    const lab = [['PDF', 27.9, 29.6], ['Word', 29.95, 32.75], ['Web page', 33.0, 34.2], ['Markdown', 34.45, 35.0]];
    for (const [s, a, b] of lab) pill(s, 70, 150, env(t, a, b, 0.25), 84);
    if (zoom > 0.6) {
      const o = p(zoom, 0.6, 1);
      const sc = 2015 / (2015 / cam.z);
      const x0 = 960 + (-182 / 1556) * docs[1].w * sc, x1 = 960 + (182 / 1556) * docs[1].w * sc, y0 = 540 - (42 / 2200) * PH * sc, y1 = 540 + (42 / 2200) * PH * sc;
      ctx.save(); ctx.globalAlpha = o; ctx.strokeStyle = '#2b579a'; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      if (t % 0.7 < 0.42) { ctx.fillStyle = '#111'; ctx.fillRect(x1 - 26, y0 + 22, 4, y1 - y0 - 44); }
      ctx.restore();
      tag('STILL AN EQUATION YOU CAN EDIT', 960, 960, o, 'center');
    }
    docs.forEach((d, i) => text(d.label, 960 + slots[i][0], 900, { size: 44, o: line * (1 - gone) }));
    title('One chat. Any format.', 960, 1010, t, 35.1, 36.1, { size: 54, color: '#a9f0d0', fade: 0.25 });
  };
}

// S6: five looks, on the beat
const LOOKS = [['Classic', 36.0], ['Studio', 36.55], ['Academic', 37.2], ['Editorial', 38.0], ['Terminal', 38.8]];
function s6(t) {
  if (t < 36.0 || t >= 40.9) return;
  const fan = io(p(t, 39.45, 40.15)), gone = inn(p(t, 40.45, 40.9));
  C.looks.forEach((c, i) => {
    const at = LOOKS[i][1], next = LOOKS[i + 1]?.[1] ?? 99;
    if (t < at) return;
    const k = out(p(t, at, at + 0.38));
    const under = p(t, next, next + 0.38);
    const x = lerp(lerp(1500, 330, k), 330 - under * 26, 1), y = 0;
    const fx = (i - 2) * 368, fr = (2 - i) * 0.035;
    c.place(lerp(x, fx, fan), lerp(y, -40 - Math.abs(i - 2) * 26, fan) - gone * 1400, lerp(-under * 30, 0, fan), lerp(PW, PW * 0.5, fan), lerp(PH, PH * 0.5, fan), 1, 0, lerp(lerp(-0.6, -0.12, k), 0, fan), lerp((1 - k) * -0.2, fr, fan));
    c.u.dim.value = under * 0.35 * (1 - fan);
  });
  overlay = () => {
    LOOKS.forEach(([n, at], i) => title(n, 140, 590, t, at, LOOKS[i + 1]?.[1] ?? 39.45, { align: 'left', size: 150, fade: 0.14, color: ['#f3f8f5', '#d8dcdc', '#f1e9d8', '#ff9478', '#5edca8'][i] }));
    if (t < 39.4) tag('FIVE LOOKS', 146, 420, env(t, 36.1, 39.4));
    LOOKS.forEach(([n], i) => text(n, 960 + (i - 2) * 368, 920, { size: 36, o: fan * (1 - gone), weight: 600 }));
    title('Five looks. Light or dark.', 960, 100, t, 39.6, 40.8, { size: 62, fade: 0.25 });
  };
}

// S7: easier to read; fits a phone
function s7(t) {
  if (t < 40.8 || t >= 45.8) return;
  if (t < 43.9) {
    const inK = out(p(t, 40.8, 41.4)), off = inn(p(t, 43.25, 43.85));
    C.dys.u.wipe.value = io(p(t, 41.45, 42.5));
    cam.z = 1 + io(p(t, 41.0, 42.4)) * 0.45;
    cam.y = io(p(t, 41.0, 42.4)) * 130;
    C.dys.place(230 - off * 1500, lerp(-1200, 0, inK), 0, PW, PH, 1);
  }
  if (t >= 43.25) {
    const k = out(p(t, 43.3, 44.1)), gone = inn(p(t, 45.3, 45.75));
    const h = 900, w = (h * 255) / 510;
    const x = lerp(1500, 330, k) - gone * 1900, rz = (1 - k) * -0.4;
    C.phone.place(x, 0, 0, w + 30, h + 30, 1, 0, -0.22, rz);
    C.phone.u.dim.value = 0.92;
    const scroll = io(p(t, 43.9, 45.4)) * 0.3;
    const map = C.screen.u.map.value;
    map.repeat.set(1, 1);
    C.screen.place(x, 0, 2, w, h, 1, 0, -0.22, rz);
    C.screen.m.geometry.attributes.uv.array.set([0, 1 - scroll, 1, 1 - scroll, 0, 0.5 - scroll, 1, 0.5 - scroll]);
    C.screen.m.geometry.attributes.uv.needsUpdate = true;
  }
  overlay = () => {
    title('Easier to read.', 120, 520, t, 41.0, 43.3, { align: 'left', size: 104 });
    [['Dyslexia-friendly', 41.55], ['ADHD focus', 41.75], ['Low vision', 41.95], ['Visual stress', 42.15]].forEach(([s, a], i) =>
      text((i ? '○  ' : '●  ') + s, 130, 620 + i * 62, { size: 36, weight: i ? 400 : 600, family: 'Inter', align: 'left', color: i ? '#8fb3a3' : '#5edca8', o: env(t, a, 43.3, 0.25) }));
    title('Made for a phone.', 150, 520, t, 43.55, 45.55, { align: 'left', size: 104 });
    title('No zooming. No sideways scrolling.', 156, 600, t, 43.8, 45.55, { align: 'left', size: 40, weight: 600, color: '#8fb3a3', track: 0 });
  };
}

// S8: a pasted key is hidden
function s8(t) {
  if (t < 45.6 || t >= 53.2) return;
  const k = out(p(t, 45.65, 46.4)), gone = inn(p(t, 52.55, 53.1));
  const w = 1600, h = (w * A['sec-raw'].height) / A['sec-raw'].width;
  const z = 1 + p(t, 46.4, 52.5) * 0.07;
  C.secret.u.wipe.value = io(p(t, 48.95, 49.65));
  C.secret.place(0, lerp(-1100, -20, k) - gone * 1300, 0, w * z, h * z, 1, lerp(0.5, 0.04, k), Math.sin(t * 0.6) * 0.04, 0);
  bg.material.uniforms.red.value = env(t, 46.6, 49.5, 0.8) * 0.55;
  overlay = () => {
    title('A secret key, in the chat?', 960, 170, t, 46.0, 49.0, { size: 82 });
    title('Hidden before the file is written.', 960, 170, t, 49.3, 52.6, { size: 82, color: '#5edca8' });
    const sweep = p(t, 48.95, 49.65);
    if (sweep > 0 && sweep < 1) {
      const x = 960 - (w * z) / 2 + w * z * io(sweep), hh = h * z;
      ctx.save(); const g = ctx.createLinearGradient(x - 120, 0, x, 0); g.addColorStop(0, 'rgba(40,220,150,0)'); g.addColorStop(1, 'rgba(40,220,150,.55)');
      ctx.fillStyle = g; ctx.fillRect(x - 120, 560 - hh / 2, 120, hh); ctx.fillStyle = '#35d99a'; ctx.fillRect(x, 540 - hh / 2, 6, hh + 40); ctx.restore();
    }
    tag('ON BY DEFAULT · API KEYS, TOKENS, PRIVATE KEYS, PASSWORDS', 960, 960, env(t, 49.9, 52.5), 'center');
  };
}

// S9: no account, no server
function s9(t) {
  if (t < 52.8 || t >= 57.35) return;
  const k = out(p(t, 52.9, 53.6)), gone = inn(p(t, 56.85, 57.35));
  const s = lerp(1, 0.6, k);
  C.page.place(-430 - gone * 1200, -40, 0, PW * 0.62 * k, PH * 0.62 * k, k);
  overlay = () => {
    const o = env(t, 53.0, 57.35, 0.4);
    ctx.save(); ctx.globalAlpha = o; ctx.translate(-gone * 1200, 0);
    // a laptop around the page
    ctx.strokeStyle = '#d7e6df'; ctx.lineWidth = 8; ctx.lineJoin = 'round';
    const L = io(p(t, 53.1, 54.0));
    ctx.setLineDash([3200 * L, 3200]);
    rr(ctx, 180, 200, 700, 740 - 40, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(100, 930); ctx.lineTo(960, 930); ctx.stroke();
    ctx.restore();
    // the server that is not there
    const cut = io(p(t, 54.55, 55.0)), fall = inn(p(t, 54.9, 56.2));
    const so = o * (1 - p(t, 55.4, 56.2));
    ctx.save();
    ctx.globalAlpha = so;
    ctx.strokeStyle = '#6f8c80'; ctx.lineWidth = 5; ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 70;
    ctx.beginPath(); ctx.moveTo(900, 330); ctx.lineTo(1190 - cut * 110, 290 + cut * 60 + fall * 500); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1230 + cut * 110, 284 + cut * 60 + fall * 500); ctx.lineTo(1480, 243); ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(1630, 240 + fall * 800); ctx.rotate(fall * 0.7);
    for (let i = -1; i <= 1; i++) { ctx.fillStyle = '#16241e'; ctx.strokeStyle = '#6f8c80'; ctx.lineWidth = 4; rr(ctx, -130, i * 82 - 36, 260, 72, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6f8c80'; ctx.beginPath(); ctx.arc(-92, i * 82, 8, 0, 7); ctx.fill(); ctx.fillRect(20, i * 82 - 4, 80, 8); }
    ctx.restore();
    const x = 1 - p(t, 54.6, 54.8);
    if (cut > 0 && so > 0) { ctx.save(); ctx.globalAlpha = so * (1 - x); ctx.strokeStyle = '#ff6a55'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1170, 247); ctx.lineTo(1250, 327); ctx.moveTo(1250, 247); ctx.lineTo(1170, 327); ctx.stroke(); ctx.restore(); }
    title('No account.', 1100, 540, t, 53.05, 57.35, { align: 'left', size: 116 });
    title('No server.', 1100, 670, t, 54.55, 57.4, { align: 'left', size: 116 });
    title('Your computer does it all.', 1100, 780, t, 55.95, 57.4, { align: 'left', size: 62, color: '#5edca8' });
    text('The only optional request: a font file, for scripts such as Tamil or Chinese.', 1104, 860, { size: 23, weight: 400, family: 'Inter', align: 'left', color: '#7f9c90', o: env(t, 56.3, 57.4) });
  };
}

// S10: the whole history
function s10(t) {
  if (t < 57.35 || t >= 65.3) return;
  const back_ = io(p(t, 57.6, 62.6));
  cam.z = lerp(2.2, 0.9, back_);
  cam.rx = lerp(0.45, 0.1, back_);
  cam.ry = lerp(-0.35, 0.06, back_);
  cam.x = lerp(-260, 0, back_);
  const search = p(t, 60.0, 60.7), pick = io(p(t, 60.6, 61.4)), zip = io(p(t, 62.8, 63.9)), gone = p(t, 64.3, 64.9);
  let n = 0;
  const hits = C.wall.filter((w) => C.hit(w.i) && w.c >= 3 && w.c <= 11 && w.r >= 1 && w.r <= 5).slice(0, 7);
  for (const w of C.wall) {
    const a = 57.3 + rnd(w.c * 17 + w.r) * 0.9, k = out(p(t, a, a + 0.8));
    let x = (w.c - 7) * 196 + (w.r % 2) * 40, y = (3 - w.r) * 268, z = -(1 - k) * 2500;
    const h = hits.indexOf(w);
    let o = k * (1 - gone);
    w.k.u.dim.value = 0;
    w.k.u.glow.value = 0;
    if (h >= 0) {
      z += pick * 190; w.k.u.glow.value = pick * (1 - zip);
      const hx = (h - (hits.length - 1) / 2) * 190, hy = -60;
      x = lerp(x, hx, zip); y = lerp(y, hy, zip); z = lerp(z, 260 + h * 3, zip);
      const stack = io(p(t, 63.5, 64.2));
      x = lerp(x, (h - 3) * 8, stack); y = lerp(y, -40 - (h - 3) * 8, stack);
    } else {
      w.k.u.dim.value = pick * 0.72;
      o *= 1 - zip * 0.65;
    }
    w.k.place(x, y, z, 168, 237, o, 0, 0, 0);
    if (h >= 0) { w.k.m.renderOrder += 4000; w.k.s.renderOrder += 4000; }
    n++;
  }
  overlay = () => {
    const o = env(t, 58.3, 64.5);
    const g = ctx.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, `rgba(4,14,11,${0.95 * o})`); g.addColorStop(1, 'rgba(4,14,11,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 260);
    title('Your whole history.', 960, 130, t, 58.35, 60.0, { size: 88 });
    const so = env(t, 60.0, 62.8, 0.25);
    if (so > 0) {
      ctx.save(); ctx.globalAlpha = so; ctx.fillStyle = '#f4faf7'; rr(ctx, 660, 66, 600, 92, 46); ctx.fill();
      ctx.strokeStyle = '#12835b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(720, 108, 17, 0, 7); ctx.moveTo(733, 121); ctx.lineTo(747, 135); ctx.stroke(); ctx.restore();
      text('light'.slice(0, Math.round(5 * search)) + (t % 0.6 < 0.35 ? '|' : ''), 780, 127, { size: 46, weight: 500, family: 'Inter', align: 'left', color: '#14201b', o: so });
    }
    title('Keep what matters.', 960, 130, t, 62.85, 64.6, { size: 88, color: '#5edca8' });
    tag('FROM THE DATA EXPORT CHATGPT OR CLAUDE EMAILS YOU', 960, 1010, env(t, 58.9, 62.6), 'center');
    tag('ONE ZIP, WITH AN INDEX PAGE', 960, 830, env(t, 63.6, 64.6), 'center');
  };
}

// S11: the name
function s11(t) {
  if (t < 64.4) return;
  const k = out(p(t, 64.6, 65.6));
  const drift = (t - 64.4) * 3;
  const side = [[C.looks[2], -790, 210, 0.16], [C.looks[3], -760, -270, -0.08], [C.looks[4], 790, 200, -0.16], [C.dys, 770, -280, 0.08]];
  side.forEach(([c, x, y, rz], i) => {
    c.u.wipe.value = c === C.dys ? 1.01 : 0;
    c.u.dim.value = 0.3;
    const a = out(p(t, 65.0 + i * 0.15, 66.4 + i * 0.15));
    c.place(x * (1 + (1 - a)), y + drift * (i % 2 ? 1 : -0.6), -60 - i * 5, PW * 0.42, PH * 0.42, a * 0.9, 0, x < 0 ? 0.4 : -0.4, rz);
  });
  overlay = () => {
    const s = back(p(t, 64.7, 65.5));
    if (s > 0) { ctx.save(); ctx.globalAlpha = k; ctx.translate(960, 232); ctx.scale(s, s); ctx.shadowColor = 'rgba(20,190,130,.55)'; ctx.shadowBlur = 70; ctx.drawImage(A.icon, -72, -72, 144, 144); ctx.restore(); }
    title('Chat2PDF', 960, 470, t, 65.35, 99, { size: 190, track: -7 });
    title('Every AI chat, typeset as a real document.', 960, 572, t, 67.85, 99, { size: 54, weight: 600, color: '#a9f0d0', track: -0.5 });
    const names = A.logos.length;
    A.logos.forEach(([n, im, c], i) => {
      const o = out(p(t, 68.9 + i * 0.14, 69.5 + i * 0.14));
      if (o <= 0) return;
      const x = 960 + (i - (names - 1) / 2) * 178, y = 668 + (1 - o) * 26;
      ctx.save(); ctx.globalAlpha = o; ctx.fillStyle = '#f2f7f4'; rr(ctx, x - 38, y - 38, 76, 76, 20); ctx.fill(); ctx.drawImage(im, x - 24, y - 24, 48, 48); ctx.restore();
      text(n, x, y + 74, { size: 22, weight: 500, family: 'Inter', color: '#b9cfc5', o });
    });
    const f = out(p(t, 72.1, 72.8));
    if (f > 0) {
      ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = '#35d99a'; rr(ctx, 960 - 290, 808 + (1 - f) * 20, 580, 84, 42); ctx.fill(); ctx.restore();
      text('Free and open source', 960, 864 + (1 - f) * 20, { size: 40, color: '#04150e', o: f });
      text('Chrome Web Store   ·   Web version, nothing to install   ·   MIT', 960, 946, { size: 28, weight: 500, family: 'Inter', color: '#e3efe9', o: p(t, 72.8, 73.4) });
      text('github.com/Keerthivasan-Venkitajalam/chat2pdf', 960, 994, { size: 25, weight: 400, family: 'Mono', color: '#7fd9b4', o: p(t, 73.1, 73.7) });
    }
    text('Gemini, Perplexity, Grok and DeepSeek support is experimental. An independent project; names and logos belong to their owners.', 960, 1052, { size: 18, weight: 400, family: 'Inter', color: '#6d877c', o: p(t, 70.0, 70.8) });
  };
}

const SCENES = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11];

function draw(t) {
  order = 0;
  for (const c of all) { c.g.visible = false; c.u.wipe.value = 0; c.u.dim.value = 0; c.u.glow.value = 0; c.u.mixv.value = 0; }
  ribbon.m.visible = false;
  Object.assign(cam, { x: 0, y: 0, z: 1, rx: 0, ry: 0 });
  const u = bg.material.uniforms;
  u.t.value = t; u.red.value = env(t, 9.5, 11.8, 0.6) * 0.45;
  u.warm.value = env(t, 36, 45.5, 1.5) * 0.5;
  u.lift.value = env(t, 14.4, 16.5, 0.25) * 0.9 + env(t, 65, 76.8, 1) * 0.35;
  dust.position.set(0, ((t * 12) % 200) - 100, 0);
  dust.rotation.z = Math.sin(t * 0.05) * 0.05;

  const overlays = [];
  for (const s of SCENES) { overlay = null; s(t); if (overlay) overlays.push(overlay); }

  const dist = D / cam.z;
  camera.position.set(cam.x + Math.sin(cam.ry) * dist, cam.y - Math.sin(cam.rx) * dist, Math.cos(cam.ry) * Math.cos(cam.rx) * dist);
  camera.lookAt(cam.x, cam.y, 0);
  camera.updateMatrixWorld();
  gl.render(scene, camera);
  ctx.drawImage(gl.domElement, 0, 0);
  for (const o of overlays) o();
  // the drop, and the cuts, breathe a little light
  const flash = Math.max(0, 1 - Math.abs(t - 14.45) / 0.18) * 0.2 + Math.max(0, 1 - Math.abs(t - 7.22) / 0.12) * 0.5 + Math.max(0, 1 - Math.abs(t - 64.8) / 0.3) * 0.3;
  if (flash > 0) { ctx.fillStyle = `rgba(214,255,236,${flash})`; ctx.fillRect(0, 0, W, H); }
  const black = Math.max(1 - p(t, 0, 0.35), p(t, 76.1, 76.75));
  if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
}

// fast passages get motion blur: several instants averaged into one frame
const FAST = [[5.2, 7.2], [11.6, 12.6], [14.6, 17.4], [19.3, 20.2], [21.4, 22.1], [23.0, 23.7], [25.1, 25.8], [27.2, 28.0], [29.7, 30.5], [32.8, 33.6], [34.3, 35.7], [35.8, 37.0], [37.2, 37.5], [38.0, 38.3], [38.8, 39.1], [40.4, 41.4], [43.3, 44.1], [45.3, 46.3], [52.5, 53.2], [57.2, 58.6]];
window.frame = (t) => {
  const n = FAST.some(([a, b]) => t >= a && t <= b) ? 14 : 1;
  if (n === 1) { draw(t); return final.toDataURL('image/jpeg', 0.94); }
  for (let i = 0; i < n; i++) {
    draw(t + (i / n - 0.5) / 62);
    actx.globalAlpha = 1 / (i + 1);
    actx.drawImage(final, 0, 0);
  }
  return acc.toDataURL('image/jpeg', 0.94);
};
window.ready = load();
