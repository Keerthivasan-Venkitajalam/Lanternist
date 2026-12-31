// What stands in the poster films: palettes, four ways to travel, and things built from cylinders, balls and bands, as the poster painters did it.
import * as THREE from 'three';
import { flat, glow, ink, type InkHow, type Three } from './spray.ts';
import type { Journey, Palette } from './inks.ts';
import { ease, mix, ramp } from './time.ts';

export { GIANTS, JOURNEYS, PALETTES, type GiantName, type Journey, type Palette, type SkyName } from './inks.ts';

export const TAU = Math.PI * 2;
/** Falls, hits, and trembles a little. */
export const fall = (t: number, a: number, long = 0.5) => {
  const k = ramp(t, a, a + long);
  return k < 1 ? k * k : 1 - 0.05 * Math.exp(-(t - a - long) * 5) * Math.abs(Math.sin((t - a - long) * 16));
};
/** Always the same number for the same i, 0 to 1. */
export const lot = (i: number, n = 0) => Math.abs((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1);

// ---- building
export const group = (...kids: (THREE.Object3D | false | null | undefined)[]) => {
  const g = new THREE.Group(),
    all = kids.filter(Boolean) as THREE.Object3D[];
  if (all.length) g.add(...all);
  return g;
};
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d),
  tube = (a: number, b: number, h: number, n = 48, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open),
  ball = (r: number, n = 40) => new THREE.SphereGeometry(r, n, n / 2),
  lathe = (p: [number, number][], n = 72) =>
    new THREE.LatheGeometry(
      p.map((q) => new THREE.Vector2(...q)),
      n,
    );
export const shape = (p: [number, number][]) => {
  const s = new THREE.Shape();
  p.forEach(([x, y], i) => {
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  });
  s.closePath();
  return s;
};
export type C = CanvasRenderingContext2D;
export type Drawn<A extends unknown[]> = THREE.CanvasTexture & { redo: (...a: A) => void };
/** A canvas as something printed: draw(c, w, h, …) in its own units, `res` pixels for one. */
export function drawn<A extends unknown[]>(w: number, h: number, draw: (c: C, w: number, h: number, ...a: A) => void, res = 1): Drawn<A> {
  const c = document.createElement('canvas');
  Object.assign(c, { width: Math.round(w * res), height: Math.round(h * res) });
  const x = c.getContext('2d')!,
    t = new THREE.CanvasTexture(c) as unknown as Drawn<A>;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 16;
  t.redo = (...a) => {
    x.setTransform(res, 0, 0, res, 0, 0);
    x.globalAlpha = 1;
    x.clearRect(0, 0, w, h);
    x.save();
    draw(x, w, h, ...a);
    x.restore();
    t.needsUpdate = true;
  };
  return t;
}
export const printed = (w: number, h: number, draw: (c: C, w: number, h: number) => void, res = 1) => {
  const t = drawn<[]>(w, h, draw, res);
  t.redo();
  return t;
};
export const card = (w: number, h: number, map: THREE.Texture, o: InkHow & { inks?: readonly string[] } = {}) =>
  mesh(new THREE.PlaneGeometry(w, h), ink(o.inks ?? ['#8d8d8d', '#e6e6e6', '#ffffff'], { cut: 0.5, ...o, map }));
