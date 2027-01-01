// The ready pictures of a poster film. Each takes data and gives a poster that moves. t counts from the start of its scene.
import * as THREE from 'three';
import { PRINTS, giant } from './giants.ts';
import {
  PAPER,
  TAU,
  type Way,
  ball,
  box,
  card,
  drawn,
  fall,
  group,
  lathe,
  lot,
  mesh,
  plate,
  printed,
  text,
  tube,
  type C,
  type Fonts,
  type GiantName,
  type Journey,
  type Palette,
  type SkyName,
  type TextHow,
  type Things,
} from './journey.ts';
import { flat, glow, ink, mixed, type Sky } from './spray.ts';
import { qr } from './qr.ts';
import { arrive, clamp, ease, mix, ramp, smooth } from './time.ts';

export type V3 = [number, number, number];
export interface Seen {
  cam: { eye: V3; look: V3; fov?: number; roll?: number; shift?: [number, number] };
  sun?: V3;
  sky?: Sky;
  haze?: string;
  /** Where the haze begins and where nothing else is left, in units from the lens. */
  reach?: [number, number];
  black?: number;
  margin?: number;
}
export type Spot = (x: number, y: number, z: number) => [number, number];
export interface Plate {
  root: THREE.Object3D;
  place: (t: number) => Seen;
  /** Printed over the picture, in units: the film is 1080 high and W wide. `to` says where a place of the scene lies on the sheet. */
  over?: (c: C, t: number, to: Spot) => void;
}
export interface Setting {
  t: Things;
  p: Palette;
  fonts: Fonts;
  journey: Journey;
  W: number;
  /** Higher than wide. */
  tall: boolean;
  len: number;
  scene: string;
  /** When a sentence of the scene begins and ends, counted from 1. */
  say: (i: number) => number;
  said: (i: number) => number;
  lines: number;
  /** The one that travels through the whole film. */
  traveller: (high?: number) => THREE.Group;
  asset: (file: string) => Promise<THREE.Texture>;
  text: (file: string) => Promise<string>;
  sky: (name: SkyName | undefined, or: SkyName, more?: Partial<Sky>) => Sky;
  /** Text over the picture, measured for the checks. */
  write: (c: C, s: string, x: number, y: number, size: number, o?: TextHow & { back?: string }) => { w: number; size: number };
  /** Another scene of the film, as a picture. Only after everything is built. */
  shoot: (scene: string, second: number, width: number) => HTMLCanvasElement;
  later: (f: () => void) => void;
  scenes: { id: string; seconds: number; at?: number; place?: string }[];
}
export interface Base {
  picture: string;
  sky?: SkyName;
  /** The title at the foot of the poster, and the line under it. */
  name?: string;
  line?: string;
  /** From `line2_at` seconds on another line stands there. */
  line2?: string;
  line2_at?: number;
}
type Make<D> = (s: Setting, d: D & Base) => Promise<Plate>;
const pair = (l: string | { name: string; line?: string }) => (typeof l === 'string' ? { name: l } : l);
const paperColour = '#f7ead0';
/** A small card that is printed over the picture: a word on top in the code font, and a line that is typed. */
const note = (s: Setting, c: C, t: number, n: { head?: string; text: string; at: number }, box: { x: number; y: number; w: number }) => {
  const k = ease(t, n.at, n.at + 0.45);
  if (!k) return;
  const h = n.head ? 128 : 88;
  c.save();
  c.globalAlpha = k;
  c.translate(box.x, box.y + (1 - k) * 14);
  // On a wide sheet there is room, and it is often seen small.
  if (!s.tall) c.scale(1.3, 1.3);
  plate(c, 0, 0, box.w, h, paperColour);
  if (n.head) s.write(c, n.head, 20, 44, 30, { font: s.fonts.code, weight: 700, align: 'left', colour: s.p.red[0], max: box.w - 40, back: paperColour });
  const shown = n.text.slice(0, Math.max(0, Math.floor((t - n.at - 0.2) * 22)));
  if (shown === n.text)
    s.write(c, shown, 20, h - 26, 44, { font: s.fonts.body, weight: 700, align: 'left', colour: s.p.ink, max: box.w - 40, back: paperColour });
  else {
    // While it is typed it already has the size it will have.
    c.font = `700 44px "${s.fonts.body}"`;
    const z = Math.min(1, (box.w - 40) / c.measureText(n.text).width);
    text(c, shown, 20, h - 26, 44 * z, { font: s.fonts.body, weight: 700, align: 'left', colour: s.p.ink });
  }
  c.restore();
};
/** The way the lens comes nearer while a scene lasts. */
const drift = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const hop = (t: number, on = 1) => Math.abs(Math.sin(t * 6)) * 0.07 * on;
/** Tiles that turn until the right letter is there. */
const AZ = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const tile = (c: C, ch: string, x: number, y: number, w: number, h: number, size: number, f: number, colour: string, font: string) => {
  c.fillStyle = '#15222f';
  c.fillRect(x, y, w - 3, h);
  c.save();
  c.translate(x + (w - 3) / 2, y + h / 2);
  c.scale(1, Math.max(0.04, f < 1 ? Math.abs(Math.cos(f * Math.PI)) : 1));
  if (ch.trim()) text(c, ch, 0, size * 0.36, size, { font, weight: 600, colour, max: w - 6 });
  c.restore();
  c.fillStyle = 'rgba(4,8,14,.85)';
  c.fillRect(x, y + h / 2 - 1, w - 3, 2.5);
  c.fillStyle = 'rgba(255,255,255,.05)';
  c.fillRect(x, y, w - 3, h / 2 - 1);
};
const turning = (
  c: C,
  s: string,
  n: number,
  x: number,
  y: number,
  w: number,
  h: number,
  size: number,
  t: number,
  colour: string,
  seed: number,
  font: string,
) => {
  for (let i = 0; i < n; i++) {
    const long = 0.45 + i * 0.03 + ((seed * 7 + i * 13) % 5) * 0.05,
      k = t / long,
      q = t * 13 + seed + i * 3;
    let ch = ' ',
      f = 1;
    if (t > 0) {
      if (k >= 1) ch = s[i] ?? ' ';
      else {
        ch = AZ[Math.floor(q) % AZ.length]!;
        f = q % 1;
      }
    }
    tile(c, ch, x + i * w, y, w, h, size, f, colour, font);
  }
};

const giantPlate: Make<{ thing: GiantName; print?: string; at?: number; note?: { head?: string; text: string; at?: number } }> = async (s, d) => {
  const g = new THREE.Group(),
    b = giant(d.thing, s.t, d.print),
    at = d.at ?? s.say(2),
    until = d.at === undefined ? s.said(2) + 0.3 : at + 3,
    side = s.tall ? 0.6 : 3.4;
  g.add(s.t.land(), b.thing);
  b.thing.position.set(side, s.journey === 'sea' ? (b.from ? 0.12 : -0.25) : 0, -4);
  b.thing.rotation.y = b.yaw ?? 0;
  const me = s.traveller(s.tall ? 1.5 : 1.9);
  me.position.set(side - (s.tall ? 3 : b.wide / 2 + 1.8), 0.1, 2.4);
  g.add(me);
  if (s.journey === 'sea') {
    // It stands on a raft of planks, not on the water.
    for (let i = 0; i < 5; i++) g.add(mesh(box(2, 0.12, 0.36), s.t.wood(), me.position.x, 0.02, 1.7 + i * 0.4));
  }
  if (d.print && !PRINTS.has(d.thing)) {
    // Nothing can be written on this one. Then the words stand on a sign beside it.
    const q = s.t.sign(d.print, undefined, s.p.accent, s.tall ? 3.6 : 5.4);
    q.position.set(s.tall ? side + b.wide * 0.3 + 0.4 : side - b.wide / 2 - 4.4, s.tall ? 2.6 : 3.4, s.tall ? 0.4 : -3);
    g.add(q);
  }
  const folk = [0, 1].map((i) => {
    const q = s.t.person(i);
    q.position.set(side + b.wide * 0.34 + i * 0.9, 0, 0.6 + i * 1.1);
    q.rotation.y = Math.PI * 0.86;
    if (s.journey === 'rail' || s.journey === 'road') g.add(q);
    return q;
  });
  void folk;
  const sky = s.sky(d.sky, 'dusk', { rays: 0.45, many: 11, disc: [s.tall ? 0.53 : 0.64, 0.68, 0], halo: 0 });
  return {
    root: g,
    place: (t) => {
      const q = ease(t, 0, s.len),
        lean = ease(t, at - 0.2, at + 1.4),
        far = Math.max(b.high * 1.22, (b.wide * 1.25) / (s.tall ? 0.8 : 1.3)) + 5;
      b.play?.(t, at, until);
      me.position.y = 0.1 + hop(t, 1 - ease(t, 0.6, 1.4));
      return {
        cam: {
          eye: drift([s.tall ? -2.4 : -1, b.from ?? 1.5, far * 0.94], [s.tall ? -0.7 : 0.4, (b.from ?? 1.5) + 0.6, far * 0.86], q),
          look: [
            mix(side - 0.5, side - 0.1, q) - (s.tall ? 0 : 3.1),
            (b.from ? b.high * 0.22 : mix(b.high * 0.44, b.high * 0.47, lean)) - (d.name ? 0.7 : 0),
            b.from ? -1.5 : -4,
          ],
          fov: 46,
        },
        sun: [-0.7, 0.5, 0.55],
        haze: sky.inks[2],
        reach: [26, 120],
        sky: { ...sky, turn: t * 0.004 },
      };
    },
    over: (c, t) => {
      if (d.note)
        note(s, c, t, { ...d.note, at: d.note.at ?? s.say(1) + 0.9 }, s.tall ? { x: 58, y: 60, w: Math.min(430, s.W - 120) } : { x: 80, y: 90, w: 560 });
    },
  };
};

const board: Make<{ heading: string; rows: { name: string; line?: string; at?: number }[]; date?: string }> = async (s, d) => {
  const g = new THREE.Group(),
    rows = d.rows,
    wide = s.tall ? 7.4 : 11.6,
    high = s.tall ? 9.1 : 6.9,
    w = s.tall ? 1000 : 1560,
    h = (w * high) / wide,
    top = s.tall ? 176 : 150,
    each = (h - top - 24) / rows.length,
    long = Math.max(...rows.map((r) => r.name.length), 8),
    under = Math.max(...rows.map((r) => r.line?.length ?? 0), 1),
    when = (i: number) =>
      rows[i]!.at ?? (s.lines > rows.length ? s.say(i + 2) : mix(s.say(1), Math.max(s.say(1), s.len - 2.2), rows.length > 1 ? i / (rows.length - 1) : 0)) - 0.1,
    face = drawn<[number]>(
      w,
      h,
      (c, _w, _h, t = 0) => {
        c.fillStyle = '#0a141f';
        c.fillRect(0, 0, w, h);
        text(c, d.heading, 40, s.tall ? 104 : 92, s.tall ? 68 : 62, {
          font: s.fonts.head,
          weight: 700,
          align: 'left',
          colour: s.p.gold,
          gap: 3,
          max: d.date ? w * 0.56 : w - 80,
        });
        if (d.date) turning(c, d.date.toUpperCase(), d.date.length, w - 40 - d.date.length * 34, 50, 34, 58, 40, t - 0.3, '#f4ead2', 3, s.fonts.body);
        c.fillStyle = s.p.gold;
        c.fillRect(40, top - 40, w - 80, 5);
        rows.forEach((r, i) => {
          const y = top + i * each,
            q = t - when(i),
            two = r.line ? 0.56 : 0.8,
            a = Math.min(each * two - 12, 104),
            b = Math.min(each * 0.34, 74);
          turning(c, r.name.toUpperCase(), long, 40, y, Math.min(66, (w - 80) / long), a, a * 0.76, q, '#fbf3df', i * 3, s.fonts.body);
          if (r.line)
            turning(c, r.line.toUpperCase(), under, 40, y + a + 10, Math.min(52, (w - 80) / under), b, b * 0.74, q - 0.3, '#b9cdd0', i * 5 + 1, s.fonts.body);
        });
      },
      1.5,
    ),
    b = card(wide, high, face, { even: 1, cut: 0 }),
    mid = 1.65 + high / 2;
  face.redo(0);
  b.position.set(0, mid, 0.02);
  g.add(s.t.tower(), b, mesh(box(wide + 0.6, high + 0.6, 0.6), s.t.iron(), 0, mid, -0.35));
  for (let i = 0; i < 3; i++)
    g.add(mesh(box(wide + 1.1 + i * 0.5, 0.16, 0.9 + i * 0.1), s.t.brass({ span: [0.3, 0.95] }), 0, mid + high / 2 + 0.44 + i * 0.22, -0.3));
  for (const x of [-1, 1]) g.add(mesh(tube(0.16, 0.16, mid + 0.4, 24), s.t.iron(), x * (wide / 2 + 0.5), (mid + 0.4) / 2, -0.2));
  g.add(mesh(new THREE.PlaneGeometry(80, 40), ink(s.p.ground, { span: [0.6, 1.05] }), 0, 0, 0, -Math.PI / 2));
  const folk = [-2.3, -1.3, 1.9, 2.8].map((x, i) => {
      const q = s.t.person(i, { high: 1.7 + (i % 2) * 0.1 });
      q.position.set(x * (s.tall ? 0.8 : 1.35), 0, 4.8 + (i % 3) * 0.35);
      g.add(q);
      return q;
    }),
    me = s.traveller(1.5);
  me.position.set(0.1, 0, 5.4);
  g.add(me);
  const shine = glow(s.p.gold, 12, 0.24);
  shine.position.set(0, mid, 0.8);
  g.add(shine);
  return {
    root: g,
    place: (t) => {
      face.redo(t);
      folk.forEach((q, i) => {
        q.rotation.y = Math.PI + Math.sin(t * 0.5 + i * 2) * 0.12;
      });
      const q = ease(t, 0, s.len),
        far = s.tall ? 15.4 : 13;
      return {
        cam: { eye: drift([-1.5, 2.3, far + 2.4], [0.4, 3.3, far], q), look: [0, mix(mid - 0.9, mid - 0.5 - (d.name ? 0.7 : 0), q), 0], fov: 42 },
        sun: [-0.5, 0.75, 0.55],
        sky: s.sky(d.sky, 'night', { rays: 0.22, disc: [0.5, 0.62, 0], many: 14, ink: s.p.iron[2] }),
      };
    },
  };
};

