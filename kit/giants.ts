// Things that are far too big. Each one stands on y = 0, is about ten high, and knows what it does.
import * as THREE from 'three';
import * as made from './made.ts';
import { card, group, lathe, mesh, printed, box, tube, ball, shape, text, TAU, fall, lot, type GiantName, type Things } from './journey.ts';
import { flat, glow, ink, inked } from './spray.ts';
import { clamp, ease, mix, ramp } from './time.ts';

export interface Giant {
  thing: THREE.Group;
  /** t seconds of the scene; `at` is when it does what it does; `until` when it is quiet again. */
  play?: (t: number, at: number, until: number) => void;
  /** How high it is, where its middle is, and how wide. */
  high: number;
  wide: number;
  /** Turned a little, so that one sees it is round. */
  yaw?: number;
  /** Seen from this high, when what counts lies on the ground. */
  from?: number;
}
const wavy = (t: Things, n = 3) =>
  Array.from({ length: n }, (_, i) => {
    const m = mesh(new THREE.TorusGeometry(2.3 + i * 1.15, 0.1, 10, 80, 1.5), flat(t.p.gold, { clear: true }), 0, 0, 0, 0, 0, Math.PI / 2 - 0.75);
    return m;
  });
const ringing = (rings: THREE.Mesh[], t: number, on: boolean, k: number) => {
  rings.forEach((m, i) => {
    const w = ((t * 1.8 - i * 0.24 + 9) % 1.15) / 1.15;
    (m.material as THREE.ShaderMaterial).uniforms.op!.value = on ? clamp(1 - w) * k : 0;
    m.visible = on;
  });
};
const word = (t: Things, s: string, colour: string, w: number, h: number, back?: string) =>
  printed(w, h, (c) => {
    if (back) {
      c.fillStyle = back;
      c.fillRect(0, 0, w, h);
    }
    const lines = s.split('\n'),
      z = Math.min(h * 0.72, (h * 0.86) / lines.length);
    lines.forEach((l, i) => {
      text(c, l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * z * 1.02 + z * 0.33, z * 0.9, { font: t.fonts.head, weight: 700, colour, max: w * 0.9 });
    });
  });