/** Paper that stands in the picture: a little shade, and what is printed on it stays readable. */
export const PAPER: InkHow & { inks: Three } = { inks: ['#d9c7a2', '#f7ecd4', '#fffaf0'], cut: 1, even: 0.55, span: [0.1, 0.6], spray: 0.3 };
export interface Fonts {
  head: string;
  body: string;
  code: string;
}
export interface TextHow {
  font?: string;
  weight?: number;
  colour?: string;
  align?: 'left' | 'center' | 'right';
  gap?: number;
  max?: number;
}
/** One line, never wider than `max`. Returns how wide it is, and how high its letters are. */
export function text(c: C, s: string, x: number, y: number, size: number, o: TextHow = {}) {
  let gap = o.gap ?? 0,
    z = size;
  const set = () => {
      c.font = `${o.weight ?? 600} ${z}px "${o.font}"`;
      c.letterSpacing = `${gap}px`;
    },
    wide = () => c.measureText(s).width - gap;
  set();
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillStyle = o.colour ?? '#000';
  let w = wide();
  if (o.max && w > o.max) {
    z *= o.max / w;
    gap *= o.max / w;
    set();
    w = wide();
  }
  c.fillText(s, o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2, y);
  c.letterSpacing = '0px';
  return { w, size: z, x: o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2 };
}
export const plate = (c: C, x: number, y: number, w: number, h: number, colour: string, line?: string, r = 14) => {
  c.fillStyle = colour;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
  if (!line) return;
  c.strokeStyle = line;
  c.lineWidth = Math.max(3, h * 0.03);
  c.stroke();
};
/** A way along points [x, z]. */
export class Way extends THREE.Group {
  curve: THREE.Curve<THREE.Vector3>;
  long: number;
  private strips: { g: THREE.BufferGeometry; n: number }[] = [];
  constructor(points: [number, number][], y = 0) {
    super();
    const v = points.map(([x, z]) => new THREE.Vector3(x, y, z));
    this.curve = v.length > 2 ? new THREE.CatmullRomCurve3(v, false, 'centripetal') : new THREE.LineCurve3(v[0]!, v[1]!);
    this.long = this.curve.getLength();
  }
  strip(side: number, wide: number, m: THREE.Material, up = 0.02, thick = 0) {
    const n = Math.ceil(this.long / 0.5),
      v: number[] = [],
      idx: number[] = [],
      p = new THREE.Vector3(),
      d = new THREE.Vector3(),
      at = (k: number, s: number, h: number) => {
        this.curve.getPointAt(k, p);
        this.curve.getTangentAt(k, d);
        v.push(p.x - d.z * s, p.y + h, p.z + d.x * s);
      };
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      at(k, side - wide, up + thick);
      at(k, side + wide, up + thick);
      at(k, side + wide, up);
      at(k, side - wide, up);
      if (i)
        for (const [q, w] of [
          [0, 1],
          [1, 2],
          [3, 0],
        ] as const) {
          const a = (i - 1) * 4,
            b = i * 4;
          idx.push(a + q, b + q, a + w, a + w, b + q, b + w);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    this.strips.push({ g, n: idx.length });
    this.add(new THREE.Mesh(g, m));
    return this;
  }
  ties(w: number, h: number, d: number, step: number, m: THREE.Material) {
    const n = Math.floor(this.long / step),
      t = new THREE.InstancedMesh(box(w, h, d), m, n),
      o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      this.put(o, ((i + 0.5) * step) / this.long);
      o.updateMatrix();
      t.setMatrixAt(i, o.matrix);
    }
    t.frustumCulled = false;
    this.add(t);
    return this;
  }
  /** Drawn as far as k. */
  grow(k: number) {
    for (const s of this.strips) s.g.setDrawRange(0, Math.floor((s.n * k) / 18) * 18);
  }
  put(o: THREE.Object3D, k: number, y = 0) {
    const p = this.curve.getPointAt(Math.min(1, Math.max(0, k))),
      d = this.curve.getTangentAt(Math.min(1, Math.max(0, k)));
    o.position.set(p.x, p.y + y, p.z);
    o.rotation.set(0, Math.atan2(d.x, d.z), 0);
  }
}
export interface Vehicle extends THREE.Group {
  lights: { k: { value: number } }[];
  /** Where the traveller stands when it leaves, and how large that place is. */
  seat: [number, number, number];
  long: number;
}
const vehicle = (long: number, seat: [number, number, number], ...parts: THREE.Object3D[]): Vehicle =>
  Object.assign(group(...parts), { lights: [] as Vehicle['lights'], seat, long });