const gate: Make<{ sign?: string; at?: number; opens_at?: number }> = async (s, d) => {
  const g = group(
      s.t.land({ along: true }),
      s.t.way([
        [0, 30],
        [0, -190],
      ]),
    ),
    b = s.t.barrier(),
    m = s.t.signal(),
    down = (d.at ?? s.say(2)) + 0.25,
    me = s.traveller(s.tall ? 1.45 : 1.75);
  b.position.set(-4.1, 0, -9);
  m.position.set(3.3, 0, -11);
  const hut = group(
    mesh(box(2.6, 2.7, 2.6), s.t.iron(), 0, 1.35, 0),
    mesh(box(3.3, 0.24, 3.3), s.t.red(), 0, 2.85, 0),
    mesh(box(0.9, 0.9, 0.1), flat('#ffdf9a'), 0.3, 1.6, 1.32),
  );
  hut.position.set(-6.2, 0, -10.6);
  const warm = glow('#ffdf9a', 4, 0.6);
  warm.position.set(-5.9, 1.6, -9);
  g.add(b, m, hut, warm, me);
  if (d.sign) {
    const q = s.t.sign(d.sign, undefined, s.p.accent, 4.4);
    q.position.set(0, 4.6, -10);
    g.add(q);
  }
  const walkers = [
    [-1.55, -2.6],
    [1.35, -4.2],
    [-0.6, -6],
  ].map(([x, z], i) => {
    const q = s.t.person(i);
    q.position.set(x!, 0.05, z!);
    q.userData.z = z;
    g.add(q);
    return q;
  });
  return {
    root: g,
    place: (t) => {
      const up = d.opens_at === undefined ? 0 : ease(t, d.opens_at, d.opens_at + 0.9),
        k = fall(t, down, 0.42) * (1 - up),
        go = Math.min(t, down + 0.1) + Math.max(0, up ? (t - d.opens_at!) * 1.2 : 0);
      b.arm.rotation.z = (1 - k) * 1.25;
      b.lamp.k.value = 0.3 + 0.7 * k;
      m.arm.rotation.z = (1 - fall(t, down - 0.25, 0.4) * (1 - up)) * 0.75;
      m.lamp.k.value = ease(t, down - 0.1, down + 0.2) * (1 - up);
      const steps = t < down || up > 0;
      me.position.set(
        0.25,
        0.1 + (steps ? hop(t) : Math.max(0, 0.4 * Math.sin((t - down) * 14) * Math.exp(-(t - down) * 6))),
        mix(1.5, -6.6, ramp(go, 0, down + 0.1)) - Math.max(0, go - down - 0.1) * 1.75,
      );
      me.rotation.set(steps ? 0.04 : -0.12 * Math.exp(-(t - down) * 3), 0, steps ? Math.sin(t * 6) * 0.035 : 0);
      walkers.forEach((q, i) => {
        q.position.z = (q.userData.z as number) - t * 1.75;
        q.position.y = 0.05 + Math.abs(Math.sin(t * 5.2 + i)) * 0.04;
        q.rotation.set(0, Math.PI, Math.sin(t * 5.2 + i) * 0.03);
      });
      const q = ease(t, 0, s.len),
        sky = s.sky(d.sky, 'dawn', { disc: [0.5, 0.47, 0.115], halo: 0.7 });
      return {
        cam: { eye: drift([0.9, 1.5, 6.4], [0.1, 1.15, 2.2], q), look: [mix(-0.4, 0, q), mix(2.4, 2.7, q) - (d.name ? 0.9 : 0), -14], fov: 50 },
        sun: [0.1, 0.75, -0.4],
        haze: sky.inks[2],
        reach: [25, 190],
        sky,
      };
    },
  };
};

const LOADS = ['case', 'sack', 'books', 'crate', 'barrel', 'box'] as const;
const loadThing = (s: Setting, kind: (typeof LOADS)[number], tag: string, value?: string) => {
  const { t, p } = s,
    red = () => t.red({ span: [0.3, 0.9] }),
    g = new THREE.Group();
  let high = 1.35,
    face = 0.33,
    y = 0;
  if (kind === 'case')
    g.add(
      mesh(box(1.9, 1.35, 0.62), red(), 0, 0.675, 0),
      ...[-0.6, 0.6].map((x) => mesh(box(0.1, 1.37, 0.64), t.brass(), x, 0.675, 0)),
      mesh(new THREE.TorusGeometry(0.2, 0.045, 12, 32, Math.PI), t.brass(), 0, 1.35, 0),
    );
  else if (kind === 'sack') {
    g.add(
      mesh(
        lathe([
          [0, 0],
          [0.55, 0],
          [0.68, 0.25],
          [0.66, 0.75],
          [0.5, 1.12],
          [0.26, 1.25],
          [0.2, 1.34],
          [0.36, 1.56],
          [0.3, 1.58],
          [0, 1.4],
        ]),
        ink([p.wood[0], '#c79f62', '#f7e2ac'], { span: [0.25, 0.9] }),
      ),
      mesh(new THREE.TorusGeometry(0.23, 0.05, 12, 40), red(), 0, 1.31, 0, Math.PI / 2),
    );
    face = 0.72;
    y = -0.05;
    high = 1.55;
  } else if (kind === 'books') {
    [p.body, p.red, p.brass].forEach((k, i) => {
      const b = group(mesh(box(1.4, 0.3, 0.9), ink(k)), mesh(box(1.36, 0.22, 0.86), flat('#f4e8cf'), 0.04, 0, 0.03));
      b.position.set((i - 1) * 0.06, 0.15 + i * 0.305, 0);
      b.rotation.y = [0.06, -0.09, 0.05][i]!;
      g.add(b);
    });
    high = 0.92;
    face = 0.56;
    y = 0.12;
  } else if (kind === 'barrel') {
    g.add(
      mesh(
        lathe([
          [0, 0],
          [0.55, 0],
          [0.72, 0.5],
          [0.74, 0.8],
          [0.72, 1.1],
          [0.55, 1.6],
          [0, 1.6],
        ]),
        t.wood(),
      ),
      ...[0.25, 0.55, 1.05, 1.35].map((q) =>
        mesh(new THREE.TorusGeometry(0.66 + (q > 0.4 && q < 1.2 ? 0.07 : 0), 0.035, 10, 48), t.iron(), 0, q, 0, Math.PI / 2),
      ),
    );
    high = 1.6;
    face = 0.78;
  } else {
    const m = kind === 'crate' ? t.wood() : t.brass({ span: [0.2, 1] });
    g.add(mesh(box(1.7, 1.2, 1), m, 0, 0.6, 0));
    if (kind === 'crate') for (const q of [0.2, 0.6, 1]) g.add(mesh(box(1.76, 0.06, 1.06), ink([p.wood[0], p.wood[0], p.wood[1]]), 0, q, 0));
    high = 1.2;
    face = 0.55;
  }
  const l = t.label(tag, value, 1.32, 0.72);
  l.position.set(0, high * 0.5 + y, face);
  g.add(l);
  g.userData.high = high;
  return g;
};
const load: Make<{ things: { thing?: (typeof LOADS)[number]; name: string; value?: string; at?: number }[] }> = async (s, d) => {
  const g = new THREE.Group(),
    n = d.things.length;
  g.add(
    mesh(new THREE.PlaneGeometry(60, 60), ink(s.p.ground, { span: [0.55, 1.05] }), 0, 0, 0, -Math.PI / 2),
    mesh(box(60, 14, 0.4), ink([s.p.iron[0], s.p.iron[1], s.p.iron[1]], { ramp: [0, -0.05, 0, 0.1] }), 0, 7, -7),
  );
  const lamp = s.t.lamp(5.4);
  lamp.position.set(-0.1, 0, -1.9);
  const cart = group(
    mesh(box(Math.max(4.3, n > 3 ? 4.6 : 0), 0.16, 1.7), s.t.wood(), 0, 0.62, 0),
    mesh(tube(0.05, 0.05, 1.8), s.t.brass(), -2.35, 1.4, 0, 0, 0, 0.12),
  );
  for (const x of [-1.6, 1.6])
    cart.add(
      mesh(new THREE.TorusGeometry(0.33, 0.06, 14, 48), s.t.iron(), x, 0.36, 0.95),
      mesh(tube(0.09, 0.09, 0.16, 20), s.t.brass(), x, 0.36, 0.95, Math.PI / 2),
      ...[0, 1, 2].map((i) => mesh(box(0.6, 0.04, 0.05), s.t.red(), x, 0.36, 0.95, 0, 0, (i * Math.PI) / 3)),
    );
  // Two stand side by side on the cart, what follows comes on top of them.
  const tops = [0.7, 0.7],
    items = d.things.map((q, i) => {
      const o = loadThing(s, q.thing ?? LOADS[i % LOADS.length]!, q.name, q.value),
        col = n === 1 ? 0 : i % 2,
        x = n === 1 ? 0 : col ? 1.02 : -1.02,
        y = tops[col]!;
      tops[col] = y + (o.userData.high as number) + 0.02;
      o.position.set(x + (i > 1 ? (i % 2 ? -0.08 : 0.08) : 0), y, 0.05);
      cart.add(o);
      return { o, y, at: q.at ?? (s.lines > n ? s.say(i + 2) : mix(s.say(Math.min(2, s.lines)), s.len - 1.6, n > 1 ? i / n : 0)) + 0.1 };
    }),
    // On a tall sheet there is no room beside the cart, so it stands small in front of it.
    me = s.traveller(s.tall ? 0.92 : 2.1);
  cart.position.set(-0.1, 0, -0.6);
  g.add(lamp, cart, me);
  const first = items[0]!.at;
  return {
    root: g,
    place: (t) => {
      const q = ease(t, first - 0.9, first + 0.6),
        z = ease(t, 0, s.len);
      me.position.set(mix(0.2, s.tall ? 0.75 : 3.7, q), 0.02, mix(1.35, s.tall ? 2.3 : 1.3, q));
      me.rotation.set(0, mix(0.03, -0.32, q), 0);
      for (const i of items) {
        i.o.position.y = i.y + (1 - fall(t, i.at, 0.4)) * 5;
        i.o.visible = t > i.at;
      }
      return {
        cam: {
          eye: drift([0.15, 1.6, s.tall ? 5.3 : 5], [s.tall ? 0.75 : 0.5, 1.7, s.tall ? 12 : 9.2], q).map((v, i) => (i === 2 ? v - z * 0.35 : v)) as V3,
          look: [mix(0.2, 0.75, q), mix(1.15, 2.05, q) - (d.name ? 0.35 : 0), 0],
          fov: 38,
        },
        sun: [-0.35, 0.75, 0.6],
        sky: s.sky(d.sky, 'night'),
      };
    },
  };
};

