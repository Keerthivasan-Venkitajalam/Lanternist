// The film's renderer. Every frame is a pure function of film time: it averages N sub-frames
// with jittered shutter, lens, pixel and key light (motion blur, depth of field, AA, soft shadows).
import * as THREE from 'three';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {shots, DURATION, overlay} from './shots.js';

const W3 = 1920, H3 = 1080;
const json = u => fetch(u).then(r => r.json());
const [parts, world, run] = await Promise.all([json('/src/viewer.json'), json('/src/data/world.json'), json('/src/data/run.json')]);
const views = await fetch('/src/data/views.npy').then(r => r.arrayBuffer()).then(b => {
  const u = new Uint8Array(b); const n = u[8] + 256 * u[9]; return u.subarray(10 + n);
});
const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const [imClean, imDirty, imGloss] = await Promise.all(['clean.jpg', 'dirty.jpg', 'gloss.png'].map(f => img('/src/data/' + f)));
await Promise.all([document.fonts.load('700 40px IT'), document.fonts.load('400 40px In'), document.fonts.load('600 40px In')]);
const TW = world.W, TH = world.H;

// ---------------------------------------------------------------- renderer
const glc = document.createElement('canvas');
const gl = new THREE.WebGLRenderer({canvas: glc, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true});
gl.setSize(W3, H3, false);
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
const ctx = document.getElementById('out').getContext('2d');
const dbg = gl.getContext().getExtension('WEBGL_debug_renderer_info');
window.gpu = gl.getContext().getParameter(dbg.UNMASKED_RENDERER_WEBGL);

const scene = new THREE.Scene();
const BG = new THREE.Color('#05070a');
scene.background = BG;
scene.fog = new THREE.Fog(BG, 3.2, 7.5);
const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.01, 30);

// studio to reflect
{
  const e = new THREE.Scene();
  const q = (w, h, x, y, z, c, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide}));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m);
  };
  e.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({color: new THREE.Color('#1c222d'), side: THREE.BackSide})));
  q(5, 3, -2, 8, 1, '#ffe2bd', 3.2);   // lamp above
  q(1.2, 7, -8, 2.5, 3, '#8fb4ff', 1.8); // cool strip
  q(1.0, 8, 8, 2, -3, '#ffb46b', 2.2);   // warm strip
  q(7, 1.0, 0, 2.5, -9, '#dfe8ff', 1.2);
  for (const [x, z] of [[0, -9.5], [9.5, 0], [-9.5, 0], [0, 9.5]]) q(19, 2.2, x, 0.9, z, '#4a5264', 1.0);
  q(4, 2.5, 3, 3, 8, '#cfd8ea', 1.0); q(2, 2, -6, 5, -6, '#ffd7a8', 1.4); q(14, 2, 0, -1.5, 9, '#6a5a48', 1.0);
  const g = new THREE.PMREMGenerator(gl);
  scene.environment = g.fromScene(e, 0.02).texture;
  scene.environmentIntensity = 0.5;
}
const hemi = new THREE.HemisphereLight('#9db4d8', '#2a1c12', 0.35); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe6c4', 2.6);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, {left: -1, right: 1, top: 1, bottom: -1, near: 0.3, far: 5});
key.shadow.bias = -0.00015; key.shadow.normalBias = 0.0012;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight('#7ea6ff', 0.9); rim.position.set(-1.2, 0.7, -1.8); scene.add(rim);
const lamp = new THREE.SpotLight('#ffd9a8', 0, 5, 0.75, 0.9, 1.6); lamp.position.set(TW / 2, 1.5, -TH / 2); lamp.target.position.set(TW / 2, 0, -TH / 2); scene.add(lamp, lamp.target);

const std = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.5, ...o});
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; return q; };
const canvasTex = (w, h, draw, srgb = true) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ---------------------------------------------------------------- the void under the table
{
  const pool = canvasTex(1024, 1024, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, '#15120f'); r.addColorStop(0.35, '#0c0c0e'); r.addColorStop(1, '#05070a'); g.fillStyle = r; g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(255,214,140,.035)'; g.lineWidth = 2;
    for (let i = 0; i <= 32; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, w); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
  });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({map: pool, fog: true}));
  f.rotation.x = -Math.PI / 2; f.position.set(TW / 2, -1.4, -TH / 2); scene.add(f);
}
// dust in the lamp light
const dust = (() => {
  const n = 900, p = new Float32Array(n * 3); let s = 5;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) p.set([TW / 2 + (rnd() - .5) * 3.4, -0.6 + rnd() * 1.7, -TH / 2 + (rnd() - .5) * 2.6], 3 * i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const dot = canvasTex(32, 32, c => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); });
  const q = new THREE.Points(g, new THREE.PointsMaterial({map: dot, color: '#ffdcae', size: 0.006, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending}));
  scene.add(q); return q;
})();

