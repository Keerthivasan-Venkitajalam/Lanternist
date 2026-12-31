// The things on the table: the music box, its rolls, the trees and the guards.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y) => new THREE.Vector2(x, y);
export const MONO = '"JetBrains Mono"', SANS = '"Gill Sans MT"';
export const IVORY = '#f2ead6', INK = '#23201c', RED = '#d43a1c', CREAM = '#fff6e2';
let seed = 5; export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.userData = { g, w, h, draw }; return t;
}
const grain = (base, dark, n = 260) => canvasTexture(1024, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const y = rnd() * h, a = 3 + rnd() * 9, p = rnd() * 6, k = .5 + rnd(); g.strokeStyle = dark; g.globalAlpha = .04 + rnd() * .13; g.lineWidth = .6 + rnd() * 2.6; g.beginPath();
    for (let x = 0; x <= w; x += 16) g.lineTo(x, y + a * Math.sin(p + k * x * 2 * Math.PI / w)); g.stroke();
  }
});
const phys = (o) => new THREE.MeshPhysicalMaterial({ envMapIntensity: .35, ...o });
export const mat = {
  brass: phys({ color: '#d9a441', metalness: 1, roughness: .24, envMapIntensity: 1.15 }),
  brassDark: phys({ color: '#8a5f22', metalness: 1, roughness: .42, envMapIntensity: .9 }),
  pin: phys({ color: '#f3cf7d', metalness: 1, roughness: .16, envMapIntensity: 1.4 }),
  steel: phys({ color: '#c9d1d6', metalness: 1, roughness: .36, envMapIntensity: 1.2 }),
  walnut: phys({ map: grain('#7b4325', '#2c1408'), roughness: .42, clearcoat: .7, clearcoatRoughness: .18, envMapIntensity: .5 }),
  ground: phys({ color: '#7ba4b0', roughness: .92, envMapIntensity: .0 }),
  paint: phys({ vertexColors: true, roughness: .38, clearcoat: .8, clearcoatRoughness: .16, envMapIntensity: .5 }),
};
{ const b = canvasTexture(1024, 1024, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 238 + rnd() * 17 - (rnd() < .004 ? 16 : 0); d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); });
  b.wrapS = b.wrapT = THREE.RepeatWrapping; b.repeat.set(70, 70); mat.ground.map = b; }