const under: Make<{ above?: string; below: string; from?: string; at?: number }> = async (s, d) => {
  const g = new THREE.Group(),
    w = s.tall ? 6.2 : 7.4,
    p = new THREE.Group();
  g.add(p);
  let page: THREE.Object3D,
    h = w * (s.tall ? 1.3 : 0.78);
  if (d.above) {
    const tex = await s.asset(d.above),
      i = tex.image as HTMLImageElement;
    h = Math.min(w * (s.tall ? 1.42 : 0.78), (w * i.height) / i.width);
    // A picture that is higher than the place for it shows its upper part.
    tex.repeat.set(1, Math.min(1, h / ((w * i.height) / i.width)));
    tex.offset.set(0, 1 - tex.repeat.y);
    const m = printed(1200, Math.round((1200 * h) / w), (c, W, H) => c.drawImage(i, 0, 0, i.width, i.height * tex.repeat.y, 0, 0, W, H));
    page = card(w, h, m, PAPER);
  } else {
    page = s.traveller(h * 0.98);
    page.position.y = -h / 2;
    page = group(page);
  }
  const code = (d.from ? await s.text(d.from) : d.below).replace(/\t/g, '  ').split('\n'),
    skip = d.from ? Math.max(0, code.findIndex((l) => l.includes(d.below)) - 1) : 0,
    cut = code.slice(skip, skip + (s.tall ? 17 : 13)),
    indent = Math.min(...cut.filter((l) => l.trim()).map((l) => l.search(/\S/))),
    // A line that is too long goes on in the next one, at a space, a little further in.
    lines = cut.flatMap((l) => {
      const out: string[] = [];
      let q = l.slice(indent);
      while (q.length > 46) {
        const k = q.lastIndexOf(' ', 46),
          m = k > 24 ? k : 46;
        out.push(q.slice(0, m));
        q = `  ${q.slice(m).trimStart()}`;
      }
      return [...out, q];
    }),
    colour = ['#cfe6e6', s.p.gold] as const,
    size = Math.min(56, 1130 / (Math.max(20, ...lines.map((l) => Math.min(46, l.length))) * 0.6)),
    deep = Math.max(h, 5),
    back = printed(
      1240,
      Math.round((1240 * deep) / w),
      (c, W, H) => {
        const k = c.createLinearGradient(0, 0, 0, H);
        k.addColorStop(0, s.p.body[1]);
        k.addColorStop(1, s.p.ink);
        c.fillStyle = k;
        c.fillRect(0, 0, W, H);
        lines.forEach((l, i) => {
          const y = 90 + size + i * size * 1.5;
          if (y > H - 20) return;
          c.font = `700 ${size}px "${s.fonts.code}"`;
          let x = 52;
          // What stands between marks is the value; it gets the bright ink.
          for (const q of l.split(/("(?:[^"\\]|\\.)*"|(?<=>)[^<>]+(?=<)|\b\d[\d.,]*\b)/)) {
            if (!q) continue;
            c.fillStyle = /^("|\d|[^<>{}[\]]+$)/.test(q) && l.trim() !== q.trim() ? colour[1] : colour[0];
            c.fillText(q, x, y);
            x += c.measureText(q).width;
          }
        });
      },
      1.2,
    ),
    below = card(w, deep, back, { cut: 0, even: 1 }),
    bed = printed(64, 512, (c, W, H) => {
      const k = c.createLinearGradient(0, 0, 0, H);
      k.addColorStop(0, s.p.iron[1]);
      k.addColorStop(1, s.p.ink);
      c.fillStyle = k;
      c.fillRect(0, 0, W, H);
    });
  page.position.y += h / 2 - 0.5;
  below.position.set(0, -deep / 2 - 0.5, 0.02);
  p.add(page, below, mesh(box(w + 0.02, deep, 0.5), s.t.body(), 0, -deep / 2 - 0.5, -0.27));
  if (d.above) p.add(mesh(box(w + 0.02, h, 0.5), ink(['#8a6a3c', '#d6bb84', '#f7e6c0']), 0, h / 2 - 0.5, -0.27));
  const wall = card(90, 30, bed, { cut: 0, even: 1 });
  wall.position.set(0, -15.5, -0.6);
  g.add(
    wall,
    mesh(
      new THREE.PlaneGeometry(400, 160),
      ink(s.journey === 'sea' ? s.p.ground : [s.p.body[0], s.p.body[1], s.p.body[2]], { span: [0.5, 1.1] }),
      0,
      -0.5,
      -80.3,
      -Math.PI / 2,
    ),
    mesh(box(90, 0.07, 0.1), flat('#eaf6ea'), 0, -0.5, 0.05),
  );
  const foam = [-1, 1].flatMap((q) =>
      [0, 1, 2].map((i) => {
        const m = glow('#f3fbf0', [2.2 - i * 0.5, 0.5], 0.9);
        m.position.set(q * (w / 2 + 0.3 + i * 0.9), -0.42, 0.15);
        g.add(m);
        return m;
      }),
    ),
    boat = s.t.vehicleOf(s.journey === 'sea' ? 3 : 2.4);
  boat.rotation.y = Math.PI / 2;
  const birds = Array.from({ length: 6 }, () => {
    const q = new THREE.Shape();
    q.moveTo(-0.5, 0.16);
    q.quadraticCurveTo(-0.2, 0.22, 0, 0);
    q.quadraticCurveTo(0.2, 0.22, 0.5, 0.16);
    q.quadraticCurveTo(0.2, 0.12, 0, -0.08);
    q.quadraticCurveTo(-0.2, 0.12, -0.5, 0.16);
    const m = mesh(new THREE.ShapeGeometry(q), flat('#fdf6e2'));
    g.add(m);
    return m;
  });
  if (s.journey === 'sea') g.add(boat);
  const at = d.at ?? s.say(2),
    sky = s.sky(d.sky, 'noon', { disc: [0.8, 0.66, 0.07], halo: 0.8 });
  return {
    root: g,
    place: (t) => {
      const k = ease(t, at - 0.35, at + 1.5),
        q = ease(t, 0, at);
      p.position.y = Math.sin(t * 0.9) * 0.05;
      boat.position.set(-w / 2 - (s.tall ? 3.4 : 5.4) + t * (s.tall ? 0.16 : 0.2), -0.55 + Math.sin(t * 2) * 0.03, 1.6);
      foam.forEach((m, i) => {
        m.k.value = 0.6 + 0.3 * Math.sin(t * 2 + i);
        m.position.y = -0.4 + Math.sin(t * 1.6 + i) * 0.04;
      });
      birds.forEach((m, i) => {
        m.position.set(-4.4 + i * 1.5 + t * 0.25, h + Math.sin(i * 2.4 + t) * 0.35 - (i % 3) * 0.5, 1.5 + (i % 2));
        m.scale.set(1, 0.6 + 0.5 * Math.sin(t * 5 + i), 1);
      });
      const far = s.tall ? 17 : Math.max(13.5, h * 1.7);
      return {
        cam: {
          eye: [
            mix(-2.2, 0, k) + mix(0, 0.5, q),
            mix(mix(1.2, h * 0.3, q), -deep * 0.42, k),
            mix(mix(far + 1.6, far, q), s.tall ? 12.8 : 9.6, k) - ease(t, at + 1.5, s.len) * 0.6,
          ],
          look: [mix(0, 0.1, k), mix(h * 0.3, -deep * 0.46, k), 0],
          fov: 44,
        },
        sun: [-0.7, 0.5, 0.55],
        haze: sky.inks[2],
        reach: [40, 150],
        sky,
      };
    },
  };
};

const city: Make<{ link?: string; bars?: { name: string; value: number; show?: string }[]; lit?: string; at?: number }> = async (s, d) => {
  const g = new THREE.Group(),
    at = d.at ?? s.say(2);
  if (d.link) {
    // A town that is a code: seen from above it can be read by a telephone.
    const m = qr(d.link),
      n = m.length,
      u = 13.86 / n,
      cells = m.flatMap((r, y) => r.flatMap((on, x) => (on ? [[x, y] as const] : []))),
      T = new THREE.InstancedMesh(
        box(u * 1.002, 1, u * 1.002).translate(0, 0.5, 0),
        ink(
          [s.p.red[0], s.p.red[1], s.p.red[2]].map((c, i) => (i === 0 ? c : c)),
          { span: [0.15, 1.02] },
        ),
        cells.length,
      ),
      o = new THREE.Object3D(),
      pale = '#fbf3e2';
    T.frustumCulled = false;
    const spots = cells.map(([x, y]) => {
      const f = lot(x + 1, y),
        eye = (x < 7 && y < 7) || (n - 1 - x < 7 && y < 7) || (x < 7 && n - 1 - y < 7);
      return { x: (x - (n - 1) / 2) * u, z: (y - (n - 1) / 2) * u, h: eye ? 2.6 : 0.7 + f * f * 3.4 };
    });
    g.add(
      T,
      mesh(new THREE.PlaneGeometry(n * u + u * 8, n * u + u * 8), flat(pale), 0, 0, 0, -Math.PI / 2),
      mesh(new THREE.PlaneGeometry(400, 400), ink(['#c9b9a0', '#e9dcc4', pale], { span: [0.6, 1.05] }), 0, -0.05, 0, -Math.PI / 2),
    );
    const sky = s.sky(d.sky, 'dusk', { disc: [0.68, 0.62, 0.11], halo: 0.5 }),
      m0 = T.material as THREE.ShaderMaterial;
    return {
      root: g,
      place: (t) => {
        const q = ease(t, at - 1.4, at + 1.5),
          k = ease(t, at + 0.4, at + 2),
          w = mix(0.62, 0, q),
          r = mix(16.5, 0.01, q);
        spots.forEach((b, i) => {
          const far = Math.hypot(b.x, b.z - 6),
            up = arrive(t, 0.02 + far * 0.05, 0.75 + far * 0.06);
          o.position.set(b.x, 0, b.z);
          o.scale.set(1, Math.max(0.02, b.h * up * mix(1, 0.05, k)), 1);
          o.updateMatrix();
          T.setMatrixAt(i, o.matrix);
        });
        T.instanceMatrix.needsUpdate = true;
        m0.uniforms.even!.value = k;
        // Flat and dark: a code needs contrast, not shade.
        (m0.uniforms.ramp!.value as THREE.Vector4).w = -0.42 * k;
        const high = s.tall ? 33 : 27,
          down = d.name ? 2.4 : 0;
        return {
          cam: {
            eye: [Math.sin(w) * r * mix(1, 0, q), mix(4.4 + t * 0.4, high, q), Math.cos(w) * r + 0.02 * q + down * q],
            look: [0, mix(1.9, 0, q), down * q],
            fov: 40,
          },
          sun: [-0.6, 0.62, 0.45],
          haze: sky.inks[2],
          reach: [26, 110],
          sky,
        };
      },
    };
  }
  // Real numbers as a skyline: every tower is as high as its number.
  const bars = d.bars ?? [],
    most = Math.max(...bars.map((b) => b.value), 1e-9),
    gap = Math.min(3.2, (s.tall ? 9 : 19) / bars.length),
    wide = gap * 0.62,
    tallest = s.tall ? 7.2 : 5.5,
    row = bars.map((b, i) => {
      const h = Math.max(0.12, (b.value / most) * tallest),
        best = d.lit ? b.name === d.lit : b.value === most,
        body = best ? s.t.brass({ span: [0.2, 0.95] }) : ink([s.p.body[0], s.p.body[1], s.p.body[2]], { span: [0.2, 1] }),
        tower = new THREE.Group(),
        x = (i - (bars.length - 1) / 2) * gap;
      tower.add(mesh(box(wide, h, wide).translate(0, h / 2, 0), body), mesh(box(wide * 1.08, 0.12, wide * 1.08), s.t.iron(), 0, h, 0));
      // Lit windows, as many as there is room for.
      const nx = 4,
        ny = Math.floor(h / 0.42);
      if (ny) {
        const win = new THREE.InstancedMesh(box(wide * 0.1, 0.2, 0.03), flat('#ffe7ae'), nx * ny),
          o = new THREE.Object3D();
        for (let j = 0; j < nx * ny; j++) {
          o.position.set(((j % nx) - (nx - 1) / 2) * wide * 0.22, 0.34 + Math.floor(j / nx) * 0.42, wide / 2 + 0.01);
          o.scale.setScalar(lot(j, i) > 0.35 ? 1 : 0.001);
          o.updateMatrix();
          win.setMatrixAt(j, o.matrix);
        }
        win.frustumCulled = false;
        tower.add(win);
      }
      tower.position.set(x, 0, 0);
      g.add(tower);
      return { ...b, tower, h, x, best, at: s.lines > bars.length ? s.say(i + 2) : 0.3 + (i * Math.max(1, s.len * 0.45)) / bars.length };
    });
  g.add(s.t.land());
  // Behind them the town goes on, low and far.
  for (let i = 0; i < 60; i++) {
    const h = 0.8 + lot(i) * 2.6;
    g.add(mesh(box(1.1 + lot(i, 1), h, 1), ink([s.p.iron[0], s.p.iron[1], s.p.iron[1]]), (i - 30) * 1.5, h / 2, -9 - lot(i, 2) * 8));
  }
  const me = s.traveller(s.tall ? 1.3 : 1.6);
  me.position.set(-(s.tall ? 3 : 6), 0.05, 3.2);
  // At sea it needs something to stand on.
  if (s.journey === 'sea') me.add(mesh(box(2.4, 0.16, 1.3), s.t.wood(), 0, -0.02, 0));
  g.add(me);
  const sky = s.sky(d.sky, 'dusk', { disc: [0.62, 0.55, 0.12], halo: 0.5 });
  return {
    root: g,
    place: (t) => {
      for (const b of row) b.tower.scale.y = Math.max(0.01, arrive(t, b.at, b.at + 1.1));
      const q = ease(t, 0, s.len);
      me.position.x = mix(-(s.tall ? 3 : 6), s.tall ? 2.4 : 5, q);
      me.position.y = 0.05 + hop(t);
      return {
        cam: { eye: drift([-3, 2, s.tall ? 20 : 17], [0.6, 3.2, s.tall ? 18 : 15], q), look: [0, tallest * 0.52 - (d.name ? 1 : 0), 0], fov: 42 },
        sun: [-0.6, 0.5, 0.6],
        haze: sky.inks[2],
        reach: [22, 90],
        sky,
      };
    },
    over: (c, t, to) => {
      for (const b of row) {
        const k = ease(t, b.at + 0.7, b.at + 1.1);
        if (!k) continue;
        const [x, y] = to(b.x, b.h, wide / 2),
          [x2] = to(b.x + gap * 0.92, b.h, wide / 2),
          room = Math.max(60, Math.abs(x2 - x));
        c.save();
        c.globalAlpha = k;
        const show = b.show ?? b.value.toLocaleString('en');
        c.font = `700 30px "${s.fonts.body}"`;
        plate(c, x - room / 2, y - 98, room, 84, s.p.ink, b.best ? s.p.gold : undefined, 10);
        s.write(c, show, x, y - 60, 36, { font: s.fonts.body, weight: 700, colour: b.best ? s.p.gold : '#fff6dc', max: room - 14, back: s.p.ink });
        s.write(c, b.name, x, y - 28, 24, { font: s.fonts.body, weight: 600, colour: '#fff6dc', max: room - 12, back: s.p.ink });
        c.restore();
      }
    },
  };
};

const sectors: Make<{ names: string[]; lit: number; at?: number; note?: { head?: string; text: string; at?: number } }> = async (s, d) => {
  // A place from above, cut into its parts; one of them is the one that counts.
  const N = 700,
    n = d.names.length,
    g = new THREE.Group(),
    root = group(g),
    part = TAU / n,
    lit = d.lit - 1,
    blocks = new THREE.InstancedMesh(box(1, 1, 1).translate(0, 0.5, 0), ink([s.p.body[0], s.p.red[1], s.p.gold], { span: [0.2, 0.98] }), N),
    o = new THREE.Object3D(),
    spots: { x: number; z: number; a: number; r: number; sec: number; s: number; h: number }[] = [];
  for (let i = 1; spots.length < N && i < 40000; i++) {
    const r = 0.9 + Math.sqrt(lot(i, 1)) * 8.4,
      a = lot(i, 2) * TAU,
      sec = Math.floor(((a + part / 2) % TAU) / part),
      edge = Math.abs((((a + part / 2) / part) % 1) - 0.5) * 2;
    if ((1 - edge) * r * (part / 2) < 0.42 || Math.abs(r - 3.4) < 0.24 || Math.abs(r - 6.3) < 0.24) continue;
    const w = 0.26 + lot(i, 3) * 0.3,
      x = r * Math.sin(a),
      z = -r * Math.cos(a);
    if (spots.some((b) => Math.hypot(b.x - x, b.z - z) < (b.s + w) * 0.62)) continue;
    spots.push({ x, z, a, r, sec, s: w, h: (0.22 + lot(i, 4) ** 2 * 0.95) * (1.5 - r * 0.08) });
  }
  blocks.count = spots.length;
  blocks.frustumCulled = false;
  const tint = new THREE.Color();
  for (let k = 0; k < spots.length; k++) blocks.setColorAt(k, tint.setRGB(1, 1, 1));
  g.add(
    blocks,
    mesh(new THREE.CircleGeometry(10, 128), ink([s.p.ink, s.p.body[1], s.p.red[1]], { span: [0.6, 1.05] }), 0, -0.02, 0, -Math.PI / 2),
    mesh(tube(10, 10.4, 1.2, 128), ink([s.p.ink, s.p.body[1], s.p.body[2]]), 0, -0.63, 0),
    mesh(new THREE.PlaneGeometry(300, 300), ink([s.p.ink, s.p.body[0], s.p.body[1]], { span: [0.6, 1.1] }), 0, -1.3, 0, -Math.PI / 2),
  );
  for (let k = 0; k < n; k++) {
    const a = (k + 0.5) * part;
    g.add(mesh(box(0.26, 0.03, 9.2), flat(s.p.gold), Math.sin(a) * 5.2, 0.02, -Math.cos(a) * 5.2, 0, -a, 0));
  }
  const wedge = new THREE.Shape();
  wedge.moveTo(0, 0);
  wedge.absarc(0, 0, 9.9, Math.PI / 2 - part / 2 + 0.03 - lit * part, Math.PI / 2 + part / 2 - 0.03 - lit * part, false);
  wedge.closePath();
  const field = mesh(new THREE.ShapeGeometry(wedge, 48), flat(s.p.gold, { clear: true }), 0, 0.015, 0, -Math.PI / 2),
    beam = glow('#ffe3a4', [9.6, 26], 0.5, 'cone');
  beam.position.set(Math.sin(lit * part) * 5.4, 13, -Math.cos(lit * part) * 5.4);
  beam.userData.faces = false;
  g.add(field, beam);
  const at = d.at ?? s.say(2),
    names = d.names.map((q, i) => {
      const short = q.length <= 3,
        m = card(
          short ? 1.5 : 3.6,
          short ? 1.5 : 1.1,
          printed(short ? 256 : 640, short ? 256 : 196, (c, w, h) => {
            plate(c, 8, 8, w - 16, h - 16, s.p.ink, s.p.gold, h / 2 - 8);
            text(c, q, w / 2, h * 0.68, h * (short ? 0.62 : 0.5), { font: s.fonts.head, weight: 700, colour: '#fff0cf', max: w * 0.8 });
          }),
          { cut: 0, clear: true },
        ),
        r = n > 6 ? 7.2 : 6.4;
      m.position.set(Math.sin(i * part) * r, 2.2, -Math.cos(i * part) * r);
      m.userData.faces = true;
      g.add(m);
      return m;
    }),
    sky = s.sky(d.sky, 'dusk');
  // The part that counts lies in front, where the lens is.
  g.rotation.y = lit * part + Math.PI + 0.25;
  return {
    root,
    place: (t) => {
      const q = ease(t, 0, s.len),
        k = ease(t, at, at + 1.1);
      spots.forEach((b, j) => {
        const on = b.sec === lit ? k : 0,
          up = arrive(t, 0.05 + b.r * 0.06, 0.8 + b.r * 0.08),
          m = b.sec === lit ? mix(1, 1.18, k) : mix(1, 0.4, k);
        o.position.set(b.x, 0, b.z);
        o.rotation.y = -b.a;
        o.scale.set(b.s, Math.max(0.01, b.h * up * (1 + on * 1.1)), b.s);
        o.updateMatrix();
        blocks.setMatrixAt(j, o.matrix);
        blocks.setColorAt(j, tint.setRGB(m, m, b.sec === lit ? mix(1, 0.8, k) : m * 1.15));
      });
      blocks.instanceMatrix.needsUpdate = true;
      blocks.instanceColor!.needsUpdate = true;
      (field.material as THREE.ShaderMaterial).uniforms.op!.value = k;
      beam.k.value = 0.62 * k;
      names.forEach((m, i) => {
        const z = ease(t, at - 1.6 + i * 0.07, at - 1.1 + i * 0.07);
        m.scale.setScalar(Math.max(0.001, z * (i === lit ? mix(1, 1.35, k) : mix(1, 0.7, k))));
        m.position.y = i === lit ? mix(2.4, 3.4, k) : 2.2;
      });
      const w = mix(-0.45, 0.05, q),
        r = s.tall ? 17 : 14;
      return {
        cam: { eye: [Math.sin(w) * r, mix(20, 23, q) * (s.tall ? 1 : 0.72), Math.cos(w) * r], look: [0, 0.4, d.name ? 1.6 : 0.4], fov: 46 },
        sun: [-0.72, 0.5, 0.3],
        haze: sky.inks[1],
        reach: [36, 95],
        sky,
      };
    },
    over: (c, t) => {
      if (d.note) note(s, c, t, { ...d.note, at: d.note.at ?? at + 0.6 }, s.tall ? { x: 58, y: 60, w: Math.min(430, s.W - 120) } : { x: 80, y: 90, w: 560 });
    },
  };
};

const wall: Make<{ scenes?: string[] }> = async (s, d) => {
  const before = s.scenes.slice(
      0,
      s.scenes.findIndex((x) => x.id === s.scene),
    ),
    ids = d.scenes ?? before.filter((x) => x.place).map((x) => x.id),
    list = (ids.length >= 3 ? ids : before.map((x) => x.id)).slice(-8),
    n = list.length,
    ar = s.W / 1080,
    g = new THREE.Group(),
    rows = s.tall ? (n <= 2 ? 1 : n <= 6 ? 2 : 3) : n <= 3 ? 1 : 2,
    per = Math.ceil(n / rows),
    h = (s.tall ? 7.6 : 7.4) / rows - 0.35,
    // As large as the wall allows; the first row can hold fewer, and larger ones.
    w = Math.min(h * ar, (s.tall ? 9 : 14.6) / per - 0.4),
    H = w / ar,
    tiles = printed(1024, 1024, (c) => {
      c.fillStyle = '#c9d6c4';
      c.fillRect(0, 0, 1024, 1024);
      for (let y = 0; y < 16; y++)
        for (let x = -1; x < 9; x++) {
          const v = lot(x + 2, y);
          c.fillStyle = `rgb(${226 + v * 14},${232 + v * 10},${214 + v * 14})`;
          c.fillRect(x * 128 + (y % 2) * 64 + 2, y * 64 + 2, 124, 60);
        }
    });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping;
  tiles.repeat.set(7, 4);
  const back = card(36, 20.8, tiles, { inks: [s.p.iron[2], '#d9e0d0', '#fffbea'], cut: 1, even: 0.5, span: [0.1, 0.9], ramp: [0, 0.035, 0, 0.1] });
  back.position.y = 6.4;
  g.add(
    back,
    mesh(box(36, 1.5, 0.3), s.t.body(), 0, 0.75, 0.05),
    mesh(box(36, 0.12, 0.4), s.t.brass(), 0, 1.55, 0.05),
    mesh(new THREE.PlaneGeometry(60, 20), ink(s.p.ground, { span: [0.6, 1.05] }), 0, 0, 10, -Math.PI / 2),
  );
  const mid = 1.9 + (rows * (H + 0.5)) / 2;
  list.forEach((id, i) => {
    const r = Math.floor(i / per),
      inRow = Math.min(per, n - r * per),
      x = ((i % per) - (inRow - 1) / 2) * (w + 0.45),
      y = 1.9 + (rows - 1 - r) * (H + 0.5) + H / 2 + 0.2,
      f = group(mesh(box(w + 0.2, H + 0.2, 0.12), s.t.wood(), 0, 0, 0.06));
    f.position.set(x, y, 0.05);
    g.add(f);
    s.later(() => {
      const q = s.scenes.find((v) => v.id === id);
      if (!q) throw new Error(`the wall in "${s.scene}": there is no scene "${id}"`);
      const c = s.shoot(id, Math.min(q.at ?? q.seconds * 0.72, q.seconds - 0.2), 800),
        m = new THREE.CanvasTexture(c);
      m.colorSpace = THREE.NoColorSpace;
      m.anisotropy = 16;
      const e = card(w, H, m, { cut: 0, even: 1 });
      e.position.z = 0.13;
      f.add(e);
    });
  });
  for (const x of [-3.4, 3.4]) {
    const q = glow('#fff0c0', [6, 12], 0.32, 'cone');
    q.position.set(x, 6.5, 1.2);
    g.add(q);
  }
  const me = s.traveller(1.5);
  g.add(me);
  const start = -Math.min(3, (per * w) / 2),
    far = Math.max(s.tall ? 14.6 : 12.4, (per * (w + 0.45) + 0.9) / (2 * Math.tan((41 * Math.PI) / 360) * (s.W / 1080)) + 0.4);
  return {
    root: g,
    place: (t) => {
      const q = ease(t, 0.1, Math.max(2, s.len * 0.6));
      me.position.set(mix(start, 0.2, q), 0.02 + hop(t, 1 - q), 3.2);
      me.rotation.z = Math.sin(t * 5) * 0.04 * (1 - q);
      return {
        cam: {
          eye: drift([start, mid - 1.2, 7.4], [0, mid, far], q).map((v, i) => (i === 2 ? v - t * 0.05 : v)) as V3,
          look: [mix(start - 0.4, 0, q), mix(mid - 1.6, mid - 0.75, q), 0],
          fov: 41,
        },
        sun: [-0.4, 0.75, 0.55],
        sky: s.sky(d.sky, 'night'),
      };
    },
  };
};

const points: Make<{ ways: { name: string; line?: string }[]; code?: string; at?: number; go?: number }> = async (s, d) => {
  const n = d.ways.length,
    g = new THREE.Group(),
    hues = [s.p.accent, s.p.iron[2], s.p.gold, s.p.red[2], s.p.body[2], s.p.brass[1], '#fff0cf', s.p.red[1]],
    reach = s.tall ? (n > 5 ? 14 : 12.4) : 22,
    ends = d.ways.map((q, i) => {
      const x = n > 1 ? mix(-reach, reach, i / (n - 1)) : 0,
        near = n > 3 && i % 2 === 0;
      return { ...pair(q), x: near ? x * 0.86 : x, z: near ? -26 : -43, colour: hues[i % hues.length]! };
    }),
    route = (x: number, z: number): [number, number][] => [
      [0, 34],
      [0, 12],
      [0, 6],
      [x * 0.1, -1],
      [x * 0.52, -11],
      [x * 0.93, z + 6],
      [x, z],
    ],
    lines = ends.map((e) => s.t.way(route(e.x, e.z))),
    bright = ends.map((e, i) => {
      const w = s.t.way(route(e.x, e.z), e.colour);
      w.position.y = 0.02 + i * 0.002;
      return w;
    }),
    signs = ends.map((e) => {
      const q = s.t.sign(e.name, e.line, e.colour, s.tall ? (n > 5 ? 7.6 : 8) : n > 5 ? 10.4 : n > 4 ? 11.8 : 12.5);
      // Where there are many, the near ones hang lower and the far ones higher, so that no line hides behind another.
      const near = e.z > -40;
      q.position.set(e.x * 0.98, (s.tall ? 5.4 : 5.8) + (n > 3 ? (near ? -1.6 : 1.9) : 0), e.z - 2.5);
      return q;
    }),
    small = s.journey === 'sea' ? 0.62 : s.journey === 'air' ? 0.8 : 1,
    one = s.t.vehicleOf(9 * small),
    many = ends.map(() => s.t.vehicleOf((n > 4 ? 4.4 : 5.4) * small)),
    // The outermost first: whoever leaves next already has the way to itself.
    turn = ends.map((_, i) => i).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2) || a - b);
  g.add(s.t.land(), ...lines, ...bright, ...signs, one, ...many);
  const lever = group(mesh(box(1.1, 0.3, 1.4), s.t.iron(), 0, 0.15, 0)),
    arm = group(mesh(tube(0.09, 0.09, 3.2), s.t.brass(), 0, 1.6, 0), mesh(ball(0.3, 24), s.t.red(), 0, 3.2, 0));
  lever.add(arm);
  lever.position.set(4.3, 0, 9);
  if (s.journey === 'rail') g.add(lever);
  const sw = d.at ?? s.say(Math.min(2, s.lines)) + 0.5,
    go = Math.max(d.go ?? (s.lines > 2 ? s.say(3) : sw + 1.6), sw + 1.2),
    split = 0.31,
    sky = s.sky(d.sky, 'dawn', { disc: [0.5, 0.93, 0.05], halo: 0.7 });
  return {
    root: g,
    place: (t) => {
      // The signs stand there from the beginning, and one looks down on the whole fork early. An empty road says nothing.
      const q = ease(t, 0.2, Math.min(3.4, go + 2.2)),
        off = go + 0.9;
      (lines[0] as Way).put(one, mix(s.journey === 'rail' || s.journey === 'road' ? 0.05 : 0.17, split, ramp(t, 0, off)), 0.12);
      one.visible = t < off;
      many.forEach((m, i) => {
        const a = off + turn.indexOf(i) * (n > 4 ? 0.62 : 0.8);
        m.visible = t >= a;
        lines[i]!.put(m, t < a ? 0 : split + 0.62 * Math.sin((ramp(t, a, a + 3.6) * Math.PI) / 2), 0.12);
        for (const l of m.lights) l.k.value = 0.6;
      });
      arm.rotation.z = mix(-0.5, 0.5, fall(t, sw, 0.35));
      bright.forEach((w, i) => {
        const a = sw + 0.15 + i * 0.13;
        w.visible = t > a;
        w.grow(mix(0.26, 1, ease(t, a, a + 1.5)));
      });
      signs.forEach((o, i) => {
        const a = 0.25 + i * 0.14;
        o.visible = t > a;
        o.scale.y = Math.max(0.001, fall(t, a, 0.3));
      });
      return {
        cam: {
          eye: [mix(-2.2, 0, q), mix(5.2, s.tall ? 19.5 : 15.5, q) + ease(t, go + 2, s.len) * 1.6, mix(30, s.tall ? 22.5 : 19, q)],
          look: [0, mix(1.6, 0.6, q), mix(4, -15.5, q) + (d.name ? 3 : 0)],
          fov: (s.tall ? 47 : 40) + (d.name ? 7 * q : 0),
        },
        sun: [-0.2, 0.7, 0.5],
        haze: sky.inks[1],
        reach: [52, 150],
        sky,
      };
    },
    over: (c, t) => {
      if (!d.code) return;
      const k = ease(t, 0.3, 0.8) * (1 - ease(t, go + 0.7, go + 1.2)),
        L = d.code.split('\n').slice(0, 7);
      if (!k) return;
      const w = Math.min(s.W - 110, 940),
        z = Math.min(s.tall ? 26 : 38, (w - 60) / (Math.max(...L.map((l) => l.length)) * 0.6)),
        h = 44 + L.length * z * 1.55,
        x = s.tall ? (s.W - w) / 2 : 80,
        // Above the name of the poster, if it has one.
        y = 1080 - 62 - h - (d.name ? (s.tall ? 178 : 140) : 0);
      let used = 0;
      const shown = Math.floor((t - 0.5) * 95);
      c.save();
      c.globalAlpha = k;
      plate(c, x, y, w, h, paperColour);
      L.forEach((l, i) => {
        const q = l.slice(0, Math.max(0, shown - used));
        if (q.length === l.length)
          s.write(c, q, x + 30, y + 22 + z + i * z * 1.55, z, { font: s.fonts.code, weight: 400, align: 'left', colour: s.p.ink, back: paperColour });
        else text(c, q, x + 30, y + 22 + z + i * z * 1.55, z, { font: s.fonts.code, weight: 400, align: 'left', colour: s.p.ink });
        used += l.length;
      });
      c.restore();
    },
  };
};

