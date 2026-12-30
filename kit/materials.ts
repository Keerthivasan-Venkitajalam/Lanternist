// Surfaces. Each has a grain of its own, drawn here, so that light has something to catch on.
import * as THREE from 'three';
import { chance } from './time.ts';

const canvas = (w: number, h: number) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  return [c, c.getContext('2d', { willReadFrequently: true })!] as const;
};
const cache = new Map<string, THREE.Texture>();
/** A grey picture that repeats, from a height at every point. */
function relief(name: string, size: number, height: (x: number, y: number) => number, repeat = 1): THREE.Texture {
  const key = `${name}/${repeat}`,
    old = cache.get(key);
  if (old) return old;
  const [c, x] = canvas(size, size),
    d = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = Math.max(0, Math.min(255, height(i % size, Math.floor(i / size)) * 255));
    d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
    d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}
/** Soft noise that repeats after `size`. */
const lattice = (size: number, cells: number, seed: number) => (x: number, y: number) => {
  const u = (x / size) * cells,
    v = (y / size) * cells,
    i = Math.floor(u),
    j = Math.floor(v),
    f = u - i,
    g = v - j,
    s = (k: number) => k * k * (3 - 2 * k),
    at = (a: number, b: number) => chance((((a % cells) + cells) % cells) * 733 + (((b % cells) + cells) % cells), seed);
  const a = at(i, j) + (at(i + 1, j) - at(i, j)) * s(f),
    b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * s(f);
  return a + (b - a) * s(g);
};
const grains: Record<string, () => (x: number, y: number) => number> = {
  paper: () => {
    const a = lattice(256, 128, 1),
      b = lattice(256, 32, 2),
      c = lattice(256, 8, 3);
    return (x, y) => 0.5 + (a(x, y) - 0.5) * 0.5 + (b(x, y) - 0.5) * 0.35 + (c(x, y) - 0.5) * 0.2;
  },
  brushed: () => {
    const a = Array.from({ length: 256 }, (_, i) => chance(i, 9));
    return (x, y) => 0.5 + (a[y]! - 0.5) * 0.7 + (chance(x >> 5, y) - 0.5) * 0.2;
  },
  wood: () => {
    const a = lattice(256, 6, 4),
      b = lattice(256, 64, 5);
    return (x, y) => {
      const r = Math.sin((y / 256) * Math.PI * 2 * 9 + a(x, y) * 7);
      return 0.55 + r * 0.25 + (b(x * 0.15, y) - 0.5) * 0.4;
    };
  },
  cloth: () => (x, y) =>
    0.5 + 0.25 * Math.sin((x / 256) * Math.PI * 128) * ((y >> 2) & 1 ? 1 : -1) + 0.2 * Math.sin((y / 256) * Math.PI * 128) + (chance(x, y) - 0.5) * 0.25,
  stone: () => {
    const a = lattice(256, 64, 6),
      b = lattice(256, 16, 7),
      c = lattice(256, 5, 8);
    return (x, y) => 0.5 + (a(x, y) - 0.5) * 0.4 + (b(x, y) - 0.5) * 0.4 + (c(x, y) - 0.5) * 0.4 - (chance(x >> 1, y >> 1) > 0.985 ? 0.35 : 0);
  },
  leather: () => {
    const a = lattice(256, 48, 11),
      b = lattice(256, 24, 12);
    return (x, y) => 1 - Math.abs(a(x, y) - 0.5) * 1.6 - Math.abs(b(x, y) - 0.5) * 0.7;
  },
};
export type Surface =
  | 'paper'
  | 'card'
  | 'wood'
  | 'steel'
  | 'brass'
  | 'copper'
  | 'gold'
  | 'iron'
  | 'plastic'
  | 'rubber'
  | 'ceramic'
  | 'glass'
  | 'cloth'
  | 'felt'
  | 'stone'
  | 'plaster'
  | 'leather'
  | 'wax'
  | 'lacquer';