const tint = (geo, color) => { const c = new THREE.Color(color), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); geo = geo.index ? geo.toNonIndexed() : geo; const m = geo.attributes.position.count, b = new Float32Array(m * 3); for (let i = 0; i < m; i++) b.set([c.r, c.g, c.b], i * 3); geo.setAttribute('color', new THREE.BufferAttribute(b, 3)); return geo; };
const lathe = (pts, n = 40) => new THREE.LatheGeometry(pts.map((p) => V(...p)), n);
const at = (g, x, y, z) => g.translate(x, y, z);
export function soldierGeometry(coat, legs = '#1d2b4f', hat = '#191817', skin = '#f0c79a', trim = '#f7efdc') {
  const bare = coat === null; if (bare) coat = legs = hat = skin = trim = '#e3bd85';
  const p = [
    tint(lathe([[0, 0], [.235, 0], [.25, .015], [.25, .05], [.235, .065], [0, .065]]), bare ? '#d9b078' : '#2f6b4a'),
    tint(lathe([[.0, .06], [.115, .065], [.125, .1], [.12, .3], [.14, .33], [0, .33]]), legs),
    tint(lathe([[0, .325], [.185, .33], [.19, .35], [.165, .45], [.168, .56], [.15, .64], [.09, .69], [0, .7]]), coat),
    tint(lathe([[.1, .455], [.174, .46], [.176, .475], [.174, .492], [.1, .495]]), trim),
    tint(at(new THREE.SphereGeometry(.118, 32, 20), 0, .785, 0), skin),
    tint(lathe([[.0, .835], [.128, .838], [.137, .86], [.14, .98], [.118, 1.07], [.06, 1.115], [0, 1.12]]), hat),
  ];
  for (const s of [-1, 1]) {
    p.push(tint(at(new THREE.CapsuleGeometry(.044, .2, 6, 14).rotateZ(s * .16), s * .198, .52, .0), coat), tint(at(new THREE.SphereGeometry(.043, 14, 10), s * .218, .385, .0), skin));
    p.push(tint(at(new THREE.SphereGeometry(.013, 10, 8), s * .042, .795, .11), bare ? '#a9793f' : '#1b1512'));
    if (!bare) p.push(tint(at(new THREE.SphereGeometry(.021, 10, 8).scale(1, .8, .3), s * .068, .757, .094), '#e58a6e'));
  }
  if (!bare) for (const y of [.53, .585]) p.push(tint(at(new THREE.SphereGeometry(.016, 10, 8), 0, y, .163), '#f2c14e'));
  return mergeGeometries(p.map((g) => { g.deleteAttribute('uv'); return g; }));
}
export function treeGeometry() {
  const tier = (y, r, h) => lathe([[0, y], [r * .9, y - .015], [r, y + .02], [r * .97, y + .06], [r * .62, y + h * .5], [r * .3, y + h * .86], [0, y + h]], 48);
  return mergeGeometries([
    tint(lathe([[0, 0], [.25, 0], [.265, .02], [.25, .06], [0, .06]]), '#8a5a33'), tint(lathe([[0, .05], [.07, .05], [.06, .45], [0, .45]]), '#7a4a28'),
    tint(tier(.36, .47, .62), '#1f5a43'), tint(tier(.74, .385, .56), '#25694d'), tint(tier(1.1, .29, .56), '#2c7858'), tint(at(new THREE.SphereGeometry(.05, 16, 12), 0, 1.68, 0), '#e9b949'),
  ].map((g) => { g.deleteAttribute('uv'); return g; }));
}