/** Real lines as planks: without the indent they share, and not longer than fits. */
export const planksOf = (code: string, most: number) => {
  const l = code
      .replace(/\t/g, '  ')
      .split('\n')
      .map((x) => x.trimEnd())
      .filter((x) => x.trim()),
    dent = Math.min(...l.map((x) => x.length - x.trimStart().length));
  return l.map((x) => x.slice(dent)).map((x) => (x.length > most ? `${x.slice(0, most - 1)}…` : x));
};
const planks: Make<{
  state: 'wrong' | 'found' | 'mended';
  code: string;
  line: number;
  gap?: boolean;
  fix?: string;
  loses?: string;
  note?: { head?: string; text: string; at?: number };
  at?: number;
}> = async (s, d) => {
  // A wall as high as a house, and every plank is a real line. Where one is wrong or missing, what it should hold runs out.
  const most = s.tall ? 38 : 50,
    real = planksOf(d.code, 400).map((x) => (x.length > most ? `${x.slice(0, most - 1)}…` : x)),
    m = clamp(Math.round(d.line) - 1, 0, d.gap ? real.length : real.length - 1),
    lines = d.gap ? [...real.slice(0, m), '', ...real.slice(m)] : real,
    n = lines.length,
    h = Math.min(0.94, 6.9 / n),
    longest = Math.max(12, ...lines.map((x) => x.length), Math.min(most, d.fix?.trim().length ?? 0)),
    // As wide as its longest line, so that there is room beside it.
    W = clamp(longest * 0.6 * h * 0.62 + 1.1, s.tall ? 7.2 : 8.2, s.tall ? 8.8 : 13.6),
    base = 0.55,
    y = (i: number) => base + (n - i - 0.5) * h,
    z0 = -3,
    size = Math.min(h * 0.62, (W - 0.9) / (longest * 0.6)),
    face = (words: string, ground: string, colour: string) => {
      const o = group(
        mesh(box(W, h * 0.93, 0.55), ink([mixed(ground, '#070f1a', 0.5), ground, ground], { span: [0.2, 0.7] })),
        card(
          W,
          h * 0.93,
          printed(2000, Math.round((2000 * h * 0.93) / W), (c, w, H) => {
            c.fillStyle = ground;
            c.fillRect(0, 0, w, H);
            const k = w / W;
            text(c, words, 0.45 * k, H / 2 + size * k * 0.33, size * k, { font: s.fonts.code, weight: 700, align: 'left', colour });
          }),
          { cut: 0, even: 1 },
        ).translateZ(0.281),
      );
      return o;
    },
    plain = lines.map((x, i) => {
      const o = face(x, i % 2 ? '#ecd9b0' : '#f7e8c8', s.p.ink);
      o.position.set(0, y(i), z0);
      o.visible = !(d.gap && i === m);
      return o;
    }),
    bad = d.gap ? undefined : face(lines[m]!, s.p.red[1], '#fff3d6'),
    good = d.fix ? face(d.fix.trim().slice(0, most), s.p.gold, s.p.ink) : undefined,
    g = group(
      s.t.land({ along: true }),
      ...plain,
      ...[-1, 1].map((a) => mesh(box(0.5, n * h + 1, 0.8), s.t.iron(), (a * (W + 0.5)) / 2, (n * h + 1) / 2 + 0.05, z0)),
      mesh(box(W + 1.4, 0.3, 0.95), s.t.brass(), 0, base + n * h + 0.14, z0),
      // What stands behind it is light, and one sees it where a plank is missing.
      mesh(box(W, n * h, 0.05), flat('#ffb648'), 0, base + (n * h) / 2, z0 - 0.35),
      bad,
      good,
    ),
    me = s.traveller(s.tall ? 1.3 : 1.9),
    at = d.at ?? s.say(Math.min(2, Math.max(1, s.lines))),
    beam = glow('#ffd34d', [W * 1.15, h * 2.2], 0.5),
    hot = glow('#ff8a3c', [W * 1.05, h * 5], 0.8),
    COINS = 320,
    coins = new THREE.InstancedMesh(tube(0.2, 0.2, 0.09, 18), s.t.red({ span: [0, 0.7] }), COINS),
    o3 = new THREE.Object3D(),
    room = !s.tall && W < 11,
    // What runs out, or what was found: a sign beside the wall where there is room, at its foot where there is none.
    says = d.state === 'found' && d.note ? ([d.note.text, d.note.head] as const) : d.loses && d.state === 'wrong' ? ([d.loses, undefined] as const) : undefined,
    signWide = room ? 5.4 : s.tall ? 3.6 : 4,
    sign = says ? s.t.sign(says[0], says[1], s.p.red[1], signWide) : undefined;
  coins.frustumCulled = false;
  g.add(me, beam, hot, coins);
  bad?.position.set(0, y(m), z0 + 0.02);
  beam.position.z = z0 + 0.75;
  // The heat comes from behind where a plank is missing, and lies softly on the one that is wrong.
  hot.position.set(0, y(m), d.gap ? z0 - 0.3 : z0 + 0.5);
  if (sign) {
    sign.position.set(room ? W / 2 + 3.5 : W * 0.24, room ? 2.6 : signWide * 0.223 + 0.12, room ? -1.8 : s.tall ? 4 : 1.6);
    g.add(sign);
  }
  const wrong = d.state === 'wrong',
    found = d.state === 'found',
    mended = d.state === 'mended',
    // How far the lens has to stand off, so that the whole wall is in the picture.
    fov = 38,
    slope = 2 * Math.tan((fov * Math.PI) / 360),
    foot = (d.name ? 0.17 : 0.06) + (room ? 0 : s.tall ? 0.15 : 0.1),
    far = Math.max((base + n * h + 1) / (0.93 - foot) / slope, (W + (room ? 4 : s.tall ? 1 : 2)) / (slope * (s.W / 1080))),
    // Something stands to the right of it, so it moves a little to the left.
    off = room && sign ? 1.7 : 0,
    mid = (0.5 - foot) * far * slope - 0.45;
  return {
    root: g,
    place: (t) => {
      const seen = wrong || mended ? 1 : ease(t, at, at + 0.25),
        shut = mended ? fall(t, at + 0.15, 0.7) : 0,
        // It runs from the start where it is wrong, and stops when the plank is in.
        since = wrong ? at : mended ? -6 : Number.POSITIVE_INFINITY,
        until = mended ? at + 0.5 : Number.POSITIVE_INFINITY;
      if (bad) {
        bad.visible = seen > 0 && shut < 1;
        plain[m]!.visible = !bad.visible && shut < 1;
        bad.position.x = wrong && t > at ? 0.05 * Math.sin((t - at) * 30) * Math.exp(-(t - at) * 3) : 0;
        bad.rotation.z = wrong ? -0.018 * fall(t, at, 0.5) : mended ? -0.018 : 0;
      }
      if (good) {
        good.visible = mended && t > at - 0.35;
        good.position.set((1 - shut) * (W + 3), y(m), z0 + 0.06 + (1 - shut) * 0.9);
      }
      const near = clamp((t - 0.4) / Math.max(0.5, at - 0.5));
      beam.position.y = mix(y(0) + h, y(m), smooth(near));
      beam.k.value = found ? 0.75 * ease(t, 0.2, 0.6) : 0;
      hot.k.value = (d.gap ? 1 : 0.35) * (wrong ? (d.gap ? 0.5 : 0) + 0.5 * ease(t, at, at + 0.3) : found ? 0.7 * seen : 0.8 * (1 - shut));
      for (let i = 0; i < COINS; i++) {
        const born = since + i * 0.028 + (mended ? 0 : 0.05),
          a = t - born,
          x = (lot(i) - 0.5) * W * 0.8,
          v = 1.6 + lot(i, 1) * 2.2,
          up = 0.6 + lot(i, 2) * 1.4,
          H = y(m) - 0.1,
          land = (up + Math.sqrt(up * up + 19.6 * H)) / 9.8;
        if (!d.loses || a < 0 || born > until) o3.scale.setScalar(0.0001);
        else {
          const f = Math.min(a, land),
            roll = Math.max(0, Math.min(a - land, 0.8)),
            spin = f * (4 + lot(i, 3) * 7);
          // When it holds again, what ran out is cleared away.
          o3.scale.setScalar(mended ? Math.max(0.0001, 1 - ease(t, at + 1 + lot(i, 6) * 0.6, at + 1.5 + lot(i, 6) * 0.6)) : 1);
          o3.position.set(x + (lot(i, 4) - 0.5) * (f + roll), Math.max(0.1, H + up * f - 4.9 * f * f), z0 + 0.45 + v * f + (roll - (roll * roll) / 1.6) * 1.4);
          o3.rotation.set(a > land ? 0 : spin, lot(i, 5) * 6, a > land ? 0 : spin * 0.6);
        }
        o3.updateMatrix();
        coins.setMatrixAt(i, o3.matrix);
      }
      coins.instanceMatrix.needsUpdate = true;
      if (sign) {
        const k = fall(t, at + (wrong ? 1.1 : 0.45), 0.35);
        sign.visible = k > 0;
        sign.scale.setScalar(Math.max(0.001, k));
      }
      const go = mended ? ease(t, at + 1, s.len - 0.3) : 0,
        side = room ? W / 2 + 1.7 : W / 2 - 0.9;
      me.position.set(mix(room ? -side + 0.2 : -side, side, go), 0.05 + hop(t, go > 0.01 && go < 0.99 ? 1 : 0), room ? -1.2 : s.tall ? 2.4 : 1.2);
      // It begins at the plank it is about, and then the whole wall is seen.
      const q = wrong ? ease(t, 0.2, Math.max(1.6, at + 0.6)) : 1,
        sky = s.sky(d.sky, wrong ? 'dusk' : found ? 'night' : 'dawn', { disc: [0.5, 0.6, 0.08], halo: 0.5 });
      return {
        cam: {
          eye: [mix(-W * 0.12, off, q), mix(y(m), mid + 0.5, q), z0 + mix(far * 0.62, far, q) - ease(t, 0, s.len) * 0.3],
          look: [mix(-W * 0.12, off, q), mix(y(m) - 0.4, mid, q), z0],
          fov,
        },
        sun: [-0.35, 0.6, 0.7],
        haze: sky.inks[1],
        reach: [far + 10, far + 120],
        sky,
      };
    },
  };
};