// ---------------------------------------------------------------- the table
const NX = Math.floor(TW / 0.005), NY = Math.floor(TH / 0.005);
const wipeTex = canvasTex(NX, NY, null, false); const wipeG = wipeTex.image.getContext('2d');
const trailTex = canvasTex(700, 430, null, false); const trailG = trailTex.image.getContext('2d');
const tex = (i, srgb) => { const t = new THREE.Texture(i); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.needsUpdate = true; return t; };
const uni = {tClean: {value: tex(imClean, true)}, tWipe: {value: wipeTex}, tTrail: {value: trailTex}, tGloss: {value: tex(imGloss, false)}, uTrail: {value: 0}, uWipeAll: {value: 0}};
const topMat = new THREE.MeshStandardMaterial({map: tex(imDirty, true), roughness: 0.46, metalness: 0, bumpMap: tex(imGloss, false), bumpScale: 0.0022});
topMat.onBeforeCompile = s => {
  Object.assign(s.uniforms, uni);
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform sampler2D tClean,tWipe,tTrail,tGloss;uniform float uTrail,uWipeAll;')
    .replace('#include <map_fragment>', `
      float wp=max(texture2D(tWipe,vMapUv).r,uWipeAll); wp=smoothstep(.15,.85,wp);
      vec4 dc=texture2D(map,vMapUv), cc=texture2D(tClean,vMapUv);
      diffuseColor*=mix(dc,cc,wp);
      float gloss=texture2D(tGloss,vMapUv).r*(1.-wp);
      vec2 tr=texture2D(tTrail,vMapUv).rg;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness;\nroughnessFactor=mix(roughnessFactor,.2,gloss); roughnessFactor=mix(roughnessFactor,.16,tr.r);')
    .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('dHdxy_fwd()', '(dHdxy_fwd()*(1.-max(texture2D(tWipe,vMapUv).r,uWipeAll)))'))
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.62,.08)*uTrail*(tr.g*.07);');
};
const plane = new THREE.PlaneGeometry(TW, TH);
{ const u = plane.attributes.uv, p = plane.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / TW + .5, p.getY(i) / TH + .5); }
// image row 0 is table y = 0, so no flip
for (const t of [topMat.map, topMat.bumpMap, uni.tClean.value, uni.tGloss.value, wipeTex, trailTex]) { t.flipY = false; t.needsUpdate = true; }
const table = new THREE.Group(); scene.add(table);
{
  const top = mesh(plane, topMat, TW / 2, 0.0002, -TH / 2); top.rotation.x = -Math.PI / 2; top.castShadow = false; table.add(top);
  table.add(mesh(new THREE.BoxGeometry(TW, 0.03, TH), std('#3d2a1c', {roughness: 0.6}), TW / 2, -0.0152, -TH / 2));
  for (const x of [0.09, TW - 0.09]) for (const z of [0.09, TH - 0.09]) table.add(mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.72, 24), std('#15181c', {metalness: 0.7, roughness: 0.35}), x, -0.39, -z));
}
// the edge, lit like a cliff line
const edgeMat = new THREE.MeshBasicMaterial({color: '#ffb21f', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false});
const haloTex = canvasTex(64, 64, (g) => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, '#fff'); r.addColorStop(.25, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const haloMat = new THREE.MeshBasicMaterial({color: '#ff9d14', map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
const edges = new THREE.Group(); table.add(edges);
{
  const side = (len, x, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    const line = new THREE.Mesh(new THREE.BoxGeometry(len + .004, 0.0035, 0.0035), edgeMat); line.position.set(0, -0.0018, 0.001); g.add(line);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.15), haloMat); halo.position.set(0, -0.078, 0.002); g.add(halo);
    g.userData.len = len; edges.add(g);
  };
  side(TW, TW / 2, 0, 0); side(TH, TW, -TH / 2, Math.PI / 2); side(TW, TW / 2, -TH, Math.PI); side(TH, 0, -TH / 2, -Math.PI / 2);
}

// ---------------------------------------------------------------- food on the table
const lumpy = (g, k, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + k * Math.sin(x * f + z * f * .7) * Math.cos(y * f * 1.3 - x * f * .4) + k * .6 * Math.sin(z * f * 2.1 + y * f); p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; };
const riceGeo = (() => { const g = new THREE.SphereGeometry(1, 16, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), taper = 1 - .22 * x * x; p.setXYZ(i, x * .0047, p.getY(i) * .00135 * taper, (p.getZ(i) * taper + .12 * x * x) * .00155); } g.computeVertexNormals(); return g; })();
const grainGeo = [riceGeo, lumpy(new THREE.IcosahedronGeometry(0.0031, 3), .2, 1900), new THREE.SphereGeometry(0.0018, 8, 6), new THREE.SphereGeometry(1, 10, 6).scale(0.0085, 0.0009, 0.0034)];
const grainMat = [new THREE.MeshPhysicalMaterial({color: '#f1ead2', roughness: 0.32, sheen: .4, sheenColor: '#fff7e0', emissive: '#2a2616'}), std('#d39c50', {roughness: 0.7}), std('#2a1a12', {roughness: 0.3}), std('#3c6a20', {roughness: 0.45})];
const wipeAt = new Map(); for (const [i, j, t] of run.wipes) wipeAt.set(j * NX + i, t);
const grainSets = [0, 1, 2, 3].map(k => {
  const list = world.grains.filter(g => g[2] === k);
  const m = new THREE.InstancedMesh(grainGeo[k], grainMat[k], list.length); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  const o = new THREE.Object3D();
  const items = list.map(([x, y, , a, s], n) => {
    o.position.set(x, [0.0016, 0.0022, 0.0018, 0.0012][k], -y); o.rotation.set(k === 1 ? a * 3 : (n % 7 - 3) * .03, a, k === 1 ? a : (n % 5 - 2) * .05); o.scale.set(s, k === 1 ? s * .55 : s, s); o.updateMatrix();
    const i = Math.min(NX - 1, Math.floor(x / .005)), j = Math.min(NY - 1, Math.floor(y / .005));
    const mat = o.matrix.clone(); m.setMatrixAt(n, mat); m.setColorAt(n, new THREE.Color().setScalar(.82 + .18 * ((n * 7919) % 101) / 101));
    return {mat, t: wipeAt.get(j * NX + i) ?? 1e9};
  });
  return {m, items, last: null};
});
const zero = new THREE.Matrix4().makeScale(0, 0, 0);
// the tempering in the dal: for the eye only, wiped with the patch under it
{
  let s = 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [k, n, geo, mat] of [[0, 30, grainGeo[2], grainMat[2]], [1, 9, grainGeo[3], std('#a92a10', {roughness: .3})], [2, 6, grainGeo[3], grainMat[3]]]) {
    const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    const o = new THREE.Object3D();
    const items = Array.from({length: n}, (_, q) => {
      const a = r() * 6.28, d = Math.sqrt(r()) * .034, x = .63 + d * Math.cos(a), y = .30 + d * Math.sin(a);
      o.position.set(x, .0021, -y); o.rotation.set((r() - .5) * .4, r() * 6, (r() - .5) * .4); o.scale.setScalar(k ? .36 : .45); o.updateMatrix(); const mx = o.matrix.clone(); m.setMatrixAt(q, mx);
      return {mat: mx, t: wipeAt.get(Math.floor(y / .005) * NX + Math.floor(x / .005)) ?? 1e9};
    });
    grainSets.push({m, items, last: null});
  }
}
function grains(ts) {
  for (const s of grainSets) {
    let h = 0; for (const q of s.items) if (q.t <= ts) h++;
    if (h === s.last) continue; s.last = h;
    s.items.forEach((q, n) => s.m.setMatrixAt(n, q.t <= ts ? zero : q.mat)); s.m.instanceMatrix.needsUpdate = true;
  }
}

const lathe = (pts, n = 64) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
const dots = (g, n, k, r0, r1, cs) => { for (let i = 0; i < k; i++) { g.fillStyle = cs[i % cs.length]; g.beginPath(); g.ellipse(rnd(0, n), rnd(0, n), rnd(r0, r1), rnd(r0, r1), rnd(0, 3), 0, 7); g.fill(); } };
const breadT = canvasTex(256, 256, (g, n) => { g.fillStyle = '#d9b27c'; g.fillRect(0, 0, n, n); dots(g, n, 170, 3, 15, ['#e4c492aa', '#cc9f66aa', '#dbb681aa']); dots(g, n, 46, 2, 9, ['#8a5a2bcc', '#6f431ecc', '#a06c38bb']); });
const steel = new THREE.MeshStandardMaterial({color: '#e4e7ea', metalness: 0.9, roughness: 0.26, side: THREE.DoubleSide, envMapIntensity: 2.4});
steel.envMap = scene.environment; steel.envMapIntensity = 1.5;
const liquid = c => new THREE.MeshPhysicalMaterial({color: c, roughness: 0.12, clearcoat: 1});
const mound = (r, h, c, n = 0) => {
  const g = new THREE.Group(), b = new THREE.SphereGeometry(r, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = b.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + .07 * Math.sin(p.getX(i) * 420) * Math.cos(p.getZ(i) * 390); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * h / r, p.getZ(i) * k); }
  b.computeVertexNormals(); g.add(mesh(b, std(c, {roughness: .6})));
  if (n) {
    const m = new THREE.InstancedMesh(grainGeo[0], std(c, {roughness: .4}), n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), q = Math.sqrt(rnd()) * r * 1.04; o.position.set(q * Math.cos(a), h * Math.sqrt(Math.max(0, 1 - (q / r) ** 2)) + .0006, q * Math.sin(a)); o.rotation.set(rnd(-.5, .5), rnd(0, 6), rnd(-.5, .5)); o.scale.setScalar(.75); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  return g;
};
const katori = (r, c, bits) => {
  const g = new THREE.Group(), h = r * .78;
  g.add(mesh(lathe([[0, .0008], [r * .72, .0008], [r * .94, h * .5], [r, h], [r * .95, h], [r * .88, h * .5], [r * .66, .002], [0, .002]], 48), steel),
    mesh(new THREE.CircleGeometry(r * .9, 48).rotateX(-Math.PI / 2), liquid(c), 0, h * .72, 0));
  if (bits) for (let i = 0; i < 7; i++) { const a = rnd(0, 6.283), q = rnd(0, r * .7); g.add(mesh(new THREE.SphereGeometry(rnd(.0008, .0018), 8, 6), std(['#3c5a22', '#c9502c', '#e9d9a4'][i % 3]), q * Math.cos(a), h * .73, q * Math.sin(a))); }
  return g;
};
const put = (g, o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
const things = new THREE.Group(); scene.add(things);
for (const [kind, x, y, r, z] of world.items) {
  const g = new THREE.Group(); g.position.set(x, 0, -y);
  if (kind === 3) {
    g.add(mesh(lathe([[0, .002], [r * .88, .002], [r * .95, z * .8], [r, z], [r * .985, z * 1.06], [r * .93, z * .85], [r * .86, .0045], [0, .0045]]), steel));
    const yy = .0045;
    put(g, mound(r * .34, r * .2, '#f4f0e4', 320), -r * .3, yy, r * .24);
    ['#b5662a', '#48642a', '#f1eee4'].forEach((c, i) => { const a = -2.35 + i * .86; put(g, katori(r * .215, c, i < 2), r * .6 * Math.cos(a), yy, r * .6 * Math.sin(a)); });
    for (let i = 0; i < 2; i++) { const b = mesh(new THREE.CylinderGeometry(r * .31, r * .31, .0022, 48), [std('#c99a62'), std('#ffffff', {map: breadT, roughness: .8}), std('#c99a62')]); b.rotation.z = i * .05; put(g, b, r * .4, yy + .0012 + i * .0026, r * .24 + i * .006, i); }
    put(g, mound(r * .085, .004, '#a5351a'), 0, yy, r * .7);
  } else if (kind === 1) {
    g.add(mesh(lathe([[0, .004], [r * .5, .002], [r * .9, z * .6], [r, z], [r * .96, z], [r * .85, z * .6], [r * .45, .007], [0, .008]]), steel));
    put(g, mound(r * .82, z * .42, '#e9b93d', 0), 0, z * .42, 0);
    for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), q = Math.sqrt(rnd()) * r * .65; g.add(mesh(new THREE.SphereGeometry(rnd(.0012, .0028), 8, 6), std(['#3c5a22', '#b5321c', '#8a4a16'][i % 3], {roughness: .3}), q * Math.cos(a), z * .42 + z * .42 * Math.sqrt(1 - (q / (r * .82)) ** 2), q * Math.sin(a))); }
  } else if (kind === 0) {
    g.add(mesh(lathe([[0, .003], [r * .76, .002], [r * .8, .006], [r * .96, z * .93], [r * 1.05, z], [r * .99, z * 1.01], [r * .9, z * .93], [r * .74, .008], [0, .008]]), steel));
    g.add(mesh(new THREE.CircleGeometry(r * .88, 48).rotateX(-Math.PI / 2), liquid('#b57f50'), 0, z * .8, 0));
  } else {
    // a used paper napkin
    const geo = new THREE.PlaneGeometry(.095, .085, 40, 36).rotateX(-Math.PI / 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i), b = p.getZ(i), d = Math.hypot(a / .0475, b / .0425);
      const n = Math.abs(Math.sin(a * 131 + b * 57) * Math.cos(b * 149 - a * 41)) + .5 * Math.abs(Math.sin(a * 293 - b * 211));
      const k = 1 - .18 * Math.abs(Math.sin(Math.atan2(b, a) * 3.5));
      p.setXYZ(i, a * k, .002 + Math.max(0, 1 - d * .75) * .012 * n + .0015 * n, b * k);
    }
    const ng = geo.toNonIndexed(); ng.computeVertexNormals();
    g.add(mesh(ng, std('#e9e6df', {roughness: .9, side: THREE.DoubleSide, flatShading: true})));
    g.userData.tissue = true;
  }
  things.add(g);
}

// ---------------------------------------------------------------- the robot, from the project's CAD
const AWAY = {lid: [0, 0, 330], filler_plug: [0, 0, 370], water_hose: [0, 0, 290], main_switch: [70, -100, 95], fuse_holder: [0, 0, 200], buzzer: [0, 0, 190], wheel_spacers: [0, 0, -140], camera_mast: [60, 0, 250], camera: [120, 0, 270], lid_posts: [0, 0, 225], raspberry_pi: [0, 0, 190], main_board: [0, 0, 190], regulator_5v: [0, 0, 165], regulator_12v: [0, 0, 150], gyro_board: [0, 0, 150], protection_board: [0, 0, 200], servo: [0, 0, 175], water_tank: [-40, 0, 205], batteries: [0, 0, 150], deck: [0, 0, 95], cord_drum: [0, 0, 58], pusher: [-60, 0, 34], crumb_tray: [-190, 0, 0], scoop: [120, 0, -14], roller_motor: [95, 0, 45], roller_motor_clamp: [95, -20, 85], roller_motor_gear: [95, 60, 45], roller_core: [205, 0, 0], roller_sleeve: [262, 0, 0], roller_pin: [205, 200, 0], bumper: [0, 0, -62], bumper_switches: [70, 0, 30], cliff_sensors: [0, 0, -95], caster_cup: [0, 0, -70], caster_ball: [0, 0, -110], cord_pulleys: [0, 0, 70], pulley_screws: [0, 0, 82], camera_head: [110, 0, 262], tank_cap: [-40, 0, 260], pump: [-40, 0, 232], latch_switch: [-60, 60, 0], spring_contacts: [0, 0, -95]};
const SIDE = {motor: 60, motor_bracket: 95, motor_gear: 135, wheel: 175, tyre: 215, bearings: 240, axle: 290};
const CONT = new Set(['container', 'container_lid', 'clamp_cam', 'clamp_grip', 'clamp_trigger', 'clamp_springs', 'clamp_screws', 'clamp_axle', 'dock_switch', 'charging_pads']);
const VAC = new Set(['brush_sleeve', 'fan', 'liquid_feelers', 'touch_board']);
const bin = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
const geos = new Map();
for (const d of parts) {
  const p = bin(d.v, Int16Array), f = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) { f[i] = p[i] / 1e5; f[i + 1] = p[i + 2] / 1e5; f[i + 2] = -p[i + 1] / 1e5; }  // CAD mm, z up -> metres, y up
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setIndex(new THREE.BufferAttribute(bin(d.i, Uint32Array), 1));
  geos.set(d.n, toCreasedNormals(g, 0.6));
}
function material(d) {
  const metal = /motor_(left|right)$|axle|bearings|pin$|fuse|screw|springs|posts|contacts|pads|caster_ball|roller_motor$/.test(d.n);
  const lid = d.n === 'lid', tank = /^(water_tank|tank_cap)$/.test(d.n);
  return new THREE.MeshPhysicalMaterial({color: lid ? '#c4d4e0' : d.c, roughness: lid ? 0.06 : metal ? 0.26 : /tyre|bumper|grip/.test(d.n) ? 0.8 : 0.42, metalness: metal ? 0.9 : 0, clearcoat: lid || tank ? 1 : 0.15, clearcoatRoughness: 0.15,
    transparent: lid || tank, opacity: lid ? 0.13 : tank ? 0.5 : 1, depthWrite: !(lid || tank), envMap: lid || metal ? scene.environment : null, envMapIntensity: lid ? 2.0 : 1.1});
}
function makeRobot(grey) {
  const root = new THREE.Group(), tilt = new THREE.Group(), byName = {};
  root.add(tilt);
  for (const d of parts) {
    if (VAC.has(d.n) || CONT.has(d.n)) continue;
    if (grey && /camera|raspberry|water|tank|pump/.test(d.n)) continue;
    const mat = grey ? std(d.n === 'lid' ? '#c9ccd1' : /tyre|bumper/.test(d.n) ? '#222' : '#85888f', {roughness: .55, transparent: d.n === 'lid', opacity: d.n === 'lid' ? .35 : 1}) : material(d);
    const m = mesh(geos.get(d.n), mat); m.castShadow = d.n !== 'lid'; m.renderOrder = d.n === 'lid' ? 5 : /tank/.test(d.n) ? 4 : 0; m.name = d.n;
    const s = d.n.match(/^(.*)_(left|right)$/);
    const off = s && SIDE[s[1]] ? [0, (s[2] === 'left' ? 1 : -1) * SIDE[s[1]], s[1] === 'motor' ? 70 : 0] : AWAY[d.n] || [0, 0, 0];
    const holder = new THREE.Group(); holder.userData.off = new THREE.Vector3(off[0] / 1000, off[2] / 1000, -off[1] / 1000);
    holder.add(m); tilt.add(holder); byName[d.n] = {m, holder, d};
  }
  // turning parts get their axis through their own middle
  const spin = (name, x, y) => { const q = byName[name]; if (!q) return; const pivot = new THREE.Group(); pivot.position.set(x, y, 0); q.m.position.set(-x, -y, 0); pivot.add(q.m); q.holder.add(pivot); q.pivot = pivot; };
  for (const s of ['left', 'right']) { spin('wheel_' + s, 0, .030); spin('tyre_' + s, 0, .030); spin('motor_gear_' + s, 0, .063); }
  spin('roller_sleeve', .082, .013); spin('roller_core', .082, .013); spin('roller_motor_gear', .074, .0325);
  // status light ring on the lid, the robot's own voice in the film
  const led = new THREE.Mesh(new THREE.TorusGeometry(.1315, .0011, 8, 160).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({color: '#ffd60a', transparent: true, opacity: 0}));
  led.position.y = .047; tilt.add(led);
  scene.add(root);
  return {root, tilt, byName, led};
}
const bot = makeRobot(false), ghost = makeRobot(true);
const container = new THREE.Group(); scene.add(container);
for (const d of parts) if (CONT.has(d.n)) { const m = mesh(geos.get(d.n), material(d)); m.userData.off = d.n === 'container_lid' ? [0, .07, 0] : [0, 0, 0]; container.add(m); }
const DOCKX = 0.118, podY = run.pod[1];
container.position.set(DOCKX, 0, -podY);

// crumbs that fall into the box when it empties
const crumbs = (() => {
  const n = 150, m = new THREE.InstancedMesh(grainGeo[0], std('#f1e7cc', {roughness: .4}), n); m.frustumCulled = false; scene.add(m);
  const o = new THREE.Object3D(); const q = Array.from({length: n}, () => [rnd(), rnd(), rnd(), rnd(), rnd(), rnd()]);
  return k => {  // k: seconds since the tray opened; < 0 none
    m.visible = k >= 0;
    q.forEach(([a, b, c, d, e, f], i) => {
      const t = Math.max(0, k - a * 1.1), fall = Math.min(.062, 2.2 * t * t);
      o.position.set(-.012 - b * .03 - t * .01, .03 - fall + c * .006, -podY + (d - .5) * .11); o.rotation.set(e * 6 + t * 9 * (fall < .06), f * 6, t * 7 * (fall < .06));
      o.scale.setScalar(k - a * 1.1 > 0 ? 1.4 + c * .5 : 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
})();

// ---------------------------------------------------------------- what the controller did
const P = run.path.map(p => p.slice());
for (let i = 1; i < P.length; i++) { while (P[i][3] - P[i - 1][3] > Math.PI) P[i][3] -= 2 * Math.PI; while (P[i][3] - P[i - 1][3] < -Math.PI) P[i][3] += 2 * Math.PI; }
const roll = [[0, 0]];
for (let i = 1, l = 0, r = 0; i < P.length; i++) {
  const a = P[i - 1], b = P[i], f = (b[1] - a[1]) * Math.cos(a[3]) + (b[2] - a[2]) * Math.sin(a[3]), q = (b[3] - a[3]) * .095;
  l += f - q; r += f + q; roll.push([l, r]);
}
export function poseAt(t) {
  let a = 0, b = P.length - 1; while (a < b) { const m = (a + b + 1) >> 1; P[m][0] <= t ? a = m : b = m - 1; }
  const n = Math.min(a + 1, P.length - 1), u = P[a], v = P[n], f = v[0] > u[0] ? Math.max(0, Math.min(1, (t - u[0]) / (v[0] - u[0]))) : 0, L = (k, A, B) => A[k] + (B[k] - A[k]) * f;
  return {x: L(1, u, v), y: L(2, u, v), th: L(3, u, v), st: u[4], l: L(0, roll[a], roll[n]), r: L(1, roll[a], roll[n])};
}
// wiped cells and the wet trail, up to controller time ts
const WS = [...run.wipes].sort((a, b) => a[2] - b[2]);
let wipeN = 0, wipeT = -1, trailI = 0, trailT = -1;
const wipeClear = () => { wipeG.fillStyle = '#000'; wipeG.fillRect(0, 0, NX, NY); };
function marks(ts) {
  if (ts < wipeT || wipeT < 0) { wipeClear(); wipeN = 0; }
  let ch = ts < wipeT || wipeT < 0; wipeT = ts;
  wipeG.fillStyle = '#fff';
  while (wipeN < WS.length && WS[wipeN][2] <= ts) { const [i, j] = WS[wipeN++]; wipeG.fillRect(i - .2, j - .2, 1.4, 1.4); ch = true; }
  if (ch) wipeTex.needsUpdate = true;
  if (ts < trailT || trailT < 0) { trailG.globalCompositeOperation = 'source-over'; trailG.fillStyle = '#000'; trailG.fillRect(0, 0, 700, 430); trailI = 0; }
  trailT = ts; const S = 700 / TW; let tc = false;
  while (trailI < P.length && P[trailI][0] <= ts) {
    const [pt, x, y, th, st] = P[trailI++]; if (st === 9 || st === 10 || st === 11 || st === 12 || (st === 7)) continue;
    const cx = x + .082 * Math.cos(th), cy = y + .082 * Math.sin(th), nx = -Math.sin(th) * .08, ny = Math.cos(th) * .08;
    trailG.strokeStyle = 'rgb(150,255,0)'; trailG.lineWidth = .030 * S; trailG.lineCap = 'butt';
    trailG.beginPath(); trailG.moveTo((cx - nx) * S, (cy - ny) * S); trailG.lineTo((cx + nx) * S, (cy + ny) * S); trailG.stroke(); tc = true;
  }
  if (tc) trailTex.needsUpdate = true;
}

function setRobot(R, s) {
  R.root.visible = s.visible !== false;
  R.root.position.set(s.x, s.h || 0, -s.y); R.root.rotation.set(0, s.th, 0);
  R.tilt.rotation.set(0, 0, 0); R.tilt.position.set(0, 0, 0);
  if (s.tip) {  // going over the edge: turn about the pivot ahead of the wheels
    R.tilt.position.set(s.tip.pivot, 0, 0);
    R.tilt.rotation.z = -s.tip.a; R.tilt.position.y = -s.tip.drop;
    const c = Math.cos(-s.tip.a), n = Math.sin(-s.tip.a); R.tilt.position.x = s.tip.pivot - s.tip.pivot * c + s.tip.fwd; R.tilt.position.y += -s.tip.pivot * n;
  }
  const ex = s.explode || 0;
  for (const name in R.byName) { const q = R.byName[name]; q.holder.position.copy(q.holder.userData.off).multiplyScalar(ex); }
  const B = R.byName, wl = s.l / .030, wr = s.r / .030;
  for (const [side, a] of [['left', wl], ['right', wr]]) {
    if (B['wheel_' + side]) B['wheel_' + side].pivot.rotation.z = -a;
    if (B['tyre_' + side]) B['tyre_' + side].pivot.rotation.z = -a;
    if (B['motor_gear_' + side]) B['motor_gear_' + side].pivot.rotation.z = a;
  }
  const ro = s.roll || 0; for (const n of ['roller_sleeve', 'roller_core']) if (B[n]) B[n].pivot.rotation.z = -ro; if (B.roller_motor_gear) B.roller_motor_gear.pivot.rotation.z = ro;
  for (const n of ['crumb_tray']) if (B[n]) B[n].holder.position.x -= (s.tray || 0) * .075;
  if (B.pusher) B.pusher.holder.position.x -= (s.tray || 0) * .03;
  R.led.material.opacity = s.led || 0; R.led.material.color.set(s.ledColor || '#ffd60a'); R.led.visible = (s.led || 0) > .01 && ex < .05;
}

// ---------------------------------------------------------------- what the camera and the sensors see
const COLS = ['rgba(255,255,255,0)', '#ffae1f', '#2f9bff', '#ffffff', '#ff4d43', '#c66bff'];
const grid = (() => {
  const t = canvasTex(768, 768); const m = new THREE.Mesh(new THREE.PlaneGeometry(.4, .4).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false}));
  m.position.set(.4, .004, 0); const g = new THREE.Group(); g.add(m);
  const lens = new THREE.Vector3(.105, .17, 0);
  const pts = []; for (const [x, z] of [[.2, -.2], [.2, .2], [.6, .2], [.6, -.2]]) pts.push(lens, new THREE.Vector3(x, .004, z));
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({color: '#9fd4ff', transparent: true, opacity: .35, depthWrite: false}));
  g.add(lines); scene.add(g);
  let key_ = '';
  return (s) => {
    g.visible = !!s && s.a > 0; if (!g.visible) return;
    m.material.opacity = s.a; lines.material.opacity = .35 * s.a; g.position.set(s.x, 0, -s.y); g.rotation.y = s.th;
    const k = s.view + ':' + Math.round(s.sweep * 60); if (k === key_) return; key_ = k;
    const c = t.image.getContext('2d'), map = views.subarray(s.view * 27792 + 27648, s.view * 27792 + 27792), q = 64; c.clearRect(0, 0, 768, 768);
    for (let r = 0; r < 12; r++) for (let k2 = 0; k2 < 12; k2++) {
      const cls = map[r * 12 + k2], shown = (11 - r) / 12 <= s.sweep;
      if (!shown) continue;
      c.strokeStyle = 'rgba(190,225,255,.55)'; c.lineWidth = 2; c.strokeRect(k2 * q + 3, r * q + 3, q - 6, q - 6);
      if (cls) { c.fillStyle = COLS[cls]; c.globalAlpha = .55; c.fillRect(k2 * q + 3, r * q + 3, q - 6, q - 6); c.globalAlpha = 1; c.strokeStyle = COLS[cls]; c.lineWidth = 5; c.strokeRect(k2 * q + 5, r * q + 5, q - 10, q - 10); }
    }
    t.needsUpdate = true;
  };
})();
const SENS = [[.102, .070], [.102, 0], [.102, -.070], [-.115, 0], [.035, .115], [.035, -.115]];
const beams = SENS.map(() => {
  const g = new THREE.Group();
  const dot = new THREE.Mesh(new THREE.CircleGeometry(.011, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: '#ffd60a', transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false}));
  const ring = new THREE.Mesh(new THREE.RingGeometry(.018, .0205, 48).rotateX(-Math.PI / 2), dot.material.clone());
  const ray = new THREE.Mesh(new THREE.CylinderGeometry(.0013, .0013, .1, 8), dot.material.clone()); ray.position.y = .05;
  g.add(dot, ring, ray); g.renderOrder = 10; scene.add(g); return g;
});

// ---------------------------------------------------------------- post
const rt = (w, h, type, depth = false) => new THREE.WebGLRenderTarget(w, h, {type, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter});
const sceneRT = rt(W3, H3, THREE.HalfFloatType, true), accRT = rt(W3, H3, THREE.FloatType);
const bloomA = [2, 4, 8, 16, 32].map(d => rt(W3 / d, Math.ceil(H3 / d), THREE.HalfFloatType)), bloomB = [2, 4, 8, 16, 32].map(d => rt(W3 / d, Math.ceil(H3 / d), THREE.HalfFloatType));
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sh = (frag, uniforms, o = {}) => new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: 'varying vec2 v;' + frag, uniforms, depthTest: false, depthWrite: false, ...o});
const addMat = sh('uniform sampler2D t;uniform float w;void main(){gl_FragColor=vec4(texture2D(t,v).rgb*w,1.);}', {t: {value: null}, w: {value: 1}}, {blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor});
const brightMat = sh('uniform sampler2D t;uniform float th;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*max(0.,l-th)/max(l,1e-4),1.);}', {t: {value: null}, th: {value: 1}});
const blurMat = sh('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.070;gl_FragColor=vec4(c,1.);}', {t: {value: null}, d: {value: new THREE.Vector2()}});
const finalMat = sh(`uniform sampler2D t,b0,b1,b2,b3,b4;uniform float exposure,fade,bloom,time,vig;
  vec3 aces(vec3 x){const mat3 i=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
    x=i*x;vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.4329510)+.238081;return clamp(o*(a/b),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 q=v-.5;float r2=dot(q,q);
    vec3 c;c.r=texture2D(t,v-q*r2*.0025).r;c.g=texture2D(t,v).g;c.b=texture2D(t,v+q*r2*.0025).b;
    c+=bloom*(texture2D(b0,v).rgb*.30+texture2D(b1,v).rgb*.25+texture2D(b2,v).rgb*.20+texture2D(b3,v).rgb*.15+texture2D(b4,v).rgb*.12);
    c*=exposure/.6;c=aces(c);
    c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
    c*=1.-vig*smoothstep(.12,.62,r2);
    c+=(h(v*1021.+fract(time*7.13))-.5)*.016;
    gl_FragColor=vec4(c*fade,1.);}`, {t: {value: null}, b0: {value: null}, b1: {value: null}, b2: {value: null}, b3: {value: null}, b4: {value: null}, exposure: {value: 1}, fade: {value: 1}, bloom: {value: .5}, time: {value: 0}, vig: {value: .55}});
const pass = (mat, target, clear = true) => { quad.material = mat; gl.setRenderTarget(target); gl.autoClear = clear; gl.render(quad, quadCam); gl.autoClear = true; };

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const V = a => new THREE.Vector3(...a);
const api = {poseAt, run, world, views, TW, TH, DOCKX, podY};

function apply(s, j) {  // scene state for one sub-frame
  const ts = s.sim;
  marks(ts); grains(ts);
  uni.uTrail.value = s.trail || 0; uni.uWipeAll.value = s.clean || 0;
  const p = poseAt(ts);
  setRobot(bot, {...p, roll: s.roll || 0, ...(s.robot || {})});
  if (s.ghost) setRobot(ghost, s.ghost); else ghost.root.visible = false;
  container.visible = s.container !== false;
  for (const m of container.children) { const o = m.userData.off, e = (s.robot && s.robot.explode) || 0; m.position.set(-.29 * e, o[1] * e, 0); }
  crumbs(s.crumbs ?? -1);
  table.visible = s.table !== false; things.visible = s.table !== false && s.things !== false;
  for (const g of grainSets) g.m.visible = s.table !== false && s.things !== false;
  dust.visible = s.dust !== false; dust.position.y = (s.time * .006) % .05; dust.rotation.y = 0;
  const e = s.edge ?? .25;
  const red = s.edgeRed || 0;
  edgeMat.color.setRGB(1, .55 - .49 * red, .06 - .03 * red).multiplyScalar(3.2 * e); haloMat.color.setRGB(1, .36 - .33 * red, .02).multiplyScalar(.5 * e);
  const draw = s.edgeDraw ?? 1; edges.children.forEach((g, i) => { const k = Math.max(0, Math.min(1, draw * 4 - i)); g.visible = k > 0 && e > .01; g.scale.x = k || 1e-3; });
  grid(s.grid);
  beams.forEach((g, i) => {
    const b = s.sensors && s.sensors[i]; g.visible = !!b && b > 0.01; if (!g.visible) return;
    const c = Math.cos(p.th), n = Math.sin(p.th), [u, w] = SENS[i];
    g.position.set(p.x + u * c - w * n, .004, -(p.y + u * n + w * c));
    g.children.forEach(m => m.material.opacity = Math.min(1, b)); g.children[1].scale.setScalar(1 + Math.max(0, 1 - b) * 1.6);
  });
  if (s.prep) s.prep(api, {bot, ghost, container, things, scene});
}

window.DURATION = DURATION;
window.frame = async (time, url, N0) => {
  const N = time < 7.8 ? Math.round(N0 * 1.8) : N0;
  let sh_ = shots[0]; for (const q of shots) if (time >= q.t0) sh_ = q;
  const at = t => { const tt = Math.min(sh_.t1 - 1e-4, Math.max(sh_.t0, t)); const s = sh_.f(tt - sh_.t0, api, tt); s.time = tt; return s; };
  const mid = at(time);
  gl.setRenderTarget(accRT); gl.setClearColor(0x000000, 1); gl.clear();
  for (let j = 0; j < N; j++) {
    const s = at(time + ((j + .5) / N - .5) * .6 / 30);
    apply(s, j);
    const c = s.cam, pos = V(c.pos), tgt = V(c.tgt);
    camera.fov = c.fov || 35;
    const dir = tgt.clone().sub(pos), focus = c.focus || dir.length(); dir.normalize();
    const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(right, dir);
    const F = pos.clone().addScaledVector(dir, focus);
    const rr = Math.sqrt((j + .5) / N) * (c.ap || 0), aa = j * 2.399963;
    camera.position.copy(pos).addScaledVector(right, rr * Math.cos(aa)).addScaledVector(up, rr * Math.sin(aa));
    camera.up.set(0, 1, 0); camera.lookAt(F); if (c.roll) camera.rotateZ(c.roll);
    camera.setViewOffset(W3, H3, halton(j + 1, 2) - .5, halton(j + 1, 3) - .5, W3, H3);
    camera.updateProjectionMatrix();
    // key light, jittered for soft shadows
    const L = s.light || {}, center = V(L.at || [TW / 2, 0, -TH / 2]);
    const dirL = V(L.dir || [-.55, 1, .45]).normalize();
    const j1 = halton(j + 1, 5) - .5, j2 = halton(j + 1, 7) - .5;
    dirL.x += j1 * .09; dirL.z += j2 * .09;
    const span = L.span || 1.0;
    if (key.shadow.camera.right !== span) { Object.assign(key.shadow.camera, {left: -span, right: span, top: span, bottom: -span}); key.shadow.camera.updateProjectionMatrix(); }
    key.position.copy(center).addScaledVector(dirL.normalize(), 2.2); key.target.position.copy(center); key.target.updateMatrixWorld();
    key.intensity = L.key ?? 2.5; hemi.intensity = L.hemi ?? .35; rim.intensity = L.rim ?? .9; lamp.intensity = L.lamp ?? 0;
    scene.environmentIntensity = L.env ?? .55;
    gl.setRenderTarget(sceneRT); gl.render(scene, camera);
    addMat.uniforms.t.value = sceneRT.texture; addMat.uniforms.w.value = 1 / N; pass(addMat, accRT, false);
  }
  brightMat.uniforms.t.value = accRT.texture; brightMat.uniforms.th.value = 1.1; pass(brightMat, bloomA[0]);
  for (let i = 0; i < 5; i++) {
    if (i) { addMat.uniforms.t.value = bloomA[i - 1].texture; addMat.uniforms.w.value = 1; gl.setRenderTarget(bloomA[i]); gl.clear(); pass(addMat, bloomA[i], false); }
    blurMat.uniforms.t.value = bloomA[i].texture; blurMat.uniforms.d.value.set(1 / bloomA[i].width, 0); pass(blurMat, bloomB[i]);
    blurMat.uniforms.t.value = bloomB[i].texture; blurMat.uniforms.d.value.set(0, 1 / bloomA[i].height); pass(blurMat, bloomA[i]);
  }
  const u = finalMat.uniforms; u.t.value = accRT.texture; bloomA.forEach((b, i) => u['b' + i].value = b.texture);
  u.exposure.value = mid.exposure ?? 1; u.fade.value = mid.fade ?? 1; u.bloom.value = mid.bloom ?? .45; u.vig.value = mid.vig ?? .55; u.time.value = time;
  pass(finalMat, null);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  ctx.drawImage(glc, 0, 0);
  // screen positions of table points, for labels
  apply(mid, 0);
  const c = mid.cam; camera.clearViewOffset(); camera.fov = c.fov || 35; camera.position.set(...c.pos); camera.up.set(0, 1, 0); camera.lookAt(V(c.tgt)); if (c.roll) camera.rotateZ(c.roll); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const proj = p => { const q = V(p).project(camera); return [(q.x + 1) * W3 / 2, (1 - q.y) * H3 / 2, q.z < 1]; };
  overlay(ctx, time, mid, {...api, proj, bot});
  const blob = await new Promise(r => document.getElementById('out').toBlob(r, 'image/jpeg', .95));
  await fetch(url, {method: 'POST', body: blob});
};
window.ready = true;