interface Kind {
  colour: string;
  rough: number;
  metal?: number;
  grain?: string;
  bump?: number;
  every?: number;
  coat?: number;
  sheen?: number;
  clear?: number;
}
const KINDS: Record<Surface, Kind> = {
  paper: { colour: '#f3eee2', rough: 0.95, grain: 'paper', bump: 0.28, every: 3 },
  card: { colour: '#d8c7a4', rough: 0.92, grain: 'paper', bump: 0.5, every: 2 },
  wood: { colour: '#a5713f', rough: 0.62, grain: 'wood', bump: 0.7, every: 1 },
  steel: { colour: '#b9c0c9', rough: 0.3, metal: 1, grain: 'brushed', bump: 0.12, every: 2 },
  brass: { colour: '#c9a04e', rough: 0.28, metal: 1, grain: 'brushed', bump: 0.1, every: 2 },
  copper: { colour: '#c77a4e', rough: 0.3, metal: 1, grain: 'brushed', bump: 0.1, every: 2 },
  gold: { colour: '#e2b552', rough: 0.2, metal: 1 },
  iron: { colour: '#3a3d42', rough: 0.58, metal: 0.85, grain: 'stone', bump: 0.5, every: 2 },
  plastic: { colour: '#e4e6ea', rough: 0.4 },
  rubber: { colour: '#23252a', rough: 0.86, grain: 'paper', bump: 0.3, every: 3 },
  ceramic: { colour: '#f4f1ea', rough: 0.22, coat: 0.8 },
  glass: { colour: '#dfeeff', rough: 0.05, clear: 0.24, coat: 1 },
  cloth: { colour: '#7d8aa3', rough: 0.95, grain: 'cloth', bump: 1.2, every: 4, sheen: 0.6 },
  felt: { colour: '#2f5d4a', rough: 1, grain: 'paper', bump: 1.4, every: 5, sheen: 0.9 },
  stone: { colour: '#9c9a94', rough: 0.85, grain: 'stone', bump: 1.4, every: 1 },
  plaster: { colour: '#ece7dc', rough: 0.97, grain: 'stone', bump: 0.5, every: 1 },
  leather: { colour: '#6b3f28', rough: 0.55, grain: 'leather', bump: 1, every: 3 },
  wax: { colour: '#e9d9b0', rough: 0.45, coat: 0.25, sheen: 0.3 },
  lacquer: { colour: '#a3221c', rough: 0.35, coat: 1 },
};
export const SURFACES = Object.keys(KINDS) as Surface[];
/** A surface, in any colour. `rough` 0 is a mirror, 1 is chalk. `glow` makes it a lamp. */
export function surface(
  kind: Surface,
  colour?: string,
  how: { rough?: number; bump?: number; every?: number; glow?: number; see?: number } = {},
): THREE.MeshPhysicalMaterial {
  const k = KINDS[kind];
  if (['light', 'glow'].includes(kind)) throw new Error(`A surface that shines is made with light(colour, power), not surface("${kind}")`);
  if (!k) throw new Error(`There is no surface "${kind}". Use one of: ${SURFACES.join(', ')}`);
  const m = new THREE.MeshPhysicalMaterial({
    color: colour ?? k.colour,
    roughness: how.rough ?? k.rough,
    metalness: k.metal ?? 0,
    clearcoat: k.coat ?? 0,
    clearcoatRoughness: 0.18,
    sheen: k.sheen ?? 0,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(colour ?? k.colour).lerp(new THREE.Color('#fff'), 0.4),
  });
  if (k.grain) {
    const t = relief(k.grain, 256, grains[k.grain]!(), how.every ?? k.every ?? 1);
    m.bumpMap = t;
    m.bumpScale = (how.bump ?? k.bump ?? 1) * 1.2;
    if (kind === 'wood') m.map = woodMap(colour ?? k.colour, how.every ?? 1);
    if (kind === 'wood') m.color.set('#fff');
  }
  if (kind === 'glass' || how.see !== undefined) {
    m.transparent = true;
    m.opacity = how.see ?? k.clear ?? 1;
    m.depthWrite = false;
    m.side = THREE.DoubleSide;
  }
  if (how.glow) {
    m.emissive.set(colour ?? k.colour);
    m.emissiveIntensity = how.glow;
  }
  return m;
}
const woods = new Map<string, THREE.Texture>();
function woodMap(colour: string, every: number) {
  const key = `${colour}/${every}`,
    old = woods.get(key);
  if (old) return old;
  const [c, x] = canvas(1024, 1024),
    h = grains.wood!(),
    base = new THREE.Color(colour),
    d = x.createImageData(1024, 1024),
    dark = base.clone().multiplyScalar(0.42),
    o = new THREE.Color();
  for (let i = 0; i < 1024 * 1024; i++) {
    const v = h((i % 1024) / 4, Math.floor(i / 1024) / 4),
      fine = (chance(Math.floor(i / 1024), 3) - 0.5) * 0.16;
    o.copy(dark)
      .lerp(base, Math.min(1, Math.max(0, v * 0.8 + 0.3 + fine)))
      .convertLinearToSRGB();
    d.data[i * 4] = o.r * 255;
    d.data[i * 4 + 1] = o.g * 255;
    d.data[i * 4 + 2] = o.b * 255;
    d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(every, every);
  t.anisotropy = 16;
  woods.set(key, t);
  return t;
}
/** Light itself: a colour that is as bright as you say, whatever shines on it. */
export const light = (colour: string, power = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power) });
export { canvas };

/** A real picture, a page or a window, as it is: the film curve is taken back beforehand, so that its white stays white and its greys keep their distance. */
export function asItIs(map: THREE.Texture, power = 1) {
  const m = new THREE.MeshBasicMaterial({ map, color: new THREE.Color().setScalar(power) });
  m.onBeforeCompile = (p) => {
    p.fragmentShader = p.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      { vec3 y=min(diffuseColor.rgb*.84,vec3(.9)),a=2.51-2.43*y,b=.03-.59*y;diffuseColor.rgb=(-b+sqrt(b*b+.56*a*y))/(2.*a)/.72; }`,
    );
  };
  m.customProgramCacheKey = () => 'as-it-is';
  return m;
}