const KINDS = 4;
/** Is light writing lost on it? */
const bright = (c: string) => {
  const q = new THREE.Color(c).convertLinearToSRGB();
  return 0.3 * q.r + 0.59 * q.g + 0.11 * q.b > 0.6;
};
/** The row of a queue, from the front to the back: every thing as long as its number, and the traveller among them. */
export const rowOf = (values: number[], tall: boolean) => {
  const most = Math.max(...values, 1e-9),
    longest = tall ? 4 : 5.6,
    // Long and short take turns, so that something short always stands behind something long.
    order = values.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v),
    row: { kind: number; long: number; x: number }[] = [],
    end = tall ? -13 : -21;
  let x = 0,
    n = 0,
    put = false;
  while (x > end) {
    const me = !put && x < (tall ? -4.4 : -6.5),
      o = order[n % order.length]!,
      long = me ? 1.3 : Math.max(0.35, (o.v / most) * longest);
    row.push({ kind: me ? -1 : o.i, long, x: x - long / 2 });
    x -= long + 0.28;
    if (me) put = true;
    else n++;
  }
  return row;
};
const queue: Make<{
  state: 'jam' | 'read' | 'sort';
  things: { name: string; value: number; show?: string; goes?: 'through' | 'waits' | 'back' }[];
  me?: { name: string; show?: string };
  wait?: string;
  door?: string;
  side?: string;
  at?: number;
}> = async (s, d) => {
  // A row of real things, each as long as its real number. It is the same row wherever it comes back in the film.
  const things = d.things.slice(0, KINDS),
    row = rowOf(
      things.map((x) => x.value),
      s.tall,
    ),
    G = s.tall ? 3.1 : 6.2,
    high = 1.55,
    back = -6.4,
    inks = [s.t.red(), s.t.brass(), s.t.body(), s.t.iron()],
    hues = [s.p.red[1], s.p.brass[1], s.p.body[1], s.p.iron[1]],
    g = group(
      s.t.land(),
      s.t.way([
        [-60, 0],
        [60, 0],
      ]),
      s.t.way([
        [-60, back],
        [60, back],
      ]),
    ),
    me = s.traveller(s.tall ? 1.7 : 1.9),
    at = d.at ?? s.say(Math.min(2, Math.max(1, s.lines))),
    cars = row.map((r) => {
      if (r.kind < 0) return me;
      const o = group(
        mesh(box(r.long, high, 1.7), inks[r.kind]!, 0, 0.42 + high / 2, 0),
        mesh(box(Math.max(0.1, r.long - 0.12), 0.09, 1.78), s.t.iron(), 0, 0.42 + high, 0),
        ...(r.long > 0.8 ? [-1, 1] : [0]).map((a) => mesh(tube(0.3, 0.3, 1.5, 24), s.t.iron(), a * (r.long / 2 - 0.45), 0.32, 0, Math.PI / 2)),
      );
      if (r.long > 2.4) {
        const w = r.long - 0.5,
          f = card(
            w,
            0.86,
            printed(Math.round(w * 200), 172, (c, W, H) => {
              text(c, things[r.kind]!.name, W / 2, H * 0.74, 128, {
                font: s.fonts.head,
                weight: 700,
                colour: bright(hues[r.kind]!) ? '#14202c' : '#fff3d6',
                max: W - 20,
              });
            }),
            { cut: 0, even: 1, clear: true },
          );
        f.position.set(0, 0.42 + high / 2, 0.87);
        o.add(f);
      }
      return o;
    }),
    door = (z: number, name?: string) => {
      const l = glow('#ff4a28', 2.4, 1),
        o = group(...[-1.35, 1.35].map((a) => mesh(box(0.42, 3.5, 0.42), s.t.iron(), 0, 1.75, a)), mesh(box(0.62, 0.4, 3.4), s.t.brass(), 0, 3.6, 0), l);
      l.position.set(0, 3.6, 1.9);
      o.position.set(G, 0, z);
      if (name) {
        const q = s.t.sign(name, undefined, s.p.accent, s.tall ? 3.2 : 4);
        // The name of the side way hangs over the ones that wait there, not behind the other sign.
        q.position.set(z ? (s.tall ? -5.6 : -6.2) : 0, z ? 4.1 : 4.75, 0.3);
        o.add(q);
      }
      g.add(o);
      return l;
    },
    lamp = door(0, d.door),
    second = d.state === 'sort' ? door(back, d.side) : undefined,
    // One label for every kind, over the one that stands best in the picture, and none in front of another.
    wide = s.tall ? 2.9 : 3.7,
    labels: { o: THREE.Object3D; x: number }[] = [],
    label = (x: number, y: number, z: number, name: string, line: string | undefined, colour: string, w = wide) => {
      const o = s.t.sign(name, line, colour, w);
      o.position.set(x, y, z);
      labels.push({ o, x });
      g.add(o);
      return o;
    },
    mine = row.findIndex((r) => r.kind < 0),
    halo = glow('#ffe2a0', [4.6, 4.6], 0.9);
  g.add(...cars);
  g.add(halo);
  const span = s.tall ? 11.5 : 18.5,
    fov = 38,
    far = span / (2 * Math.tan((fov * Math.PI) / 360) * (s.W / 1080)),
    mid = G - span / 2 + (s.tall ? 2.5 : 3.5),
    left = mid - span / 2 + wide / 2 + (s.tall ? 0.75 : 0.5),
    right = G - (s.tall ? 0.6 : 1.9) - wide / 2;
  if (d.state === 'read') {
    const used: number[] = [],
      spots = things.map((q, k) => {
        const best = row
          .map((o) => ({ kind: o.kind, x: o.x + G }))
          .filter((o) => o.kind === k && o.x > left - 1)
          .sort((a, b) => Math.min(9, ...used.map((x) => Math.abs(x - b.x))) - Math.min(9, ...used.map((x) => Math.abs(x - a.x))))[0];
        used.push(best?.x ?? mid);
        return { k, q, x: best?.x ?? mid };
      });
    spots.sort((a, b) => a.x - b.x);
    // They push each other aside until everybody has room. Where there is not enough, every other one hangs higher.
    const two = spots.length * (wide + 0.2) > right - left + wide + 0.4,
      gap = (wide + 0.2) / (two ? 2 : 1);
    for (let n = 0; n < 60; n++) {
      for (let i = 1; i < spots.length; i++) {
        const a = spots[i - 1]!,
          b = spots[i]!,
          miss = (gap - (b.x - a.x)) / 2;
        if (miss > 0) {
          a.x -= miss;
          b.x += miss;
        }
      }
      for (const o of spots) o.x = clamp(o.x, left, right);
    }
    spots.forEach(({ q, k, x }, i) => {
      label(x, high + 1.75 + (two && i % 2 ? wide * 0.446 + 0.15 : 0), -0.4, q.name, q.show ?? String(q.value), hues[k]!);
    });
    // The traveller's own stands in front of it, on the road.
    if (d.me) label(row[mine]!.x + G, s.tall ? 0.72 : 0.78, s.tall ? 4.8 : 3.9, d.me.name, d.me.show, s.p.accent, wide * 0.8);
  } else if (d.state === 'jam' && d.wait) label(row[mine]!.x + G, high + 1.95, -0.3, d.wait, d.me?.name, s.p.accent, wide * 1.15);
  const beam = glow('#fff0b8', [1.5, 6], 0.8, 'cone');
  beam.position.set(0, 2.6, 1.2);
  if (d.state === 'read') g.add(beam);
  const mineX = row[mine]!.x + G,
    goes = (k: number) => (k < 0 ? 'through' : (things[k]!.goes ?? (things[k]!.value * 4 > Math.max(...things.map((x) => x.value)) ? 'waits' : 'through'))),
    held = row.map((r, i) => row.slice(0, i).filter((q) => goes(q.kind) === goes(r.kind)).length),
    // Who goes the same way closes up behind the one in front.
    closed = row.map(
      (r, i) =>
        -row
          .slice(0, i)
          .filter((q) => goes(q.kind) === goes(r.kind))
          .reduce((a, q) => a + q.long + 0.6, 0) -
        r.long / 2,
    );
  return {
    root: g,
    place: (t) => {
      const stop = Math.max(1.6, Math.min(at, 3.4));
      row.forEach((r, i) => {
        const o = cars[i]!,
          own = r.kind < 0 ? 0.1 : 0;
        let x = r.x + G,
          z = 0,
          run = 0;
        if (d.state === 'jam') {
          const k = ramp(t, i * 0.05, stop + i * 0.09);
          run = 1 - k;
          x -= (1 - ease(k, 0, 1)) * 17;
          // The jolt goes through the row from the front to the back.
          x += 0.12 * Math.sin((t - stop - i * 0.09) * 16) * Math.exp(-Math.max(0, t - stop - i * 0.09) * 6) * (t > stop + i * 0.09 ? 1 : 0);
        } else if (d.state === 'sort') {
          const way = goes(r.kind),
            a = at + 0.1 + held[i]! * 0.16,
            k = ease(t, a, a + 0.9),
            // Far enough that the traveller is through and stands in the open, and not further.
            on = ease(t, at + 1.3, at + 4.2) * (G + (s.tall ? 3.4 : 5) - (closed[mine]! + G)) + Math.max(0, t - at - 4.2) * 0.25;
          if (way === 'through') {
            x = mix(x, closed[i]! + G, ease(t, at + 0.7, at + 1.6)) + on;
            run = t > at + 0.7 && t < at + 4.2 ? 1 : 0;
          } else if (way === 'waits') {
            z = back * k;
            x = mix(x, closed[i]! + G - 0.4, ease(t, a + 0.2, a + 1.8)) + Math.max(0, t - at - 1.4) * 0.35;
            run = k < 1 ? 1 : 0.2;
          } else {
            z = 4.2 * k;
            x -= Math.max(0, t - a - 0.5) * 5;
            run = 1;
          }
        }
        o.position.set(x, own + (r.kind < 0 ? hop(t, run) : 0), z);
        // It gets restless when nothing moves.
        o.rotation.z = r.kind < 0 && d.state !== 'sort' && !run ? 0.05 * Math.sin(t * 7) * Math.max(0, Math.sin(t * 1.3)) : 0;
      });
      halo.position.set(me.position.x, 1.15, me.position.z - 0.9);
      halo.k.value = 0.75 + 0.2 * Math.sin(t * 2.4);
      const pass = d.state === 'read' ? at + 0.1 : at,
        over = mix(G + 1, mid - span / 2, ramp(t, pass, pass + 2.6));
      beam.position.x = over;
      beam.k.value = d.state === 'read' ? 0.8 * ease(t, pass - 0.2, pass) * (1 - ease(t, pass + 2.4, pass + 2.8)) : 0;
      labels.forEach((l) => {
        const a = d.state === 'read' ? pass + (2.6 * (G + 1 - l.x)) / (G + 1 - mid + span / 2) : Math.max(at, stop) + 0.2,
          k = fall(t, a, 0.32);
        l.o.visible = t > a;
        l.o.scale.setScalar(Math.max(0.001, k));
      });
      lamp.k.value = d.state === 'sort' ? 1 - 0.8 * ease(t, at, at + 0.3) : 0.75 + 0.25 * Math.sin(t * 5);
      if (second) second.k.value = 0.8;
      // The jam begins at the one that is stuck and shows how long the row is.
      const q = d.state === 'jam' ? ease(t, stop * 0.7, stop + 2.2) : 1,
        sky = s.sky(d.sky, d.state === 'jam' ? 'dusk' : d.state === 'read' ? 'night' : 'dawn', { disc: [0.5, 0.62, 0.08], halo: 0.6 }),
        rise = d.state === 'sort' ? 0.3 : 0.17,
        // Where it goes through, we go with it.
        ahead = d.state === 'sort' ? ease(t, at + 1.8, at + 4.4) * (s.tall ? 4 : 5.2) : 0;
      return {
        cam: {
          eye: [mix(mineX, mid, q) + ahead, mix(2.1, far * rise + 1.4, q), mix(far * 0.46, far, q) - ease(t, 0, s.len) * 0.5],
          look: [mix(mineX, mid, q) + ahead, mix(1.6, d.state === 'sort' ? 1.7 : 2.5, q) - (d.name ? 0.5 : 0), d.state === 'sort' ? -2 : 0],
          fov,
        },
        sun: [-0.35, 0.7, 0.6],
        haze: sky.inks[1],
        reach: [far + 12, far + 120],
        sky,
      };
    },
  };
};