/** A thing of the kit, printed in the inks of the press and grown to `high`. */
const grown = (o: THREE.Object3D, high: number) => {
  const b = new THREE.Box3().setFromObject(o),
    s = high / Math.max(0.001, b.max.y - b.min.y),
    g = group(inked(o));
  g.scale.setScalar(s);
  o.position.y -= b.min.y;
  return { thing: group(g), high, wide: (b.max.x - b.min.x) * s };
};
/** The things that carry `print` themselves. */
export const PRINTS = new Set<GiantName>(['cup', 'bell', 'lighthouse', 'padlock', 'bottle', 'book', 'stamp', 'glass', 'coin', 'letter']);
export function giant(name: GiantName, t: Things, say?: string): Giant {
  const { p } = t,
    metal = 'brass' as const;
  switch (name) {
    case 'telephone': {
      const black = ink([p.ink, p.body[0], p.iron[2]], { span: [0.3, 1.02], rim: p.gold, rimly: 0.3 }),
        brass = t.brass(),
        horn = mesh(
          lathe([
            [0.25, 0],
            [0.32, 0.5],
            [0.55, 1.1],
            [1.15, 1.75],
            [1.25, 1.8],
            [1.1, 1.72],
            [0.4, 1],
            [0, 0.9],
          ]),
          black,
          0,
          9.6,
          0,
          1.15,
        ),
        ear = group(
          mesh(
            lathe([
              [0, -1.9],
              [0.62, -1.9],
              [0.7, -1.7],
              [0.38, -1.2],
              [0.27, -0.6],
              [0.25, 1.2],
              [0.36, 1.7],
              [0.2, 1.8],
              [0, 1.8],
            ]),
            black,
          ),
          mesh(new THREE.TorusGeometry(0.64, 0.06, 12, 48), brass, 0, -1.82, 0, Math.PI / 2),
        ),
        dial = card(
          2.1,
          2.1,
          printed(600, 600, (c) => {
            c.fillStyle = '#f3dfb6';
            c.beginPath();
            c.arc(300, 300, 298, 0, TAU);
            c.fill();
            for (let i = 0; i < 10; i++) {
              const a = -0.6 - i * 0.5;
              c.fillStyle = p.ink;
              c.beginPath();
              c.arc(300 + Math.cos(a) * 215, 300 + Math.sin(a) * 215, 50, 0, TAU);
              c.fill();
              text(c, String((i + 1) % 10), 300 + Math.cos(a) * 215, 320 + Math.sin(a) * 215, 58, { font: t.fonts.body, weight: 700, colour: '#f6e2b6' });
            }
            c.fillStyle = p.accent;
            c.beginPath();
            c.arc(300, 300, 110, 0, TAU);
            c.fill();
          }),
          { cut: 0.4, clear: true },
        ),
        d = group(dial, mesh(new THREE.TorusGeometry(1.06, 0.07, 14, 64), brass)),
        rings = wavy(t);
      ear.position.set(-1.75, 6.9, 0.2);
      d.position.set(0, 1.62, 2);
      d.rotation.x = -0.62;
      for (const r of rings) r.position.set(0, 10.7, 1.4);
      const wire = new THREE.CatmullRomCurve3(
          (
            [
              [-1.75, 5, 0.2],
              [-2.6, 2.2, 1.6],
              [-4, 0.4, 3.4],
              [-3.2, 0.15, 6.5],
              [-0.8, 0.12, 9],
              [-0.9, 0.12, 14],
            ] as const
          ).map((q) => new THREE.Vector3(...q)),
        ),
        thing = group(
          mesh(
            lathe([
              [0, 0],
              [2.6, 0],
              [2.65, 0.35],
              [2.2, 0.7],
              [1.9, 1.5],
              [1.2, 2.3],
              [0.55, 2.9],
              [0.42, 4],
              [0.4, 8.6],
              [0.62, 9],
              [0.62, 9.6],
              [0, 9.9],
            ]),
            black,
          ),
          mesh(new THREE.TorusGeometry(2.6, 0.09, 14, 96), brass, 0, 0.3, 0, Math.PI / 2),
          horn,
          d,
          ear,
          mesh(tube(0.09, 0.09, 1.5), brass, -1.05, 8.3, 0.1, 0, 0, Math.PI / 2),
          mesh(new THREE.TubeGeometry(wire, 160, 0.085, 12), t.red()),
          ...rings,
        );
      return {
        thing,
        high: 11.2,
        wide: 6,
        play: (s, at, until) => {
          const on = s > at && s < until,
            b = Math.sin(s * 46) * (on && (s * 0.9) % 1 < 0.62 ? 1 : 0);
          ear.rotation.z = b * 0.05;
          ear.position.y = 6.9 + Math.abs(b) * 0.05;
          horn.rotation.z = b * 0.012;
          dial.rotation.z = s < at ? -2.4 * Math.abs(Math.sin(s * 1.9)) : 0;
          ringing(rings, s, on, ease(s, at, at + 0.4));
        },
      };
    }
    case 'cup': {
      const china = ink([p.brass[0], '#f3dfb8', '#fffaf0'], { span: [0.12, 0.72], rim: '#ffffff', rimly: 0.3 }),
        steam = Array.from({ length: 7 }, () => glow('#fff6df', 3.4, 0.4)),
        k = 1.7,
        g = group(
          mesh(
            lathe(
              [
                [0, 0.12],
                [1.5, 0.12],
                [1.5, 0.35],
                [1.3, 0.5],
                [2.2, 1],
                [3.1, 2.2],
                [3.5, 3.7],
                [3.58, 4.5],
                [3.66, 4.55],
                [3.56, 4.6],
                [3.38, 4.5],
                [3.3, 4.05],
                [0, 4],
              ],
              128,
            ),
            china,
          ),
          mesh(new THREE.TorusGeometry(1.05, 0.24, 24, 64), china, 3.75, 2.9, 0),
          mesh(
            lathe(
              [
                [0, 0],
                [2.6, 0.02],
                [4.6, 0.3],
                [5, 0.52],
                [4.95, 0.58],
                [4.5, 0.42],
                [2.5, 0.16],
                [0, 0.14],
              ],
              128,
            ),
            china,
          ),
          mesh(new THREE.CircleGeometry(3.34, 96), ink(p.wood, { span: [0.7, 1.12] }), 0, 4.12, 0, -Math.PI / 2),
          !!say &&
            mesh(
              new THREE.CylinderGeometry(3.6, 3.2, 1.5, 96, 1, true, -0.82, 1.64),
              ink(['#ffffff', '#ffffff'], { map: word(t, say, p.accent, 1600, 420), cut: 0, clear: true }),
              0,
              3.05,
              0,
            ),
        );
      g.scale.setScalar(k);
      g.add(...steam);
      return {
        thing: group(g),
        high: 8,
        wide: 15,
        play: (s) => {
          steam.forEach((m, i) => {
            const w = (s * 0.16 + i / 7) % 1;
            m.position.set(-1 + Math.sin(w * 5 + i) * 0.8 + (i % 3) * 0.8, 4.4 + w * 4, -1.4);
            m.scale.setScalar(0.5 + w * 1.5);
            m.k.value = 0.5 * Math.sin(Math.PI * w);
          });
        },
      };
    }
    case 'bell': {
      const swing = new THREE.Group(),
        rings = wavy(t);
      swing.position.y = 9.4;
      const clapper = group(mesh(tube(0.12, 0.16, 5, 20), t.iron(), 0, -2.9, 0), mesh(ball(0.62, 32), t.iron(), 0, -5.5, 0));
      swing.add(
        mesh(
          lathe([
            [0, -0.4],
            [0.9, -0.5],
            [1.6, -1.1],
            [1.85, -2.4],
            [2.1, -4],
            [2.75, -5.3],
            [3.3, -5.9],
            [3.25, -6.1],
            [2.9, -6],
            [1.6, -3],
            [0, -1.2],
          ]),
          t.brass({ span: [0.15, 0.85] }),
        ),
        mesh(new THREE.TorusGeometry(2.05, 0.09, 12, 96), t.brass(), 0, -3.7, 0, Math.PI / 2),
        mesh(new THREE.TorusGeometry(2.95, 0.11, 12, 96), t.brass(), 0, -5.5, 0, Math.PI / 2),
        clapper,
        mesh(box(3, 0.7, 0.9), t.wood(), 0, 0, 0),
        !say
          ? group()
          : mesh(
              new THREE.CylinderGeometry(1.98, 2.28, 1.2, 96, 1, true, -0.75, 1.5),
              ink(['#ffffff', '#ffffff'], { map: word(t, say, p.ink, 1200, 480), cut: 0, clear: true }),
              0,
              -3,
              0,
            ),
      );
      for (const r of rings) r.position.set(0, 4.4, 0.4);
      const frame = [-4.2, 4.2].flatMap((x) => [mesh(box(0.6, 10.4, 0.7), t.wood(), x, 5.2, -0.4), mesh(box(1.2, 0.5, 1.6), t.iron(), x, 0.25, -0.4)]);
      return {
        thing: group(
          swing,
          ...frame,
          mesh(box(10, 0.7, 0.8), t.wood(), 0, 10.4, -0.4),
          mesh(tube(0.16, 0.16, 8.8, 20), t.iron(), 0, 9.4, 0, 0, 0, Math.PI / 2),
          ...rings,
        ),
        high: 10.8,
        wide: 10,
        play: (s, at, until) => {
          const k = ease(s, at - 0.6, at + 0.8) * (1 - 0.75 * ease(s, until, until + 2.5)),
            w = (s - at) * 3.1;
          swing.rotation.z = Math.sin(w) * 0.42 * k;
          clapper.rotation.z = Math.sin(w - 0.7) * 0.5 * k;
          ringing(rings, s, s > at && s < until + 0.5, 0.8);
        },
      };
    }
    case 'lighthouse': {
      const beam = glow('#fff0c0', [7, 60], 0.75, 'cone'),
        spin = group(beam),
        sun = glow('#fff3cf', 7, 1);
      beam.rotation.z = -Math.PI / 2;
      beam.position.x = 30;
      beam.userData.faces = false;
      spin.position.y = 11.3;
      sun.position.set(0, 11.3, 1.2);
      const bands = [0, 1, 2, 3, 4].map((i) =>
        mesh(
          tube(1.75 - (i + 1) * 0.17, 1.75 - i * 0.17, 2.05, 64),
          i % 2 ? t.red() : ink(['#a98e6a', '#f2e4c4', '#fffaf0'], { span: [0.2, 0.8] }),
          0,
          1.0 + i * 2.05,
          0,
        ),
      );
      return {
        thing: group(
          mesh(
            lathe([
              [0, -0.2],
              [5.4, -0.2],
              [4.6, 0.3],
              [3.4, 0.55],
              [2.5, 0.9],
              [0, 1],
            ]),
            t.iron({ ramp: [0, 0.1, 0, -0.1] }),
          ),
          ...bands,
          mesh(tube(1.5, 1.3, 0.24, 64), t.iron(), 0, 10.3, 0),
          mesh(tube(0.75, 0.75, 1.5, 40), flat('#ffeeb8'), 0, 11.2, 0),
          ...Array.from({ length: 8 }, (_, i) =>
            mesh(tube(0.05, 0.05, 1.6, 8), t.iron(), Math.sin((i * TAU) / 8) * 0.95, 11.2, Math.cos((i * TAU) / 8) * 0.95),
          ),
          mesh(
            lathe([
              [1.15, 0],
              [0.95, 0.3],
              [0.3, 0.9],
              [0.1, 1.4],
              [0, 1.4],
            ]),
            t.red(),
            0,
            12,
            0,
          ),
          !!say &&
            mesh(
              new THREE.CylinderGeometry(1.36, 1.45, 1.4, 64, 1, true, -0.8, 1.6),
              ink(['#ffffff', '#ffffff'], { map: word(t, say, p.ink, 1000, 620), cut: 0, clear: true }),
              0,
              5.15,
              0,
            ),
          spin,
          sun,
        ),
        high: 13.4,
        wide: 8,
        play: (s, at) => {
          const k = ease(s, at - 0.5, at + 0.5);
          // It goes round, and stops with its light on us.
          spin.rotation.y = mix(s * 1.1 + 0.4, at * 1.1 + 0.4 + 0.25, k);
          sun.k.value = mix(0.7 + 0.3 * Math.cos(s * 1.1), 1, k);
          sun.scale.setScalar(mix(1, 1.9, k));
        },
      };
    }
    case 'padlock': {
      const shackle = new THREE.Group(),
        path = new THREE.CurvePath<THREE.Vector3>();
      path.add(new THREE.LineCurve3(new THREE.Vector3(-1.9, 0, 0), new THREE.Vector3(-1.9, 2.4, 0)));
      path.add(
        new THREE.CubicBezierCurve3(
          new THREE.Vector3(-1.9, 2.4, 0),
          new THREE.Vector3(-1.9, 5, 0),
          new THREE.Vector3(1.9, 5, 0),
          new THREE.Vector3(1.9, 2.4, 0),
        ),
      );
      path.add(new THREE.LineCurve3(new THREE.Vector3(1.9, 2.4, 0), new THREE.Vector3(1.9, 0, 0)));
      shackle.add(
        mesh(
          new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 120, 0.46, 28),
          ink([p.iron[1], p.iron[2], '#ffffff'], { span: [0.2, 0.85] }),
        ),
      );
      const body = new THREE.Shape();
      body.moveTo(-2.8, 0.6);
      body.quadraticCurveTo(-3, 0, -2.3, 0);
      body.lineTo(2.3, 0);
      body.quadraticCurveTo(3, 0, 2.8, 0.6);
      body.quadraticCurveTo(3.4, 3.2, 2.9, 5.4);
      body.quadraticCurveTo(2.8, 6, 2.2, 6);
      body.lineTo(-2.2, 6);
      body.quadraticCurveTo(-2.8, 6, -2.9, 5.4);
      body.quadraticCurveTo(-3.4, 3.2, -2.8, 0.6);
      const light = glow(p.gold, 7, 0);
      light.position.set(0, 2.6, 2.4);
      return {
        thing: group(
          mesh(
            new THREE.ExtrudeGeometry(body, { depth: 1.7, bevelEnabled: true, bevelSize: 0.22, bevelThickness: 0.22, bevelSegments: 6, curveSegments: 40 }),
            t.brass({ span: [0.15, 0.95], ramp: [0, 0.03, 0, 0] }),
            0,
            0.2,
            -0.85,
          ),
          shackle,
          mesh(new THREE.TorusGeometry(0.95, 0.14, 16, 64), t.iron(), 0, 2.7, 1.12),
          mesh(tube(0.42, 0.42, 0.1, 40), flat(p.ink), 0, 2.9, 1.12, Math.PI / 2),
          mesh(box(0.36, 1.1, 0.1), flat(p.ink), 0, 2.4, 1.12),
          !!say &&
            card(4.6, 1.2, word(t, say, p.ink, 1000, 260), { cut: 0, clear: true })
              .translateY(4.8)
              .translateZ(1.13),
          light,
        ),
        high: 10.4,
        wide: 6.4,
        yaw: -0.2,
        play: (s, at) => {
          const k = fall(s, at, 0.25);
          shackle.position.set(-1.9, mix(5.4, 6.7, k), 0);
          shackle.rotation.y = -ease(s, at + 0.1, at + 0.7) * 0.9;
          for (const c of shackle.children) c.position.x = 1.9;
          light.k.value = 0.8 * k * (1 - ease(s, at + 0.6, at + 2.2) * 0.6);
        },
      };
    }
    case 'magnet': {
      const arc = new THREE.TorusGeometry(2.7, 1.05, 32, 96, Math.PI),
        legs = [-2.7, 2.7].flatMap((x) => [
          mesh(tube(1.05, 1.05, 3.2, 48), t.red(), x, 5.4, 0),
          mesh(tube(1.06, 1.06, 1.5, 48), ink([p.iron[1], p.iron[2], '#ffffff'], { span: [0.2, 0.8] }), x, 3.1, 0),
        ]),
        bits = Array.from({ length: 46 }, (_, i) => {
          const o = mesh(i % 3 ? box(0.5, 0.12, 0.12) : tube(0.2, 0.2, 0.12, 6), i % 2 ? t.iron() : t.brass());
          o.userData.home = [(lot(i) - 0.5) * 15, 0.1, (lot(i, 1) - 0.5) * 8 + 1];
          o.userData.to = [(i % 2 ? 1 : -1) * 2.7 + (lot(i, 2) - 0.5) * 2, 2.2 - lot(i, 3) * 1.1, (lot(i, 4) - 0.5) * 1.8];
          return o;
        });
      return {
        thing: group(mesh(arc, t.red(), 0, 7, 0), ...legs, ...bits),
        high: 10.8,
        wide: 7.6,
        play: (s, at) => {
          bits.forEach((o, i) => {
            const k = ramp(s, at + lot(i, 5) * 1.1, at + lot(i, 5) * 1.1 + 0.55) ** 2,
              h = o.userData.home,
              q = o.userData.to;
            o.position.set(mix(h[0], q[0], k), mix(h[1], q[1], k), mix(h[2], q[2], k));
            o.rotation.set(lot(i, 6) * 6 + k * 3, lot(i, 7) * 6, k * (lot(i, 8) * 6));
          });
        },
      };
    }
    case 'bottle': {
      const glass = ink([p.body[0], p.body[1], p.body[2]], { span: [0.2, 0.95], rim: '#ffffff', rimly: 0.5 });
      return {
        thing: group(
          mesh(
            lathe([
              [0, 0],
              [2, 0],
              [2.15, 0.25],
              [2.15, 5.4],
              [1.9, 6.4],
              [0.85, 7.7],
              [0.72, 8.2],
              [0.72, 10],
              [0.86, 10.05],
              [0.86, 10.4],
              [0, 10.4],
            ]),
            glass,
          ),
          mesh(tube(0.62, 0.55, 1, 32), t.wood(), 0, 10.8, 0),
          mesh(
            new THREE.CylinderGeometry(2.19, 2.19, 3.5, 96, 1, true, -1.25, 2.5),
            ink(['#c9b48c', '#f7ecd4', '#ffffff'], {
              map: printed(1100, 700, (c, w, h) => {
                c.fillStyle = '#f7ecd4';
                c.fillRect(0, 0, w, h);
                c.strokeStyle = p.accent;
                c.lineWidth = 12;
                c.strokeRect(26, 26, w - 52, h - 52);
                (say ?? '').split('\n').forEach((l, i, a) => {
                  text(c, l, w / 2, h / 2 + 50 + (i - (a.length - 1) / 2) * 190, 170, { font: t.fonts.head, weight: 700, colour: p.ink, max: w - 170 });
                });
              }),
              cut: 0.8,
              span: [0.1, 0.6],
            }),
            0,
            3,
            0,
          ),
        ),
        high: 11.3,
        wide: 4.6,
      };
    }
    case 'horn': {
      const rings = wavy(t),
        head = group(
          mesh(
            lathe([
              [0.45, 0],
              [0.5, 1],
              [0.8, 2.6],
              [1.7, 4.4],
              [3.3, 5.6],
              [3.5, 5.6],
              [1.9, 4.2],
              [0.9, 2.4],
              [0, 0.9],
            ]),
            t.brass({ span: [0.15, 0.9] }),
            0,
            0,
            0,
            Math.PI / 2,
          ),
          mesh(tube(0.95, 0.95, 1.5, 40), t.iron(), 0, 0, -0.5, Math.PI / 2),
          ...rings,
        );
      head.position.set(0, 7.6, -1.6);
      head.rotation.set(-0.1, -0.5, 0);
      for (const r of rings) {
        r.position.set(0, 0, 4.4);
        r.rotation.z = 0;
        r.geometry = new THREE.TorusGeometry((r.geometry as THREE.TorusGeometry).parameters.radius + 1.6, 0.1, 10, 100);
      }
      return {
        thing: group(mesh(tube(0.26, 0.4, 7.4, 28), t.iron(), 0, 3.7, -1.7), mesh(box(2.8, 0.5, 2.8), t.iron(), 0, 0.25, -1.7), head),
        high: 11,
        wide: 8,
        play: (s, at, until) => {
          const on = s > at && s < until;
          head.scale.setScalar(on ? 1 + 0.012 * Math.sin(s * 38) : 1);
          ringing(rings, s, on, 0.9);
        },
      };
    }
    case 'letter': {
      const o = made.envelope({ w: 1, colour: '#efe2c4', inside: p.accent, seal: p.accent }),
        g = grown(o, 6.6);
      if (say)
        g.thing.add(
          card(5.4, 1.5, word(t, say, p.ink, 1200, 333), { cut: 0, clear: true })
            .translateY(1.7)
            .translateZ(new THREE.Box3().setFromObject(g.thing).max.z + 0.03),
        );
      return {
        ...g,
        yaw: -0.18,
        play: (s, at) => {
          o.flap.rotation.x = -ease(s, at, at + 0.9) * 2.6;
        },
      };
    }
    case 'book': {
      const o = made.book({ h: 1, thick: 0.2, colour: p.body[1], title: say, ink: p.ink }),
        g = grown(o, 10);
      return {
        ...g,
        yaw: 0.35,
        play: (s, at) => {
          o.cover.rotation.y = -ease(s, at, at + 1.4) * 1.5;
        },
      };
    }
    case 'stamp': {
      const g = grown(made.stamper({ h: 1, w: 0.8, ink: p.accent, wood: p.wood[1] }), 8.6),
        mark = card(7.6, 3.4, word(t, say ?? '', p.accent, 1100, 490), { cut: 0, clear: true });
      mark.rotation.set(-Math.PI / 2, 0, 0.08);
      mark.position.set(0.2, 0.04, 2.6);
      const sheet = mesh(box(12, 0.05, 9), ink(['#c9b48c', '#f7ecd4', '#ffffff'], { span: [0.4, 1] }), 0, 0, 2.4);
      sheet.rotation.y = 0.08;
      return {
        thing: group(g.thing, sheet, mark),
        high: 10.6,
        wide: 11,
        from: 13,
        play: (s, at) => {
          const down = fall(s, at - 0.25, 0.25),
            up = ease(s, at + 0.35, at + 1.2);
          g.thing.position.set(up * 3.2, mix(3.4, 0.05, down) + up * 3.6, 2.4 - up * 2.4);
          g.thing.rotation.z = -up * 0.25;
          mark.visible = s > at;
        },
      };
    }
    case 'glass': {
      const g = grown(made.lens({ h: 1, metal }), 11);
      return {
        thing: group(
          g.thing,
          !!say &&
            card(4.6, 1.9, word(t, say, p.ink, 900, 370), { cut: 0, clear: true })
              .translateY(7.7)
              .translateZ(0.5),
        ),
        high: 11,
        wide: 7,
        play: (s) => {
          g.thing.rotation.z = Math.sin(s * 0.6) * 0.03;
        },
      };
    }
    case 'key': {
      const g = grown(made.key({ h: 1, metal }), 11);
      return {
        ...g,
        play: (s, at) => {
          g.thing.rotation.y = -0.3 + ease(s, at, at + 0.9) * (Math.PI + 0.1);
        },
      };
    }
    case 'hourglass': {
      const o = made.hourglass({ h: 1, sand: p.gold, wood: p.wood[1] }),
        g = grown(o, 11);
      return { ...g, play: (s, _at, until) => o.run(clamp(0.05 + (s / Math.max(1, until)) * 0.9)) };
    }
    case 'scales': {
      const o = made.scales({ h: 1, metal }),
        g = grown(o, 10);
      // Something light lies on the left, something heavy on the right. An empty balance weighs nothing.
      (o.left as THREE.Object3D).add(mesh(box(0.13, 0.012, 0.17), ink(['#c9b48c', '#f7ecd4', '#ffffff'], { span: [0.3, 0.9] }), 0, 0.02, 0));
      (o.right as THREE.Object3D).add(
        mesh(tube(0.062, 0.075, 0.13, 40), t.red(), 0, 0.075, 0),
        mesh(tube(0.018, 0.026, 0.035, 24), t.red(), 0, 0.155, 0),
        mesh(ball(0.03, 24), t.red(), 0, 0.19, 0),
      );
      return { ...g, play: (s, at) => (o.tip as (k: number) => void)(ease(s, at, at + 1.2) * 0.9 + Math.sin(s * 2) * 0.03) };
    }
    case 'lever': {
      const o = made.lever({ h: 1, colour: p.accent }),
        g = grown(o, 9.6);
      return { ...g, yaw: 0.3, play: (s, at) => (o.throw as (k: number) => void)(fall(s, at, 0.35)) };
    }
    case 'lantern': {
      const o = made.lantern({ h: 1, metal }),
        g = grown(o, 10),
        l = glow('#ffd98a', 15, 0);
      l.position.set(0, 4.6, 2.6);
      g.thing.add(l);
      return {
        ...g,
        play: (s, at) => {
          l.k.value = ease(s, at, at + 0.5) * (0.62 + 0.04 * Math.sin(s * 9));
        },
      };
    }
    case 'coin': {
      const g = grown(made.coin({ r: 0.5, metal: 'gold' }), 9);
      if (say)
        g.thing.add(
          card(6, 3, word(t, say, p.ink, 900, 450), { cut: 0, clear: true })
            .translateY(4.5)
            .translateZ(new THREE.Box3().setFromObject(g.thing).max.z + 0.02),
        );
      return {
        ...g,
        play: (s, at) => {
          g.thing.rotation.y = -(1 - ease(s, at - 1.4, at + 0.4)) * 5.6 + 0.16;
        },
      };
    }
  }
}
void shape;