/** Everything of one film, in its palette and on its way. */
export function things(p: Palette, journey: Journey, fonts: Fonts) {
  const iron = (o: InkHow = {}) => ink(p.iron, { span: [0.22, 0.9], ...o }),
    brass = (o: InkHow = {}) => ink(p.brass, { span: [0.22, 0.8], ...o }),
    red = (o: InkHow = {}) => ink(p.red, { span: [0.25, 0.85], ...o }),
    wood = (o: InkHow = {}) => ink(p.wood, { span: [0.2, 0.95], ...o }),
    body = (o: InkHow = {}) => ink(p.body, { span: [0.3, 0.92], rim: p.iron[2], rimly: 0.35, ...o }),
    cream = () => flat(p.paper),
    warm = '#ffdf9a';
  const lamp = (high = 5, light = '#ffe2a0') => {
    const c = glow(light, [high * 1.1, high * 1.02], 0.5, 'cone'),
      h = glow(light, 3.2, 0.9);
    c.position.set(0, high * 0.5, 0);
    h.position.set(0, high, 0.1);
    return group(
      mesh(tube(0.06, 0.1, high, 16), iron(), 0, high / 2, 0),
      mesh(
        lathe(
          [
            [0.62, 0],
            [0.5, 0.1],
            [0.16, 0.32],
            [0.08, 0.6],
            [0, 0.6],
          ],
          40,
        ),
        iron(),
        0,
        high,
        0,
      ),
      mesh(ball(0.2, 24), flat(light), 0, high, 0),
      c,
      h,
    );
  };
  const person = (i = 0, o: { bag?: boolean; high?: number } = {}) => {
    const m = body({ span: [0.35, 0.95], rimly: 0.15 }),
      woman = i % 2 === 1,
      g = group(
        mesh(
          lathe(
            [
              [0.2, 0],
              [0.3, 0.02],
              [0.27, 0.55],
              [0.22, 0.95],
              [0.27, 1.32],
              [0.2, 1.44],
              [0.07, 1.5],
              [0, 1.5],
            ],
            32,
          ),
          m,
        ),
        mesh(
          ball(0.115, 24),
          ink(
            [
              ['#6e4630', '#d79a6c', '#ffe0b8'],
              ['#2c1810', '#6e4630', '#c08a60'],
              ['#4a2a1a', '#a56a44', '#e8b48a'],
            ][i % 3]!,
          ),
          0,
          1.6,
          0,
        ),
        mesh(
          lathe(
            woman
              ? [
                  [0.24, 0],
                  [0.13, 0.03],
                  [0.12, 0.14],
                  [0, 0.17],
                ]
              : [
                  [0.21, 0],
                  [0.13, 0.02],
                  [0.12, 0.13],
                  [0, 0.15],
                ],
            28,
          ),
          m,
          0,
          1.65,
          0,
        ),
        o.bag !== false && mesh(box(0.16, 0.36, 0.5), red(), 0.36, 0.3, 0),
      );
    g.scale.setScalar((o.high ?? 1.75) / 1.75);
    return g;
  };
  const label = (a: string, b: string | undefined, w: number, h = w * 0.55, colour = p.accent) => {
    const m = card(
      w,
      h,
      printed(420, Math.round((420 * h) / w), (c, W, H) => {
        plate(c, 4, 4, W - 8, H - 8, '#f6ead0', colour, 26);
        text(c, a, W / 2, H * (b ? 0.47 : 0.62), H * 0.34, { font: fonts.head, weight: 700, colour: p.ink, max: W - 60 });
        if (b) text(c, b, W / 2, H * 0.82, H * 0.25, { font: fonts.body, colour, max: W - 60 });
      }),
      { cut: 0.2, clear: true },
    );
    return m;
  };
  const sign = (a: string, b: string | undefined, colour: string, w = 8.4) => {
    const h = w * 0.446;
    return group(
      card(
        w,
        h,
        printed(560, 250, (c, W, H) => {
          plate(c, 5, 5, W - 10, H - 10, p.ink, colour, 24);
          text(c, a, W / 2, b ? 122 : 156, b ? 92 : 104, { font: fonts.head, weight: 700, colour: '#fdf0cf', max: W - 60 });
          if (b) text(c, b, W / 2, 202, 54, { font: fonts.body, colour: '#f6d9a4', gap: 2, max: W - 70 });
        }),
        { cut: 0, even: 1, clear: true },
      ),
      mesh(tube(w * 0.014, w * 0.014, w * 0.43), iron(), 0, -h / 2 - w * 0.2, -0.1),
    );
  };

  // ---- the ways
  const way = (points: [number, number][], bright?: string) => {
    const w = new Way(points);
    if (bright) return w.strip(0, journey === 'rail' ? 0.95 : 0.35, flat(bright, { spray: 0.2 }), 0.05);
    if (journey === 'rail') {
      const r = ink([p.iron[1], p.iron[2], '#ffffff'], { span: [0.4, 0.95] });
      return w
        .strip(-0.75, 0.075, r, 0.04, 0.16)
        .strip(0.75, 0.075, r, 0.04, 0.16)
        .ties(2.5, 0.1, 0.26, 0.78, ink([p.ground[0], p.ink, p.ground[1]]));
    }
    if (journey === 'road')
      return w
        .strip(0, 2.1, ink([p.ink, p.iron[0], p.iron[1]], { span: [0.6, 1.1] }), 0.01)
        .strip(-1.95, 0.06, cream(), 0.03)
        .strip(1.95, 0.06, cream(), 0.03)
        .ties(0.14, 0.02, 1.5, 3.4, cream());
    // On the water and in the air the way is what somebody else has left behind.
    const f = flat(journey === 'sea' ? '#eef7ea' : '#fffaf0', { clear: true });
    f.uniforms.op!.value = journey === 'sea' ? 0.42 : 0.55;
    return w.strip(-0.8, 0.14, f, 0.03).strip(0.8, 0.14, f, 0.03);
  };

  // ---- what travels. Its front looks along +z, its end lies at -long.
  const W = 1.55,
    LOW = 0.55,
    TOP = 4,
    section = (u: number, k: number): [number, number] => {
      const a = u * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a),
        e = 0.62;
      return [Math.sign(c) * Math.abs(c) ** e * W * k, LOW + (TOP - LOW) * Math.max(0, s) ** e * (0.35 + 0.65 * k)];
    };
  const hull = (z0: number, z1: number, nose: number, u0 = 0, u1 = 1, off = 0, rows = 44, cols = 48) => {
    const v: number[] = [],
      idx: number[] = [];
    for (let i = 0; i <= rows; i++) {
      const q = i / rows,
        z = z0 + (z1 - z0) * (nose ? 1 - (1 - q) ** 2 : q),
        k = nose ? Math.sqrt(Math.max(0, 1 - Math.min(1, Math.max(0, 1 - (z - z0) / nose)) ** 2.3)) : 1;
      for (let j = 0; j <= cols; j++) {
        const u = mix(u0, u1, j / cols),
          [x, y] = section(u, k),
          a = u * Math.PI;
        v.push(x + off * Math.cos(a), y + off * Math.sin(a), -(z - off * (1 - k)));
        if (i && j) {
          const a1 = (i - 1) * (cols + 1) + j,
            b1 = i * (cols + 1) + j;
          idx.push(a1 - 1, a1, b1 - 1, a1, b1, b1 - 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const end = () => {
    const s: [number, number][] = [];
    for (let i = 0; i <= 40; i++) s.push(section(i / 40, 1));
    return new THREE.ShapeGeometry(shape(s));
  };
  const back = (z: number, y = 1.3, x = 0.95) =>
    [-x, x].map((q) => {
      const h = glow('#ff5a36', 1.9, 0.95);
      h.position.set(q, y, z - 0.15);
      return group(h, mesh(tube(0.15, 0.15, 0.1), flat('#ff7a50'), q, y, z - 0.05, Math.PI / 2));
    });
  const front = (g: Vehicle, spots: [number, number, number, number][]) => {
    for (const [x, y, z, r] of spots) {
      const h = glow('#ffe9b0', r * 14, 0.85);
      h.position.set(x, y, z + 0.5);
      g.add(mesh(tube(r * 1.3, r * 1.3, 0.3), brass(), x, y, z, Math.PI / 2), mesh(tube(r, r, 0.34), flat('#ffe9b0'), x, y, z, Math.PI / 2), h);
      g.lights.push(h);
    }
    return g;
  };
  const engine = (long: number) => {
    const g = vehicle(long, [0, 0.95, -long - 0.8], mesh(hull(0, long, 4.6), body()), mesh(end(), body(), 0, 0, -long), ...back(-long));
    for (const u of [0.1, 0.135, 0.17])
      for (const m of [0, 1]) g.add(mesh(hull(0.35, long, 4.6, m ? 1 - u - 0.012 : u, m ? 1 - u : u + 0.012, 0.025, 40, 2), brass()));
    g.add(
      mesh(hull(2.6, 4.2, 0, 0.36, 0.64, 0.02, 4, 24), ink([p.ink, p.body[0], p.iron[2]], { span: [0.5, 1] })),
      mesh(box(2.9, 0.5, long - 1.6), ink([p.ink, p.ink, p.body[1]]), 0, 0.42, -long / 2 - 0.6),
    );
    return front(g, [
      [0, 2.65, 0.02, 0.24],
      [-0.8, 1.15, -0.55, 0.15],
      [0.8, 1.15, -0.55, 0.15],
    ]);
  };
  const windows = (n: number, x: number, y: number, z0: number, step: number, w: number, h: number) => {
    const m = new THREE.InstancedMesh(box(0.06, h, w), flat(warm), n * 2),
      o = new THREE.Object3D();
    for (let i = 0; i < n * 2; i++) {
      o.position.set(i % 2 ? x : -x, y, z0 - (i >> 1) * step);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.frustumCulled = false;
    return m;
  };
  const train = (n: number) => {
    const L = 15,
      g = engine(L);
    for (let i = 0; i < n; i++) {
      const z = -L - 0.5 - i * 17.6,
        c = group(
          mesh(hull(0, 17, 0, 0, 1, 0, 1), body()),
          mesh(end(), body()),
          mesh(end(), body(), 0, 0, -17),
          windows(9, 1.53, 2.55, -1.4, 1.78, 1.15, 0.95),
          mesh(box(2.7, 0.5, 16), ink([p.ink, p.ink, p.body[1]]), 0, 0.42, -8.5),
        );
      for (const m of [0, 1]) for (const u of [0.1, 0.17]) c.add(mesh(hull(0, 17, 0, m ? 1 - u - 0.01 : u, m ? 1 - u : u + 0.01, 0.025, 1, 2), brass()));
      c.position.z = z;
      g.add(c);
    }
    g.long = L + n * 17.6;
    g.seat = [0, 0.95, -g.long - 0.7];
    if (n) g.add(...back(-g.long));
    return g;
  };
  const ship = (long = 16) => {
    const s = new THREE.Shape(),
      H = long * 0.17,
      w = long * 0.15;
    // Seen from above: a bow, a belly, a round stern.
    s.moveTo(0, 0);
    s.quadraticCurveTo(w * 0.9, -long * 0.16, w, -long * 0.42);
    s.lineTo(w * 0.96, -long * 0.8);
    s.quadraticCurveTo(w * 0.8, -long, 0, -long);
    s.quadraticCurveTo(-w * 0.8, -long, -w * 0.96, -long * 0.8);
    s.lineTo(-w, -long * 0.42);
    s.quadraticCurveTo(-w * 0.9, -long * 0.16, 0, 0);
    const layer = (y: number, h: number, k: number, m: THREE.Material, dz = 0) => {
        const o = mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 24 }), m, 0, y + h, dz, Math.PI / 2);
        o.scale.set(k, k, 1);
        return o;
      },
      g = vehicle(long, [0, H + 0.1 + long * 0.065, -long * 0.8]);
    g.add(
      layer(-0.3, 0.7, 0.995, red()),
      layer(0.4, H - 0.4, 1, body()),
      layer(H, 0.12, 1.005, brass()),
      layer(H + 0.1, long * 0.065, 0.74, ink(['#a98e6a', '#f2e4c4', '#fffaf0'], { span: [0.25, 0.8] }), -long * 0.17),
      layer(H + 0.1 + long * 0.065, long * 0.055, 0.45, ink(['#a98e6a', '#f2e4c4', '#fffaf0'], { span: [0.25, 0.8] }), -long * 0.2),
      windows(8, w * 0.725, H + long * 0.036, -long * 0.33, long * 0.047, long * 0.024, long * 0.03),
    );
    for (const z of [-0.38, -0.54]) {
      const y = H + long * 0.12;
      g.add(
        mesh(tube(long * 0.034, long * 0.038, long * 0.11, 32), red(), 0, y + long * 0.05, long * z, -0.14),
        mesh(tube(long * 0.035, long * 0.035, long * 0.03, 32), iron(), 0, y + long * 0.105, long * z - long * 0.009, -0.14),
      );
    }
    return front(g, [[0, H * 1.35, -long * 0.18, long * 0.014]]);
  };
  const wheelAt = (x: number, y: number, z: number, r: number) =>
    group(
      mesh(tube(r, r, r * 0.55, 40), ink([p.ink, p.ink, p.iron[1]]), x, y, z, 0, 0, Math.PI / 2),
      mesh(tube(r * 0.5, r * 0.5, r * 0.6, 32), brass(), x, y, z, 0, 0, Math.PI / 2),
    );
  const van = (long = 7) => {
    const u = long / 7,
      s = new THREE.Shape();
    s.moveTo(0, 0.7);
    s.lineTo(0.12, 1.5);
    s.quadraticCurveTo(0.3, 1.95, 1.3, 2.1);
    s.quadraticCurveTo(1.9, 3.3, 2.9, 3.45);
    s.lineTo(6.6, 3.45);
    s.quadraticCurveTo(7, 3.4, 7, 3);
    s.lineTo(7, 0.7);
    s.closePath();
    const g = vehicle(long, [0, 0.75 * u, -7.5 * u]),
      b = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.14, bevelSegments: 5, curveSegments: 24 }),
      all = group(
        mesh(b, body(), -1.2, 0, 0, 0, Math.PI / 2),
        mesh(box(2.72, 0.12, 6.9), brass(), 0, 1.72, -3.6),
        mesh(box(2.1, 0.85, 0.08), flat(warm), 0, 2.62, -1.62, -0.42),
        ...[-1.38, 1.38].map((x) => mesh(box(0.04, 0.75, 1.1), flat(warm), x, 2.6, -2.9)),
      );
    all.children[0]!.rotation.y = Math.PI / 2;
    all.children[0]!.position.set(-1.2, 0, 0);
    for (const x of [-1.25, 1.25]) for (const z of [-1.5, -5.5]) all.add(wheelAt(x, 0.62, z, 0.62));
    all.scale.setScalar(u);
    g.add(all, ...back(-long - 0.12, 1.15 * u, 1.05 * u));
    return front(g, [
      [-0.85 * u, 1.25 * u, 0.12, 0.2 * u],
      [0.85 * u, 1.25 * u, 0.12, 0.2 * u],
    ]);
  };
  const plane = (long = 10) => {
    const r = long * 0.075,
      g = vehicle(long, [0, r * 1.2, -long * 0.55]),
      f = mesh(
        lathe([
          [0, 0],
          [r * 0.5, 0.02 * long],
          [r * 0.88, 0.08 * long],
          [r, 0.22 * long],
          [r * 0.96, 0.55 * long],
          [r * 0.5, 0.86 * long],
          [r * 0.12, long],
          [0, long],
        ]),
        ink([p.iron[1], p.iron[2], '#ffffff'], { span: [0.2, 0.85] }),
        0,
        long * 0.12,
        0,
        -Math.PI / 2,
      ),
      flatWing = (w: number, a: number, b: number, z: number, y: number) =>
        mesh(
          new THREE.ExtrudeGeometry(
            shape([
              [0, 0],
              [w, -a * 0.35],
              [w, -a * 0.35 - b],
              [0, -a],
              [-w, -a * 0.35 - b],
              [-w, -a * 0.35],
            ]),
            { depth: long * 0.012, bevelEnabled: false },
          ),
          body(),
          0,
          y,
          z,
          -Math.PI / 2,
        );
    // The outline is drawn from the front edge backwards, and laid flat.
    for (const o of [
      flatWing(long * 0.52, long * 0.2, long * 0.08, -long * 0.24, long * 0.12),
      flatWing(long * 0.19, long * 0.1, long * 0.05, -long * 0.84, long * 0.13),
    ]) {
      o.rotation.x = Math.PI / 2;
      o.scale.z = -1;
      g.add(o);
    }
    g.add(
      f,
      mesh(
        new THREE.ExtrudeGeometry(
          shape([
            [0, 0],
            [long * 0.16, 0],
            [long * 0.15, long * 0.15],
            [long * 0.09, long * 0.15],
          ]),
          { depth: long * 0.012, bevelEnabled: false },
        ),
        red(),
        0,
        long * 0.13,
        -long * 0.82,
        0,
        Math.PI / 2,
      ),
    );
    for (const s of [-1, 1]) {
      const e = mesh(tube(long * 0.03, long * 0.022, long * 0.13, 24), brass(), s * long * 0.2, long * 0.12, -long * 0.3, Math.PI / 2);
      g.add(e, mesh(new THREE.CircleGeometry(long * 0.075, 40), flat(p.paper, { clear: true }), s * long * 0.2, long * 0.12, -long * 0.225));
      ((g.children.at(-1) as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.op!.value = 0.35;
    }
    return front(g, [[0, long * 0.12, 0.05, long * 0.018]]);
  };
  const vehicleOf = (long?: number): Vehicle =>
    journey === 'rail' ? engine(long ?? 9) : journey === 'sea' ? ship(long ?? 11) : journey === 'road' ? van(long ?? 7) : plane(long ?? 11);
  /** The one that leaves at the end, large, with a place for the traveller at its back. */
  const leaving = (): Vehicle => {
    const v = journey === 'rail' ? train(3) : journey === 'sea' ? ship(26) : journey === 'road' ? van(10) : plane(24),
      z = -v.long,
      b = new THREE.Group();
    if (journey === 'rail' || journey === 'road') {
      const y = journey === 'rail' ? 0 : 0.35,
        d = journey === 'rail' ? 0.05 : 0.14;
      b.add(mesh(box(1.5, 2.5, 0.06), flat(warm), 0, 2.3 + y, d), mesh(box(2.9, 0.16, 1.5), brass(), 0, 0.86 + y, 0.75 + d));
      for (const h of [1.25, 1.95]) b.add(mesh(box(2.9, 0.07, 0.07), brass(), 0, h + y, 1.45 + d));
      for (let i = 0; i <= 8; i++) b.add(mesh(box(0.05, 1.1, 0.05), brass(), -1.45 + i * 0.3625, 1.4 + y, 1.45 + d));
      const w = glow(warm, 6, 0.55);
      w.position.set(0, 2.5 + y, 0.3 + d);
      b.add(w);
      v.seat = [0, 0.95 + y, z - 0.8 - d];
    } else if (journey === 'sea') v.seat = [0, 26 * 0.235 + 0.1, z * 0.8];
    else v.seat = journey === 'air' ? [24 * 0.17, 24 * 0.15, z * 0.42] : [0, 24 * 0.2, z * 0.6];
    b.position.z = z;
    b.rotation.y = Math.PI;
    v.add(b);
    return v;
  };
  /** Ground, horizon and what stands beside the way. */
  const land = (o: { along?: boolean; far?: number } = {}) => {
    const g = new THREE.Group(),
      m = ink(p.ground, { span: [0.6, 1.06] }),
      floor = mesh(new THREE.PlaneGeometry(700, 700), m, 0, -0.06, -200, -Math.PI / 2);
    g.add(floor);
    if (journey === 'sea') {
      // Short bright strokes that lie closer together towards the horizon.
      const n = 260,
        w = new THREE.InstancedMesh(box(1, 0.02, 0.1), flat(p.ground[2], { clear: true }), n),
        q = new THREE.Object3D();
      (w.material as THREE.ShaderMaterial).uniforms.op!.value = 0.55;
      for (let i = 0; i < n; i++) {
        const z = 8 - lot(i) ** 1.5 * 170;
        q.position.set((lot(i, 1) - 0.5) * (14 - z * 1.1), 0, z);
        q.scale.set(0.6 + lot(i, 2) * (1.2 - z * 0.03), 1, 1 - z * 0.03);
        q.updateMatrix();
        w.setMatrixAt(i, q.matrix);
      }
      w.frustumCulled = false;
      g.add(w);
    }
    if (journey === 'air') {
      // Above the clouds: deep air, and white heaps in it. What flies and what is written stands out against the blue.
      floor.material = ink([p.body[0], p.skies.noon.inks[0], p.skies.noon.inks[1]], { span: [0.6, 1.25] });
      for (let i = 0; i < 46; i++) {
        const z = -12 - lot(i) * 150,
          s = 5 + lot(i, 2) * 9,
          c = mesh(ball(1, 28), ink([p.skies.noon.inks[1], '#e9eee6', '#ffffff'], { span: [0.3, 0.9] }), (lot(i, 1) - 0.5) * 190, -1.7, z);
        c.scale.set(s, s * 0.34, s * 0.6);
        if (Math.abs(c.position.x) > s + 3) g.add(c);
      }
    }
    if (journey === 'road')
      for (let i = 0; i < 9; i++) {
        const c = mesh(ball(1, 40), ink([p.ground[0], p.ground[1], p.ground[2]], { span: [0.25, 1] }), (i % 2 ? 1 : -1) * (26 + lot(i) * 40), -1, -60 - i * 13);
        c.scale.set(24 + lot(i, 1) * 16, 6 + lot(i, 2) * 9, 10);
        g.add(c);
      }
    if (o.along)
      for (let i = 0; i < 9; i++) {
        const z = -14 - i * 15;
        if (journey === 'rail') {
          g.add(mesh(tube(0.08, 0.12, 7), iron(), 6.2, 3.5, z), mesh(box(1.6, 0.1, 0.1), iron(), 6.2, 6.4, z));
          if (i) for (const x of [-0.7, 0.7]) g.add(mesh(tube(0.018, 0.018, 15), flat(p.iron[2]), 6.2 + x, 6.4, z + 7.5, Math.PI / 2));
        } else if (journey === 'road')
          for (const x of [-4.6, 4.6])
            g.add(
              mesh(
                lathe([
                  [0, 0],
                  [0.75, 0.6],
                  [0.62, 2.4],
                  [0, 5.4],
                ]),
                ink([p.ground[0], p.body[1], p.body[2]], { span: [0.2, 1] }),
                x,
                0.6,
                z,
              ),
              mesh(tube(0.12, 0.14, 1.2), wood(), x, 0.5, z),
            );
        else if (journey === 'sea' && i < 5)
          for (const x of [-4.4, 4.4])
            g.add(
              mesh(
                lathe([
                  [0, -0.2],
                  [0.7, 0],
                  [0.55, 0.6],
                  [0.16, 1.8],
                  [0, 1.9],
                ]),
                i % 2 ? red() : iron(),
                x,
                0,
                z,
              ),
            );
      }
    return g;
  };
  const barrier = (long = 8.4) => {
    const arm = new THREE.Group(),
      l = glow('#ff4a28', 2.6, 1);
    arm.position.set(0, 1.35, 0.1);
    for (let i = 0; i < 12; i++)
      arm.add(
        mesh(
          tube(0.13, 0.13, long / 12, 24),
          i % 2 ? ink(['#a98e6a', '#f2e4c4', '#fffaf0'], { span: [0.25, 0.8] }) : red(),
          (i + 0.5) * (long / 12),
          0,
          0,
          0,
          0,
          Math.PI / 2,
        ),
      );
    l.position.set(long / 2, 0, 0.35);
    arm.add(mesh(box(1.1, 0.7, 0.4), iron(), -0.7, 0, 0), l, mesh(ball(0.2, 24), flat('#ff6a45'), long / 2, 0, 0.2));
    return Object.assign(group(mesh(box(0.5, 1.5, 0.5), iron(), 0, 0.75, 0), arm), { arm, lamp: l });
  };
  const signal = (high = 7) => {
    const arm = new THREE.Group(),
      l = glow('#ff4326', 3, 0.95);
    arm.position.set(0, high - 0.7, 0.2);
    arm.add(
      mesh(box(2.3, 0.42, 0.06), red({ span: [0.3, 1.1] }), 1.15, 0, 0),
      mesh(box(0.24, 0.42, 0.08), cream(), 1.8, 0, 0),
      mesh(tube(0.24, 0.24, 0.1), iron(), -0.3, -0.1, 0, Math.PI / 2),
    );
    l.position.set(-0.3, high - 0.8, 0.4);
    return Object.assign(group(mesh(tube(0.09, 0.14, high, 20), iron(), 0, high / 2, 0), mesh(ball(0.17, 20), iron(), 0, high + 0.1, 0), arm, l), {
      arm,
      lamp: l,
    });
  };
  const clock = (r = 3) => {
    const face = printed(1000, 1000, (c) => {
        const k = c.createRadialGradient(430, 380, 60, 500, 500, 540);
        k.addColorStop(0, '#fffaf0');
        k.addColorStop(0.55, '#f8e6bb');
        k.addColorStop(1, '#dda55a');
        c.fillStyle = k;
        c.beginPath();
        c.arc(500, 500, 498, 0, TAU);
        c.fill();
        c.translate(500, 500);
        c.fillStyle = p.ink;
        for (let i = 0; i < 60; i++) {
          c.save();
          c.rotate((i / 60) * TAU);
          if (i % 5) c.fillRect(-4, -470, 8, 26);
          else {
            const w = i % 15 ? 15 : 28;
            c.beginPath();
            c.moveTo(-w, -470);
            c.lineTo(w, -470);
            c.lineTo(w * 0.62, -345);
            c.lineTo(-w * 0.62, -345);
            c.fill();
          }
          c.restore();
        }
      }),
      hand = (long: number, wide: number, z: number, m: THREE.Material) =>
        mesh(
          new THREE.ExtrudeGeometry(
            shape([
              [-wide, -long * 0.2],
              [wide, -long * 0.2],
              [wide * 0.62, long * 0.86],
              [0, long],
              [-wide * 0.62, long * 0.86],
            ]),
            { depth: 0.04, bevelEnabled: false },
          ),
          m,
          0,
          0,
          z,
        ),
      h = hand(r * 0.6, r * 0.055, 0.06, flat(p.ink)),
      m = hand(r * 0.9, r * 0.04, 0.12, flat(p.ink)),
      s = hand(r * 0.92, r * 0.012, 0.18, flat(p.accent));
    return Object.assign(
      group(
        mesh(new THREE.CircleGeometry(r, 128), ink(['#777777', '#eeeeee', '#ffffff'], { map: face, cut: 0.12, even: 1 })),
        mesh(new THREE.TorusGeometry(r * 1.05, r * 0.085, 28, 128), iron()),
        mesh(new THREE.TorusGeometry(r * 0.985, r * 0.025, 16, 128), brass()),
        mesh(tube(r * 1.12, r * 1.12, r * 0.5, 96, true), iron(), 0, 0, -r * 0.26, Math.PI / 2),
        h,
        m,
        s,
        mesh(tube(r * 0.075, r * 0.075, 0.3), brass(), 0, 0, 0.12, Math.PI / 2),
      ),
      {
        /** Seconds of the day. The second hand steps, like the ones on a platform; the minute hand jumps on the minute. */
        set: (sec: number) => {
          const a = Math.floor(sec),
            min = Math.floor(sec / 60);
          s.rotation.z = -((a - 1 + ease(sec - a, 0, 0.14)) / 60) * TAU;
          m.rotation.z = -((min - 1 + ease(sec - min * 60, 0, 0.16)) / 60) * TAU;
          h.rotation.z = -(((sec / 3600) % 12) / 12) * TAU;
        },
      },
    );
  };
  /** The front of a large building, for clocks and boards. */
  const tower = () => {
    const g = new THREE.Group(),
      m = iron({ span: [0.2, 0.95], ramp: [0, 0.035, 0, -0.15] });
    for (let i = -7; i <= 7; i++) {
      const h = 26 - Math.abs(i) * 2.1;
      g.add(mesh(box(0.85, h, 1.3), m, i * 1.32, h / 2 - 1, -2.6 - Math.abs(i) * 0.28));
    }
    return g;
  };
  return {
    p,
    fonts,
    journey,
    iron,
    brass,
    red,
    wood,
    body,
    cream,
    lamp,
    person,
    label,
    sign,
    way,
    vehicleOf,
    leaving,
    land,
    barrier,
    signal,
    clock,
    tower,
    front,
  };
}
export type Things = ReturnType<typeof things>;
/** x and y of a bell, a phone or a cup are built around the middle; these say how it is turned towards us. */