const pass: Make<{ stops: { name: string; line?: string }[] }> = async (s, d) => {
  // From a window: the places where it does not stop.
  const g = new THREE.Group(),
    n = d.stops.length,
    gap = 27,
    hues = [s.p.accent, s.p.body[1], s.p.brass[1]];
  const land = s.t.land();
  land.position.set((n * gap) / 2, -0.9, 0);
  g.add(land);
  const folk: THREE.Object3D[] = [];
  d.stops.map(pair).forEach((q, i) => {
    const a = new THREE.Group();
    a.position.x = 7 + i * gap;
    a.add(
      mesh(box(17, 1, 5), s.journey === 'sea' ? s.t.wood({ span: [0.4, 1] }) : ink([s.p.iron[0], s.p.iron[1], s.p.iron[2]], { span: [0.4, 1] }), 0, -0.4, -7.5),
      mesh(box(17, 0.14, 0.2), s.t.brass(), 0, 0.13, -5.05),
      mesh(box(16, 0.2, 5.6), s.t.red(), 0, 5.4, -7.6),
      ...[-7, 7].map((x) => mesh(tube(0.13, 0.13, 5.4), s.t.iron(), x, 2.7, -6.3)),
    );
    const sign = card(
      s.tall ? 5.7 : 8.6,
      s.tall ? (q.line ? 1.92 : 1.32) : q.line ? 2.9 : 2,
      printed(1000, q.line ? 337 : 232, (c, w, h) => {
        c.fillStyle = '#fbf0d2';
        c.fillRect(0, 0, w, h);
        c.fillStyle = hues[i % hues.length]!;
        c.fillRect(0, 0, w, 22);
        c.fillRect(0, h - 22, w, 22);
        text(c, q.name, w / 2, q.line ? 176 : 168, 140, { font: s.fonts.head, weight: 700, colour: s.p.ink, gap: 6, max: 900 });
        if (q.line) text(c, q.line, w / 2, 276, 66, { font: s.fonts.body, weight: 600, colour: s.p.red[1], max: 900 });
      }),
      { cut: 0, even: 1 },
    );
    sign.position.set(0, s.tall ? 3.1 : q.line ? 3.4 : 3.3, -6.2);
    a.add(sign);
    for (const x of [-5.6, 5.4]) {
      const o = s.t.person(folk.length);
      o.position.set(x, 0.1, -5.6);
      a.add(o);
      folk.push(o);
    }
    g.add(a);
  });
  const win = new THREE.Group(),
    sh = new THREE.Shape(),
    hx = s.tall ? 1.36 : 2.75,
    hy = 1.62,
    R = s.journey === 'sea' ? 1.3 : 0.42;
  sh.moveTo(-8, -4);
  sh.lineTo(8, -4);
  sh.lineTo(8, 4.6);
  sh.lineTo(-8, 4.6);
  sh.closePath();
  const hole = new THREE.Path(),
    cy = 0.2;
  hole.moveTo(-hx + R, cy - hy);
  hole.lineTo(hx - R, cy - hy);
  hole.quadraticCurveTo(hx, cy - hy, hx, cy - hy + R);
  hole.lineTo(hx, cy + hy - R);
  hole.quadraticCurveTo(hx, cy + hy, hx - R, cy + hy);
  hole.lineTo(-hx + R, cy + hy);
  hole.quadraticCurveTo(-hx, cy + hy, -hx, cy + hy - R);
  hole.lineTo(-hx, cy - hy + R);
  hole.quadraticCurveTo(-hx, cy - hy, -hx + R, cy - hy);
  sh.holes.push(hole);
  win.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), s.t.wood({ span: [0.1, 1.2] }), 0, 0, -0.2));
  const edge = new THREE.CatmullRomCurve3(
    hole.getSpacedPoints(120).map((q) => new THREE.Vector3(q.x, q.y, 0.02)),
    true,
  );
  win.add(mesh(new THREE.TubeGeometry(edge, 240, 0.055, 12, true), s.t.brass()));
  const me = s.traveller(0.95);
  me.position.set(s.tall ? 0.85 : 2, cy - hy + 0.02, 0.14);
  win.add(mesh(box(hx * 2 + 0.6, 0.1, 0.5), s.t.wood(), 0, cy - hy - 0.05, 0.2), me);
  g.add(win);
  const when = (i: number) => (s.lines >= n ? s.say(i + 1) + 0.7 : mix(1.2, s.len - 1.4, n > 1 ? i / (n - 1) : 0.4)),
    sky = s.sky(d.sky, 'night', { disc: [0.68, 0.7, 0.045], halo: 0.6 });
  return {
    root: g,
    place: (t) => {
      // It is in front of a stop when that stop is named, runs slower there and faster in between.
      let x = -8;
      const marks = [[-1.4, -14] as const, ...d.stops.map((_, i) => [when(i), 7 + i * gap] as const), [s.len + 4, 7 + n * gap] as const];
      for (let i = 1; i < marks.length; i++) {
        const [a, b] = [marks[i - 1]!, marks[i]!];
        if (t >= a[0]) {
          const k = ramp(t, a[0], b[0]);
          // Slow at both ends, never standing.
          x = mix(a[1], b[1], k * 0.09 + smooth(k) * 0.91);
        }
      }
      const y = 2.35 + Math.sin(t * 9) * 0.012;
      win.position.set(x, y, -0.6);
      me.rotation.set(0, -0.35, Math.sin(t * 9) * 0.02);
      folk.forEach((o, i) => {
        o.rotation.z = Math.sin(t * 6 + i) * 0.06;
      });
      return {
        cam: { eye: [x + 0.05, y + 0.05, s.tall ? 3.8 : 3.3], look: [x + 0.05, y + 0.12 - (d.name ? 0.35 : 0), -4], fov: 46 },
        sun: [-0.3, 0.6, 0.7],
        haze: sky.inks[1],
        reach: [30, 120],
        sky,
      };
    },
  };
};

const compare: Make<{ says: { label: string; value: string }; real: { label: string; value: string }; rule?: string; by?: string; at?: number }> = async (
  s,
  d,
) => {
  // The one that is wrong stays behind. What it carries is laid beside what is true.
  const g = new THREE.Group();
  g.add(
    mesh(new THREE.PlaneGeometry(80, 9), ink([s.p.iron[0], s.p.iron[1], s.p.iron[2]], { span: [0.55, 1.05] }), 0, 0, 1.2, -Math.PI / 2),
    mesh(box(80, 1, 0.3), s.t.brass(), 0, -0.5, -3.2),
    mesh(new THREE.PlaneGeometry(400, 160), ink(s.p.ground, { span: [0.6, 1.06] }), 0, -1.05, -84, -Math.PI / 2),
  );
  const me = s.traveller(s.tall ? 2.2 : 1.9),
    v = s.t.leaving(),
    red = glow('#ff4a28', 5, 0),
    lamp = s.t.lamp(5);
  me.position.set(s.tall ? 0.15 : 2.6, 0, 0.8);
  red.position.set(me.position.x, 1.2, 0.3);
  lamp.position.set(s.tall ? -2.2 : 5, 0, -1.6);
  v.rotation.y = Math.PI / 2;
  v.position.set(20, s.journey === 'air' ? 2.4 : -0.9, -6.4);
  g.add(me, red, lamp, v);
  // The empty night before the card lasts four seconds at most, however long the first sentence is.
  const a = Math.min((d.at ?? s.say(Math.min(2, s.lines))) + 0.2, d.at ? 99 : 4),
    b = s.lines > 2 ? s.say(3) : a + 1.6,
    go = s.lines > 3 ? s.say(4) : Math.max(b + 1.2, s.len - 2.6),
    sky = s.sky(d.sky, 'night', { disc: [0.8, 0.8, 0.045], halo: 0.5 });
  return {
    root: g,
    place: (t) => {
      const near = ease(t, a - 0.8, a + 0.6) * (1 - ease(t, go - 0.5, go + 0.9)),
        away = ramp(t, go - 0.4, s.len + 0.6) ** 1.8,
        x = me.position.x;
      v.position.x = 20 + away * 95;
      me.rotation.z = -0.05 * ease(t, go + 0.6, go + 1.5);
      red.k.value = 0.35 * ease(t, b + 0.2, b + 0.6);
      return {
        cam: {
          eye: [mix(mix(-1.2, -0.9, t / s.len), x + 0.1, near), mix(1.3, 1.5, near), mix(6.8, s.tall ? 5.2 : 6, near)],
          look: [mix(0, s.tall ? x : x - 1.6, near), mix(1.75, s.tall ? 1.9 : 1.5, near) - (d.name ? 0.35 : 0), 0.4],
          fov: 42,
        },
        sun: [-0.45, 0.72, 0.55],
        haze: sky.inks[1],
        reach: [30, 120],
        sky,
      };
    },
    over: (c, t) => {
      const k = ease(t, a, a + 0.5);
      if (!k) return;
      const w = s.tall ? s.W - 110 : 900,
        x = s.tall ? 55 : 66,
        y = s.tall ? 60 : 52,
        rows = 2,
        h = d.rule ? 262 : 186,
        row = (i: number, q: { label: string; value: string }, on: number, colour: string) => {
          if (on <= 0) return;
          c.globalAlpha = k * on;
          s.write(c, q.label, x + 30, y + 72 + i * 72, 31, {
            font: s.fonts.body,
            weight: 600,
            align: 'left',
            colour: s.p.ink,
            gap: 0.5,
            max: w * 0.5,
            back: paperColour,
          });
          s.write(c, q.value, x + w - 30, y + 76 + i * 72, 54, { font: s.fonts.head, weight: 700, align: 'right', colour, max: w * 0.4, back: paperColour });
        };
      void rows;
      c.save();
      c.globalAlpha = k;
      c.translate(0, (1 - k) * 24);
      if (!s.tall) c.scale(1.22, 1.22);
      plate(c, x, y, w, h, paperColour);
      row(0, d.says, 1, '#b5301c');
      row(1, d.real, ease(t, b, b + 0.4), s.p.ink);
      if (d.rule) {
        const q = ease(t, b + 0.7, b + 1.1);
        if (q) {
          c.globalAlpha = k * q;
          c.fillStyle = '#b5301c';
          c.fillRect(x + 30, y + 176, w - 60, 4);
          s.write(c, d.rule, x + 30, y + 226, 30, {
            font: s.fonts.code,
            weight: 400,
            align: 'left',
            colour: '#b5301c',
            max: d.by ? w * 0.5 : w - 60,
            back: paperColour,
          });
          if (d.by)
            s.write(c, d.by, x + w - 30, y + 228, 42, { font: s.fonts.body, weight: 700, align: 'right', colour: '#b5301c', max: w * 0.42, back: paperColour });
        }
      }
      c.restore();
    },
  };
};