// ---------- the rolls. A pin sits at the row of the line it stands for, at the angle of its moment.
export const ROW = (i) => 6.45 - .58 * i, R = 1.15, STEP = Math.PI / 24, AXIS = new THREE.Vector3(2.55, 0, 0);
const Y0 = 2.24, Y1 = 6.18;
export const rollGeo = {
  tube: new THREE.CylinderGeometry(R, R, Y1 - Y0, 128, 1, false).translate(0, (Y0 + Y1) / 2, 0),
  rims: mergeGeometries([Y0 + .03, Y0 + .52, Y1 - .05].map((y, i) => new THREE.CylinderGeometry(R + [.09, .035, .07][i], R + [.09, .035, .07][i], [.1, .05, .12][i], 128).translate(0, y, 0))),
  knob: lathe([[0, Y1], [.42, Y1], [.44, Y1 + .06], [.16, Y1 + .1], [.12, Y1 + .22], [.22, Y1 + .3], [.27, Y1 + .42], [.2, Y1 + .54], [0, Y1 + .58]], 48),
  grooves: mergeGeometries([1, 2, 3, 4, 5, 6].map((i) => new THREE.CylinderGeometry(R + .002, R + .002, .014, 128, 1, true).translate(0, ROW(i), 0))),
  pin: mergeGeometries([new THREE.CylinderGeometry(.034, .042, .13, 12).translate(0, .065, 0), new THREE.SphereGeometry(.034, 12, 6).translate(0, .13, 0)]).rotateZ(-Math.PI / 2),
  tag: new THREE.CylinderGeometry(R + .012, R + .012, .42, 96, 1, true).translate(0, Y0 + .295, 0),
};
export const tagTexture = (text, repeat = 3) => canvasTexture(repeat > 1 ? 1024 : 2048, 176, (g, w, h) => {
  g.fillStyle = IVORY; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${repeat > 1 ? 92 : 84}px ${MONO}`;
  if (repeat > 1) g.fillText(text, w / 2, h / 2 + 4); else for (const x of [.25, .75]) g.fillText(text, w * x, h / 2 + 4);
  g.fillStyle = '#b8892f'; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7);
});
const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
/** Matrix of a pin in its roll: sticks out at angle a (0 is +x, a quarter turn is +z). */
export const pinMatrix = (row, a) => new THREE.Matrix4().compose(P.set(Math.cos(a) * R, ROW(row), Math.sin(a) * R), Q.setFromAxisAngle(UP, -a), S1);
const shaded = (m) => { m.castShadow = m.receiveShadow = true; return m; };
export function makeRoll(pins, tag) {
  const g = new THREE.Group();
  g.add(shaded(new THREE.Mesh(rollGeo.tube, mat.brass)), shaded(new THREE.Mesh(rollGeo.rims, mat.brass)), shaded(new THREE.Mesh(rollGeo.knob, mat.brass)), new THREE.Mesh(rollGeo.grooves, mat.brassDark));
  const im = shaded(new THREE.InstancedMesh(rollGeo.pin, mat.pin, Math.max(1, pins.length))); pins.forEach(([row, a], i) => im.setMatrixAt(i, pinMatrix(row, a))); im.count = pins.length; im.frustumCulled = false; g.add(im);
  const tx = tagTexture(tag); tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = 3; const t = shaded(new THREE.Mesh(rollGeo.tag, phys({ map: tx, roughness: .4 }))); g.add(t); return g;
}

// ---------- the box itself
const PW = 3.72, PH = .47;
export const plateTexture = (tokens, head = false) => canvasTexture(1488, 188, (g, w, h) => {
  const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#f8f1e0'); l.addColorStop(1, '#ebe1c9'); g.fillStyle = l; g.fillRect(0, 0, w, h);
  g.font = `112px ${MONO}`; g.textBaseline = 'middle'; let x = 128;
  for (const [s, c] of tokens) { g.fillStyle = c ?? INK; g.fillText(s, x, h / 2 + 6); x += g.measureText(s).width; }
});
export function makeBox(lines) {
  const g = new THREE.Group(), add = (geo, m, x = 0, y = 0, z = 0, to = g) => { const o = shaded(new THREE.Mesh(geo, m)); o.position.set(x, y, z); to.add(o); return o; };
  add(new RoundedBoxGeometry(10.6, 1.62, 3.4, 6, .12), mat.walnut, 0, 1.06, 0); add(new RoundedBoxGeometry(11.1, .3, 3.9, 6, .1), mat.walnut, 0, .2, 0); add(new RoundedBoxGeometry(10.9, .16, 3.7, 6, .07), mat.walnut, 0, 1.93, 0);
  add(new RoundedBoxGeometry(10.1, .07, 2.9, 4, .03), mat.brass, 0, 2.03, 0);
  for (const [x, z] of [[-4.8, 1.2], [4.8, 1.2], [-4.8, -1.2], [4.8, -1.2]]) add(lathe([[0, 0], [.1, 0], [.1, .03], [.06, .06], [0, .065]], 24), mat.steel, x, 2.065, z);
  // the post that holds the plates
  add(new RoundedBoxGeometry(.34, 4.85, .3, 4, .05), mat.brass, -3.3, 4.45, -.24); add(new RoundedBoxGeometry(.9, .2, .8, 4, .06), mat.brass, -3.3, 2.15, -.24);
  add(lathe([[0, 0], [.17, 0], [.18, .05], [.08, .1], [.15, .2], [.13, .32], [0, .37]], 32), mat.brass, -3.3, 6.86, -.24);
  const plates = lines.map((tokens, i) => {
    const pivot = new THREE.Group(); pivot.position.set(-1.36, ROW(i), 0); g.add(pivot);
    add(new RoundedBoxGeometry(PW, PH, .09, 4, .04), mat.brass, 0, 0, 0, pivot);
    const m = phys({ map: plateTexture(tokens), roughness: .55, clearcoat: 0, envMapIntensity: .2, specularIntensity: .2, emissive: '#ff9c33', emissiveIntensity: 0 }); m.emissiveMap = m.map;
    add(new THREE.PlaneGeometry(PW - .07, PH - .07), m, 0, 0, .047, pivot); const back = add(new THREE.PlaneGeometry(PW - .07, PH - .07), m, 0, 0, -.047, pivot); back.rotation.x = Math.PI;
    for (const y of [-.1, .1]) { const s = add(lathe([[0, 0], [.055, 0], [.055, .015], [.03, .03], [0, .032]], 20), mat.brass, -1.7, y, .047, pivot); s.rotation.x = Math.PI / 2; }
    let tine = null;
    if (i) { tine = new THREE.Group(); tine.position.set(.5, ROW(i), 0); g.add(tine);
      const s = new THREE.Shape(); s.moveTo(-.12, -.13); s.lineTo(.28, -.105); s.lineTo(.83, -.05); s.quadraticCurveTo(.87, 0, .83, .05); s.lineTo(.28, .105); s.lineTo(-.12, .13); s.closePath();
      add(new THREE.ExtrudeGeometry(s, { depth: .03, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), mat.steel, 0, 0, -.015, tine); }
    return { pivot, m, tine, tokens };
  });
  // wheel, pinion, governor and key
  const wheel = (r, n, h) => { const s = new THREE.Shape(); for (let k = 0; k < n; k++) for (const [q, e] of [[0, 0], [.22, 1], [.5, 1], [.72, 0]]) { const a = (k + q) / n * 2 * Math.PI, d = r + e * .085; s[k || q ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: h, bevelSize: .008, bevelThickness: .008, bevelSegments: 1 }).rotateX(-Math.PI / 2); };
  const big = add(wheel(1.42, 60, .1), mat.brass, AXIS.x, 2.09, 0), pin = add(wheel(.33, 14, .13), mat.steel, AXIS.x + 1.84, 2.09, 0);
  const fan = new THREE.Group(); fan.position.set(AXIS.x + 1.84, 2.1, 0); g.add(fan); add(new THREE.CylinderGeometry(.04, .04, 1.6, 16), mat.steel, 0, .8, 0, fan);
  for (const s of [-1, 1]) add(new RoundedBoxGeometry(.4, .52, .03, 3, .012), mat.brass, s * .25, 1.2, 0, fan); add(new THREE.SphereGeometry(.075, 20, 14), mat.brass, 0, 1.62, 0, fan);
  add(new THREE.CylinderGeometry(.09, .09, 4.3, 24), mat.steel, AXIS.x, 4.2, 0);
  const key = new THREE.Group(); key.position.set(5.32, 1.06, .2); g.add(key); add(new THREE.CylinderGeometry(.1, .1, .75, 20).rotateZ(Math.PI / 2), mat.brass, .36, 0, 0, key);
  add(new THREE.CylinderGeometry(.25, .25, .07, 32).rotateZ(Math.PI / 2), mat.brass, .03, 0, 0, key);
  for (const s of [-1, 1]) { const o = add(new THREE.TorusGeometry(.27, .085, 16, 36), mat.brass, .9, s * .31, 0, key); o.scale.set(.92, 1, .8); }
  const panel = canvasTexture(2048, 260, () => {}); add(new RoundedBoxGeometry(8.5, 1.12, .08, 4, .06), mat.brass, 0, 1.08, 1.72);
  add(new THREE.PlaneGeometry(8.3, .94 * 1.12), phys({ map: panel, roughness: .7, clearcoat: 0, clearcoatRoughness: .5, envMapIntensity: .1, specularIntensity: .15 }), 0, 1.08, 1.764);
  return { group: g, plates, big, pin, fan, key, panel };
}
/** Softboxes for the metal to reflect. */
export function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#5e4f45');
  const card = (x, y, z, w, h, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  card(-9, 5, 7, 5, 9, '#ffe9c8', 9); card(10, 3, 5, 2.2, 11, '#cfe6ff', 7); card(0, 11, 1, 12, 6, '#ffffff', 4); card(3, 1.5, 12, 1.1, 9, '#fff2dc', 6); card(-3, -8, 0, 30, 30, '#6f939f', .8); card(0, 2, -12, 20, 4, '#ffcf9a', 1.6);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .025).texture; p.dispose(); return t;
}