const counter: Make<{ screens: { file: string; at?: number }[]; sign?: string }> = async (s, d) => {
  // The real program, behind the counter of a booking office.
  const g = new THREE.Group(),
    pics = await Promise.all(d.screens.map((q) => s.asset(q.file))),
    images = pics.map((q) => q.image as HTMLImageElement),
    // The window takes the shape of the screen. A page that is higher than that is shown as wide as the window and scrolls.
    ar = Math.max(images[0]!.width / images[0]!.height, s.tall ? 0.85 : 1.4),
    H = Math.min(s.tall ? 7.4 : 6.6, (s.tall ? 6.9 : 11.4) / ar),
    W = H * ar,
    px = Math.min(2000, images[0]!.width),
    when = d.screens.map((q, i) => q.at ?? (i ? (s.lines > i ? s.say(i + 1) : (s.len * i) / d.screens.length) : 0)),
    view = drawn<[number]>(px, px / ar, (c, w, h, t = 0) => {
      let i = 0;
      while (i < images.length - 1 && t >= when[i + 1]!) i++;
      const put = (im: HTMLImageElement, n: number) => {
        const long = (im.height / im.width) * w;
        if (long > h * 1.2) {
          const from = when[n]!,
            to = when[n + 1] ?? s.len,
            // Not faster than one can read.
            way = Math.min(long - h, h * 0.24 * Math.max(0, to - from - 1.4));
          c.drawImage(im, 0, -way * ease(t, from + 0.9, to - 0.3), w, long);
          return;
        }
        // A screen of another shape is shown whole, on its own colour, and not cut off.
        const same = Math.abs(im.width / im.height / ar - 1) < 0.04,
          k = (same ? Math.max : Math.min)(w / im.width, h / im.height);
        if (!same) {
          c.drawImage(im, 0, 0, 1, 1, 0, 0, w, h);
        }
        c.drawImage(im, (w - im.width * k) / 2, same ? 0 : (h - im.height * k) / 2, im.width * k, im.height * k);
      };
      put(images[i]!, i);
      const k = i + 1 < images.length ? ramp(t, when[i + 1]! - 0.18, when[i + 1]!) : 0;
      if (k > 0) {
        c.globalAlpha = k;
        put(images[i + 1]!, i + 1);
      }
    }),
    y0 = 1.55,
    mid = y0 + H / 2;
  view.redo(0);
  const screen = card(W, H, view, { cut: 0, even: 1 });
  screen.position.set(0, mid, 0.01);
  screen.userData.photo = { file: d.screens[0]!.file, px: images[0]!.width, w: W };
  const x = W / 2 - 0.03,
    sh = new THREE.Shape();
  sh.moveTo(-18, -3);
  sh.lineTo(18, -3);
  sh.lineTo(18, 16);
  sh.lineTo(-18, 16);
  sh.closePath();
  const o = new THREE.Path();
  o.moveTo(-x, y0 + 0.03);
  o.lineTo(x, y0 + 0.03);
  o.lineTo(x, y0 + H - 0.03);
  o.lineTo(-x, y0 + H - 0.03);
  o.closePath();
  sh.holes.push(o);
  g.add(screen, mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }), s.t.wood({ ramp: [0, 0.03, 0, -0.12] }), 0, 0, 0.02));
  for (const [w, h, a, b] of [
    [W + 0.4, 0.14, 0, y0 + H + 0.06],
    [W + 0.4, 0.14, 0, y0 - 0.06],
    [0.14, H + 0.2, -W / 2 - 0.07, mid],
    [0.14, H + 0.2, W / 2 + 0.07, mid],
  ] as const)
    g.add(mesh(box(w, h, 0.4), s.t.brass(), a, b, 0.2));
  // Panels in the wood, so that it is a room and not a surface.
  for (let i = -6; i <= 6; i++)
    g.add(mesh(box(0.1, 16, 0.08), ink([s.p.wood[0], s.p.wood[0], s.p.wood[1]]), i * 2.1 + (Math.abs(i * 2.1) < W / 2 + 0.3 ? 99 : 0), 6, 0.34));
  g.add(mesh(box(W + 2.4, 0.22, 1.5), s.t.wood(), 0, y0 - 1.06, 0.9), mesh(box(W + 2.4, 0.06, 1.54), s.t.brass(), 0, y0 - 0.92, 0.9));
  if (d.sign) {
    const w = Math.min(W * 0.9, 7),
      q = card(
        w,
        w * 0.17,
        printed(1200, 204, (c, a, b) => {
          plate(c, 4, 4, a - 8, b - 8, s.p.ink, s.p.gold, 30);
          text(c, d.sign!, a / 2, 142, 108, { font: s.fonts.head, weight: 700, colour: '#f6d98f', gap: 5, max: 1080 });
        }),
        { cut: 0, even: 1, clear: true },
      );
    q.position.set(0, y0 + H + 0.22 + w * 0.085, 0.42);
    g.add(q);
  }
  for (const a of [-1, 1]) {
    const l = glow('#ffe2a0', [3.4, H + 2], 0.35, 'cone');
    l.position.set(a * (W / 2 + 1.1), mid + 0.4, 0.7);
    g.add(l);
  }
  const me = s.traveller(1.05);
  g.add(me);
  return {
    root: g,
    place: (t) => {
      view.redo(t);
      const q = ease(t, 0.1, 2),
        far = Math.max(
          ((H + (d.sign ? 3.6 : 2.6)) * (d.name ? 1.2 : 1)) / (2 * Math.tan((41 * Math.PI) / 360)),
          (W + 1) / (2 * Math.tan((41 * Math.PI) / 360) * (s.W / 1080)),
        );
      me.position.set(mix(-W / 2 - 1, -W / 2 + 0.75, q), y0 - 0.89 + hop(t, 1 - q), 1.05);
      return {
        cam: {
          eye: [mix(-1.8, 0, q), mix(mid - 0.6, mid, q), mix(far * 1.12, far, q) - 0.3 * ramp(t, 2, s.len)],
          look: [0, mid - (d.sign ? 0 : 0.35) - (d.name ? 0.6 : 0), 0],
          fov: 41,
        },
        sun: [-0.45, 0.6, 0.65],
        sky: s.sky(d.sky, 'night'),
      };
    },
  };
};

const checks: Make<{ names: { name: string; line?: string }[]; at?: number }> = async (s, d) => {
  // Somebody goes along and strikes each wheel. The one that rings is good. On a ship or a plane there are no wheels: there it is the round windows, and each one that rings lights up.
  const n = d.names.length,
    GAP = 2.75,
    X = (i: number) => i * GAP,
    long = X(n - 1),
    g = new THREE.Group(),
    body = s.t.body({ span: [0.25, 0.98] }),
    round = s.journey === 'sea' || s.journey === 'air',
    panes: THREE.ShaderMaterial[] = [],
    wheels = d.names.map((_, i) => {
      if (round) {
        const brass = s.t.brass({ span: [0.25, 0.8] }),
          pane = flat('#ffdf9a', { clear: true }),
          w = group(
            mesh(new THREE.TorusGeometry(1.05, 0.15, 28, 96), brass),
            mesh(new THREE.CircleGeometry(1.02, 72), ink([s.p.ink, s.p.ink, s.p.body[1]], { span: [0.4, 1.2] }), 0, 0, -0.04),
            mesh(new THREE.CircleGeometry(1.0, 72), pane, 0, 0, -0.02),
          );
        for (let k = 0; k < 10; k++) w.add(mesh(ball(0.055, 14), brass, Math.sin((k / 10) * TAU) * 1.33, Math.cos((k / 10) * TAU) * 1.33, -0.05));
        panes.push(pane);
        w.position.set(X(i), 1.75, 0.02);
        g.add(w);
        return w;
      }
      const w = new THREE.Group(),
        r = 1.18,
        rim = s.t.iron({ span: [0.25, 0.85] }),
        sp = s.t.red();
      w.add(
        mesh(new THREE.TorusGeometry(r, 0.075, 24, 96), rim),
        mesh(new THREE.TorusGeometry(r * 0.88, 0.06, 20, 96), sp),
        mesh(tube(0.2, 0.2, 0.34), sp, 0, 0, 0, Math.PI / 2),
        mesh(tube(0.1, 0.1, 0.42), rim, 0, 0, 0, Math.PI / 2),
      );
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * TAU;
        w.add(mesh(tube(0.034, 0.052, r * 0.82, 14), sp, Math.sin(a) * r * 0.46, Math.cos(a) * r * 0.46, 0, 0, 0, -a));
      }
      w.position.set(X(i), 1.25, 0);
      g.add(w);
      return w;
    });
  if (round) {
    const rivets = new THREE.InstancedMesh(ball(0.045, 10), body, 160),
      o = new THREE.Object3D();
    for (let k = 0; k < 160; k++) {
      o.position.set(long / 2 + ((k >> 1) - 40) * 0.42, k % 2 ? 3.62 : 5.6, -0.06);
      o.updateMatrix();
      rivets.setMatrixAt(k, o.matrix);
    }
    rivets.frustumCulled = false;
    g.add(
      mesh(box(long + 40, 12, 0.3), body, long / 2, 4.2, -0.24),
      mesh(box(long + 40, 0.16, 0.5), s.t.brass(), long / 2, 0.05, 0),
      mesh(box(long + 40, 3, 0.36), s.t.red(), long / 2, -1.5, -0.2),
      rivets,
    );
  } else
    g.add(
      mesh(tube(1.6, 1.6, long + 26, 72), body, long / 2, 4.9, -1.3, 0, 0, Math.PI / 2),
      mesh(box(long + 26, 0.36, 1.4), body, long / 2, 2.95, -0.55),
      mesh(box(long + 26, 0.07, 1.5), s.t.brass(), long / 2, 3.17, -0.5),
      mesh(new THREE.PlaneGeometry(160, 60), ink(s.journey === 'sea' ? s.p.iron : s.p.ground, { span: [0.6, 1.05] }), long / 2, 0, -20, -Math.PI / 2),
      mesh(box(long + 60, 0.14, 0.16), ink([s.p.iron[1], s.p.iron[2], '#ffffff'], { span: [0.3, 0.8] }), long / 2, 0.02, 0),
    );
  const rod = mesh(box(long + 0.6, 0.22, 0.1), ink([s.p.iron[1], s.p.iron[2], '#ffffff'], { span: [0.25, 0.8] })),
    plates = d.names.map(pair).map((q, i) => {
      const m = card(
        2.55,
        1.12,
        printed(620, 272, (c, w, h) => {
          const k = c.createLinearGradient(0, 0, 0, h);
          k.addColorStop(0, s.p.brass[2]);
          k.addColorStop(1, s.p.brass[1]);
          c.fillStyle = k;
          c.beginPath();
          c.roundRect(3, 3, w - 6, h - 6, 18);
          c.fill();
          c.strokeStyle = s.p.brass[0];
          c.lineWidth = 5;
          c.beginPath();
          c.roundRect(14, 14, w - 28, h - 28, 12);
          c.stroke();
          text(c, q.name, w / 2, q.line ? 140 : 168, 90, { font: s.fonts.head, weight: 700, colour: s.p.ink, max: w - 66 });
          if (q.line) text(c, q.line, w / 2, 212, 46, { font: s.fonts.body, weight: 600, colour: s.p.red[0], max: w - 70 });
        }),
        { cut: 0.15, clear: true },
      );
      m.position.set(X(i), 4.62, 0.42);
      g.add(m);
      return m;
    }),
    ringed = d.names.map((_, i) => {
      const m = mesh(new THREE.TorusGeometry(1.25, 0.05, 10, 72), flat(s.p.gold, { clear: true }), X(i), round ? 1.75 : 1.25, 0.6);
      g.add(m);
      return m;
    }),
    hammer = group(
      mesh(tube(0.05, 0.06, 2.6), s.t.wood(), 0, -1.3, 0),
      mesh(tube(0.15, 0.15, 0.62), ink([s.p.iron[1], s.p.iron[2], '#ffffff']), 0, 0, 0, 0, 0, Math.PI / 2),
    );
  if (!round) g.add(rod);
  g.add(hammer);
  const from = d.at ?? s.say(1) + 0.5,
    each = Math.min(1.5, Math.max(0.6, (s.len - from - 1.1) / Math.max(1, n - 1))),
    beat = (i: number) => from + i * each,
    sky = s.sky(d.sky, 'dusk', { disc: [0.5, 0.3, 0], rays: 0.35, many: 12 });
  void plates;
  return {
    root: g,
    place: (t) => {
      const f = clamp((t - beat(0)) / Math.max(0.01, beat(n - 1) - beat(0))) * (n - 1),
        i = Math.min(Math.max(0, n - 2), Math.floor(f)),
        x = X(i + (n > 1 ? smooth(clamp((f - i - 0.12) / 0.88)) : 0)),
        turn = -(x / 1.18) - 0.6;
      if (!round) for (const w of wheels) w.rotation.z = turn;
      panes.forEach((m, k) => {
        m.uniforms.op!.value = ease(t, beat(k), beat(k) + 0.35);
      });
      rod.position.set(long / 2 + Math.cos(turn + 1.57) * 0.62, 1.25 + Math.sin(turn + 1.57) * 0.62, 0.42);
      let hit = 9,
        last = 0;
      for (let k = 0; k < n; k++)
        if (t >= beat(k)) {
          hit = t - beat(k);
          last = k;
        }
      const next = Math.min(n - 1, last + (hit > 0.3 ? 1 : 0)),
        first = t < beat(0),
        wait = first ? beat(0) - t : next > last ? beat(next) - t : 0,
        sw = !first && hit < 0.3 ? arrive(hit, 0, 0.3) : 1 - smooth(clamp(1 - wait / 0.25)),
        hx = first ? 0 : hit < 0.3 ? X(last) : X(mix(last, next, smooth(clamp((hit - 0.3) / Math.max(0.12, each - 0.55)))));
      hammer.position.set(hx + 0.78 + sw * 0.7, (round ? 1.4 : 0.98) + sw * 0.9, 0.7);
      hammer.rotation.z = -0.5 - sw * 0.8;
      if (!first && last === n - 1 && hit > 0.3) hammer.position.x += ease(t, beat(n - 1) + 0.3, beat(n - 1) + 1) * 0.8;
      ringed.forEach((m, k) => {
        const q = ramp(t, beat(k), beat(k) + 0.9);
        m.scale.setScalar(1 + q * 0.5);
        (m.material as THREE.ShaderMaterial).uniforms.op!.value = q > 0 && q < 1 ? 1 - q : 0;
        m.visible = q > 0 && q < 1;
      });
      return {
        cam: { eye: [x - 0.7, 1.5, s.tall ? 8.8 : 8], look: [x + 0.12, 2.75 - (d.name ? 0.7 : 0), 0], fov: 41 },
        sun: [-0.45, 0.7, 0.6],
        haze: sky.inks[1],
        reach: [22, 70],
        sky,
      };
    },
  };
};

const hms = (s: string) => s.split(':').reduce((a, x, i) => a + Number(x) * [3600, 60, 1][i]!, 0);
const clockPlate: Make<{ time: string; sign?: string }> = async (s, d) => {
  const g = new THREE.Group(),
    k = s.t.clock(3),
    from = hms(d.time);
  k.position.set(0, 10.4, 0);
  g.add(
    k,
    s.t.tower(),
    mesh(box(30, 40, 0.4), ink([s.p.iron[0], s.p.iron[0], s.p.iron[1]]), 0, 8, -6),
    mesh(box(8.6, 0.5, 2.4), s.t.iron(), 0, 6.2, -1.2),
    mesh(box(7.2, 1.25, 1.2), s.t.iron(), 0, 5.2, -0.9),
  );
  if (d.sign) {
    const q = card(
      6.6,
      1.12,
      printed(1000, 170, (c, w, h) => {
        plate(c, 4, 4, w - 8, h - 8, s.p.ink, s.p.gold, 8);
        text(c, d.sign!, w / 2, 118, 88, { font: s.fonts.head, weight: 700, colour: '#f6d98f', gap: 4, max: 900 });
      }),
      { even: 1, cut: 0 },
    );
    q.position.set(0, 5.2, -0.28);
    g.add(q);
  }
  const halo = glow('#ffdf9e', 13, 0.5),
    n = 420,
    dust = new THREE.InstancedMesh(new THREE.CircleGeometry(0.035, 8), flat('#e9f0ea'), n),
    o = new THREE.Object3D();
  halo.position.set(0, 10.4, 0.6);
  dust.frustumCulled = false;
  g.add(halo, dust);
  return {
    root: g,
    place: (t) => {
      k.set(from + t);
      for (let i = 0; i < n; i++) {
        o.position.set((lot(i, 1) - 0.5) * 18 + Math.sin(t * 0.8 + i) * 0.25, 18 - ((lot(i, 4) * 19 + t * (0.7 + lot(i, 3) * 0.6)) % 19), 1 + lot(i, 2) * 6);
        o.scale.setScalar(0.7 + lot(i, 5));
        o.updateMatrix();
        dust.setMatrixAt(i, o.matrix);
      }
      dust.instanceMatrix.needsUpdate = true;
      const q = ease(t, 0, s.len),
        z = s.tall ? 0 : -1;
      return {
        cam: {
          eye: [mix(-4.4, -2.2, q), mix(1.2, 3.4, q), mix(13, 11.4, q) + z],
          look: [mix(0.2, 0, q) - (s.tall ? 0 : 1.2), mix(8.9, 9.2, q) - (d.name ? 0.9 : 0), 0],
          fov: 42,
          roll: mix(-0.05, 0, q),
        },
        sun: [-0.6, 0.4, 0.75],
        sky: s.sky(d.sky, 'night'),
        black: 0.45 * (1 - ease(t, 0, 0.9)),
      };
    },
  };
};

const travel: Make<{ signs?: { name: string; line?: string; at?: number }[] }> = async (s, d) => {
  // Along with it: what stands beside the way comes up and goes by.
  const g = group(
      s.t.land({ along: true }),
      s.t.way([
        [0, 40],
        [0, -230],
      ]),
    ),
    v = s.t.vehicleOf(),
    signs = (d.signs ?? []).map(pair),
    speed = 15,
    when = (i: number) =>
      d.signs![i]!.at ?? (s.lines >= signs.length ? s.say(i + 1) + 0.4 : mix(1.2, s.len - 1.4, signs.length > 1 ? i / (signs.length - 1) : 0.4)),
    boards = signs.map((q, i) => {
      const o = s.t.sign(q.name, q.line, [s.p.accent, s.p.gold, s.p.body[2]][i % 3]!, 7);
      g.add(o);
      return o;
    }),
    me = s.traveller(s.journey === 'road' ? 1.2 : 1.3);
  g.add(v);
  v.rotation.y = Math.PI;
  me.rotation.y = Math.PI;
  // On a ship or a plane it has its place. On a car or an engine it hangs at the back, where we see it.
  const seat: V3 = s.journey === 'sea' || s.journey === 'air' ? v.seat : [0, 1, -v.long - 0.34];
  me.position.set(...seat);
  v.add(me);
  const land = g.children[0]!,
    sky = s.sky(d.sky, 'dawn', { disc: [0.5, 0.47, 0.1], halo: 0.7 });
  return {
    root: g,
    place: (t) => {
      // The land comes towards us; after 15 it is the same land again.
      land.position.z = (t * speed) % 15;
      g.children[1]!.position.z = ((t * speed) % (s.journey === 'road' ? 3.4 : 0.78)) + 0;
      const high = s.journey === 'air' ? 1.4 : 0.08;
      v.position.set(0, high + Math.sin(t * (s.journey === 'rail' ? 11 : 1.8)) * (s.journey === 'rail' ? 0.012 : 0.07), -7);
      v.rotation.z = s.journey === 'rail' ? 0 : Math.sin(t * 1.3) * 0.03;
      boards.forEach((o, i) => {
        // It is close enough to be read when it is spoken of.
        const z = -30 + (t - when(i)) * speed * 0.62;
        o.position.set(s.tall ? 5.2 : i % 2 ? -8 : 7, 5, z);
        o.visible = z > -170 && z < 3;
      });
      const q = ease(t, 0, s.len);
      return {
        cam: { eye: drift([-5.4, 5.6, 13], [-3.6, 6.8, 12], q), look: [0.8, (s.tall ? 2.6 : 2.4) - (d.name ? 1.1 : 0), -14], fov: 48 },
        sun: [-0.5, 0.62, 0.6],
        haze: sky.inks[2],
        reach: [34, 190],
        sky,
      };
    },
  };
};

const depart: Make<{ title: string; tagline: string; address?: string; start?: string; medal?: string; time?: string; go?: number }> = async (s, d) => {
  const g = new THREE.Group(),
    A = new THREE.Group(),
    B = group(
      s.t.land(),
      s.t.way([
        [0, 24],
        [0, -260],
      ]),
    ),
    v = s.t.leaving(),
    me = s.traveller(s.journey === 'air' ? 3 : 1.75);
  g.add(A, B);
  v.rotation.y = Math.PI;
  me.position.set(...v.seat);
  me.rotation.y = Math.PI;
  v.add(me);
  B.add(v);
  if (d.medal) {
    const m = card(
      1.3,
      1.3,
      printed(700, 700, (c) => {
        c.fillStyle = s.p.accent;
        c.beginPath();
        c.arc(350, 350, 344, 0, TAU);
        c.fill();
        c.strokeStyle = s.p.gold;
        c.lineWidth = 20;
        c.beginPath();
        c.arc(350, 350, 318, 0, TAU);
        c.stroke();
        text(c, d.medal!, 350, 425, 230, { font: s.fonts.head, weight: 700, colour: '#fff6dc', max: 540 });
      }),
      { cut: 0, even: 1, clear: true },
    );
    m.position.set(0, s.journey === 'road' ? 1.5 : 1.1, -v.long - (s.journey === 'rail' ? 1.62 : 1.75));
    m.rotation.y = Math.PI;
    if (s.journey === 'rail' || s.journey === 'road') v.add(m);
  }
  if (s.journey === 'rail' || s.journey === 'road' || s.journey === 'sea')
    for (const q of [-1, 1]) {
      const off = s.journey === 'sea' ? 7.4 : 4.4;
      B.add(
        mesh(
          box(4.6, 0.95, 60),
          s.journey === 'sea' ? s.t.wood({ span: [0.4, 1.05] }) : ink([s.p.iron[0], s.p.iron[1], s.p.iron[2]], { span: [0.5, 1.05] }),
          q * off,
          0.42,
          -18,
        ),
        mesh(box(0.18, 0.1, 60), s.t.brass(), q * (off - 2.2), 0.92, -18),
      );
      for (let i = 0; i < 6; i++) {
        const l = s.t.lamp(4.3);
        l.position.set(q * (off - 0.3), 0.9, -1 - i * 9);
        B.add(l);
      }
    }
  const k = d.time ? s.t.clock(3) : undefined,
    halo = glow('#ffdf9e', 16, 0.6),
    // First the clock strikes, then it leaves.
    strike = s.say(1) + 0.1,
    cut = k ? s.said(1) + 0.6 : 0,
    go = d.go ?? Math.max(cut + 0.8, s.lines > 1 ? s.say(k ? 2 : 1) - 0.2 : 1.2);
  if (k) {
    k.position.set(0, 10.4, 0);
    halo.position.set(0, 10.4, 0.6);
    A.add(k, s.t.tower(), halo);
  }
  const sky = s.sky(d.sky, 'night', { disc: [0.5, 0.455, 0.07], halo: 0.6 }),
    front = -0.6,
    dock = v.long,
    F = Array.from(
      { length: 10 },
      (_, i) => [0.18 + lot(i, 1) * 0.64, 0.08 + lot(i, 2) * 0.24, i * 0.72, [s.p.gold, s.p.red[2], '#fff0c8', s.p.body[2]][i % 4]!] as const,
    );
  return {
    root: g,
    place: (t) => {
      A.visible = !!k && t < cut;
      B.visible = !A.visible;
      if (A.visible) {
        const r = ease(t, strike, strike + 0.4),
          q = ease(t, 0, cut);
        k!.set(hms(d.time!) + t - strike);
        halo.k.value = 0.5 + 0.35 * r;
        return {
          cam: { eye: [0, mix(9.6, 9.9, q), mix(12.2, 10.6, q)], look: [0, 10.35, 0], fov: 42 },
          sun: [-0.5, 0.5, 0.7],
          sky: { ...s.sky(undefined, 'night'), disc: [0.5, 0.52, 0], ink: s.p.gold, rays: 0.75 * r, many: 24, turn: t * 0.01 },
        };
      }
      const u = t - cut,
        run = Math.max(0, t - go),
        q = ease(u, 0, s.len - cut);
      // It stands with its end towards us and goes away along the way.
      v.position.set(
        0,
        (s.journey === 'air' ? 1.2 + run * run * 0.35 : 0.1) + (s.journey === 'sea' ? Math.sin(t * 1.6) * 0.05 : 0),
        front - dock - 1.1 * run ** 2.05,
      );
      const back = s.journey === 'sea' ? 5 : s.journey === 'air' ? 4 : 0;
      return {
        cam: {
          eye: drift([0.5, 2.3 + back * 0.5, 9.4 + back], [0, 3 + back * 0.4, 8.6 + back], q),
          look: [0, mix(3.3, s.tall ? 4.4 : 3.9, q) - (s.tall ? 0.8 : 0.6), -20],
          fov: 46,
        },
        sun: [0.1, 0.72, 0.6],
        haze: sky.inks[2],
        reach: [40, 210],
        sky,
        black: ease(t, s.len - 0.5, s.len - 0.03),
      };
    },
    over: (c, t) => {
      const u = t - cut;
      if (u < 0) return;
      for (const [x, y, a, colour] of F) {
        const z = ramp(t, go + a * 0.8, go + a * 0.8 + 2.1);
        if (z <= 0 || z >= 1) continue;
        const r = 122 * (1 - (1 - z) ** 3) * (0.8 + (a % 1) * 0.5);
        c.save();
        c.translate(x * s.W, y * 1080 + z * z * 22);
        c.strokeStyle = c.fillStyle = colour;
        c.lineCap = 'round';
        for (let i = 0; i < 24; i++) {
          const w = (i / 24) * TAU,
            r1 = r * (i % 2 ? 1 : 0.66),
            r0 = r1 * clamp(z * 1.5 - 0.15);
          c.globalAlpha = (1 - z) ** 0.8;
          c.lineWidth = 4 * (1 - z) + 1.2;
          c.beginPath();
          c.moveTo(Math.cos(w) * r0, Math.sin(w) * r0);
          c.lineTo(Math.cos(w) * r1, Math.sin(w) * r1);
          c.stroke();
          c.beginPath();
          c.arc(Math.cos(w) * (r1 + 7), Math.sin(w) * (r1 + 7), 3.4 * (1 - z * 0.6), 0, TAU);
          c.fill();
        }
        c.restore();
      }
      // The last page stays long enough to be read twice.
      const a = Math.max(cut + 0.4, Math.min(s.said(s.lines) + 0.2, s.len - 3.8)),
        z = ease(t, a, a + 0.8);
      if (!z) return;
      c.save();
      c.globalAlpha = z;
      const y = 760,
        f = c.createLinearGradient(0, y - 50, 0, 1053),
        x = s.W / 2,
        room = s.W - 120;
      f.addColorStop(0, `${s.p.ink}00`);
      f.addColorStop(0.3, `${s.p.ink}ee`);
      f.addColorStop(1, s.p.ink);
      c.fillStyle = f;
      c.fillRect(0, y - 50, s.W, 370);
      const up = d.start ? 22 : 0;
      s.write(c, d.title, x, y + 128 - up * 1.4, s.tall ? 118 : 132, { font: s.fonts.head, weight: 700, colour: s.p.gold, gap: 2, max: room, back: s.p.ink });
      s.write(c, d.tagline, x, y + 188 - up * 1.4, 34, { font: s.fonts.body, weight: 500, colour: '#f4ecd8', max: room, back: s.p.ink });
      if (d.start) s.write(c, d.start, x, y + 206, 31, { font: s.fonts.code, weight: 700, colour: '#ffffff', max: room, back: s.p.ink });
      if (d.address) s.write(c, d.address, x, y + 242 + up * 0.3, 30, { font: s.fonts.body, weight: 600, colour: s.p.red[2], max: room, back: s.p.ink });
      c.restore();
    },
  };
};

export const PLATES = {
  queue,
  planks,
  giant: giantPlate,
  board,
  gate,
  load,
  under,
  city,
  sectors,
  wall,
  points,
  pass,
  compare,
  counter,
  checks,
  clock: clockPlate,
  travel,
  depart,
} as const;
