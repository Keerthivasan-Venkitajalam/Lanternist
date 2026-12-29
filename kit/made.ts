// Things that are already built, from many parts, so that nobody has to begin with a box. They stand on y = 0. What can move has a name: `clock.hand`, `scales.beam`.
// They are neutral: size, colours, what is printed on them and how worn they are come from the film.
import * as THREE from 'three';
import { surface } from './materials.ts';
import { ball, box, cable, cutout, group, picture, place, ring, rod, sheet, turned, type Draw } from './props.ts';
import { chance, degrees } from './time.ts';

type V3 = [number, number, number];
type Parts = Record<string, THREE.Object3D | THREE.Object3D[] | ((k: number) => void)>;
const made = <P extends Parts>(parts: P, ...all: THREE.Object3D[]) => Object.assign(group(...all), parts);
/** A part that turns around a point of its own. */
const hinge = (at: V3, ...parts: THREE.Object3D[]) => place(group(...parts), at);
let FONT = 'Archivo';
/** The words on these things are set in the headline font of the film. */
export const useFont = (f: string) => {
  FONT = f;
};
const print = (text: string, ink = '#1d1b18', share = 0.4): Draw => {
  return (c, w, h) => {
    c.fillStyle = ink;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const lines = text.split('\n');
    let s = (h * share) / Math.max(1, lines.length * 0.8);
    c.font = `600 ${s}px "${FONT}"`;
    s *= Math.min(1, (w * 0.82) / Math.max(...lines.map((l) => c.measureText(l).width)));
    c.font = `600 ${s}px "${FONT}"`;
    lines.forEach((l, i) => {
      c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * s * 1.15);
    });
  };
};
type Label = string | Draw | undefined;
const drawing = (l: Label): Draw | null => (typeof l === 'string' ? print(l) : (l ?? null));

/** A postage stamp with real perforations. Faces the camera. */
export function stamp(how: { h?: number; w?: number; print?: Label; colour?: string; paper?: string; curl?: number } = {}) {
  const h = how.h ?? 0.3,
    w = how.w ?? h * 0.8,
    n = Math.round(w / (h * 0.075)),
    m = Math.round(h / (h * 0.075)),
    r = h * 0.024,
    shape = new THREE.Shape();
  // Around the edge, with half a hole at every step.
  const side = (from: [number, number], to: [number, number], k: number) => {
    const dx = (to[0] - from[0]) / k,
      dy = (to[1] - from[1]) / k,
      a = Math.atan2(dy, dx),
      long = Math.hypot(dx, dy);
    for (let i = 0; i < k; i++) {
      const x = from[0] + dx * (i + 0.5),
        y = from[1] + dy * (i + 0.5);
      shape.lineTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      for (let j = 1; j <= 8; j++) {
        const b = a + Math.PI - (j / 8) * Math.PI;
        shape.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r);
      }
    }
    void long;
  };
  const X = w / 2,
    Y = h / 2;
  shape.moveTo(-X, -Y);
  side([-X, -Y], [X, -Y], n);
  side([X, -Y], [X, Y], m);
  side([X, Y], [-X, Y], n);
  side([-X, Y], [-X, -Y], m);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: h * 0.008, bevelEnabled: false }), surface('paper', how.paper ?? '#f3ecda'));
  body.castShadow = body.receiveShadow = true;
  const face = how.print,
    field = place(
      sheet(
        w * 0.8,
        h * 0.84,
        (c, W, H) => {
          c.fillStyle = how.colour ?? '#8d2f2b';
          c.fillRect(0, 0, W, H);
          c.strokeStyle = 'rgba(255,250,235,.85)';
          c.lineWidth = W * 0.012;
          c.strokeRect(W * 0.04, W * 0.04, W * 0.92, H - W * 0.08);
          // Engraved lines, as on a real one.
          c.globalAlpha = 0.18;
          c.lineWidth = Math.max(1, W * 0.003);
          for (let y = W * 0.06; y < H - W * 0.06; y += W * 0.011) {
            c.beginPath();
            for (let x = W * 0.06; x <= W * 0.94; x += W * 0.02) c.lineTo(x, y + Math.sin(x * 0.02 + y * 0.05) * W * 0.003);
            c.stroke();
          }
          c.globalAlpha = 1;
          if (typeof face === 'string') print(face, '#fbf4e2', 0.5)(c, W, H);
          else face?.(c, W, H);
        },
        { thick: h * 0.002 },
      ),
      [0, 0, h * 0.0095],
    );
  const g = made({ field }, body, field);
  for (const o of g.children) o.position.y += Y;
  return g;
}
/** An envelope, its back with the flap towards the camera. `flap` turns around the upper edge. */
export function envelope(how: { w?: number; colour?: string; inside?: string; seal?: string } = {}) {
  const w = how.w ?? 0.5,
    h = w * 0.64,
    p = surface('paper', how.colour ?? '#e9e1cf'),
    t = w * 0.004,
    back = place(box(w, h, t, p, t / 3), [0, h / 2, 0]),
    left = place(
      cutout(
        [
          [-w / 2, 0],
          [0, h * 0.52],
          [-w / 2, h],
        ],
        t,
        p,
        false,
        t / 4,
      ),
      [0, 0, t * 1.4],
    ),
    right = place(
      cutout(
        [
          [w / 2, 0],
          [w / 2, h],
          [0, h * 0.52],
        ],
        t,
        p,
        false,
        t / 4,
      ),
      [0, 0, t * 1.4],
    ),
    foot = place(
      cutout(
        [
          [-w / 2, 0],
          [w / 2, 0],
          [w * 0.04, h * 0.6],
          [-w * 0.04, h * 0.6],
        ],
        t,
        p,
        false,
        t / 4,
      ),
      [0, 0, t * 2.8],
    ),
    flap = hinge(
      [0, h, t * 4],
      cutout(
        [
          [-w / 2, 0],
          [-w * 0.05, -h * 0.58],
          [w * 0.05, -h * 0.58],
          [w / 2, 0],
        ],
        t,
        p,
        false,
        t / 4,
      ),
    ),
    lining = place(box(w * 0.94, h * 0.9, t * 0.4, surface('paper', how.inside ?? '#7d8b96'), 0), [0, h / 2, t * 0.75]);
  if (how.seal)
    flap.add(
      place(
        turned(
          [
            [0, 0],
            [w * 0.05, 0],
            [w * 0.056, w * 0.008],
            [w * 0.04, w * 0.014],
            [w * 0.034, w * 0.01],
            [0, w * 0.01],
          ],
          surface('wax', how.seal),
        ),
        [0, -h * 0.5, t * 0.6],
        [90, 0, 0],
      ),
    );
  return made({ flap }, back, lining, left, right, foot, flap);
}
/** A book that stands, its cover towards the camera. `cover` opens around the spine. */
export function book(how: { h?: number; thick?: number; colour?: string; title?: Label; ink?: string; marker?: string } = {}) {
  const h = how.h ?? 0.4,
    w = h * 0.7,
    d = how.thick ?? h * 0.14,
    c = surface('cloth', how.colour ?? '#33475b'),
    b = h * 0.012,
    pages = place(box(w * 0.96, h * 0.95, d - b * 2, surface('paper', '#efe6d2'), 0.001), [w * 0.0, h / 2, 0]),
    leaves = Array.from({ length: 9 }, (_, i) =>
      place(box(w * 0.962, h * 0.951, b * 0.08, surface('paper', i % 2 ? '#d8cdb4' : '#e6dcc6'), 0), [w * 0.001, h / 2, (i / 8 - 0.5) * (d - b * 3)]),
    ),
    back = place(box(w, h, b, c, b / 3), [0, h / 2, -d / 2 + b / 2]),
    spine = place(rod(d / 2, h, c), [-w / 2, h / 2, 0]),
    bands = [0.14, 0.86].map((k) => place(ring(d / 2, b * 0.35, c), [-w / 2, h * k, 0], [90, 0, 0])),
    front = place(box(w, h, b, c, b / 3), [w / 2, h / 2, 0]),
    cover = hinge([-w / 2, 0, d / 2 - b / 2], front);
  if (how.title)
    cover.add(
      place(
        sheet(w * 0.62, h * 0.26, typeof how.title === 'string' ? print(how.title, how.ink ?? '#2a251e') : how.title, { thick: b * 0.2, colour: '#eadfc6' }),
        [w / 2, h * 0.66, b * 0.62],
      ),
    );
  const extra = how.marker ? [place(box(w * 0.05, h * 0.2, b * 0.2, surface('cloth', how.marker), 0), [w * 0.2, -h * 0.02, 0], [6, 0, 4])] : [];
  return made({ cover }, pages, ...leaves, back, spine, ...bands, cover, ...extra.map((o) => place(group(o), [0, h * 0.02, 0])));
}
/** A chest of small drawers, as in a pharmacy. `drawers[i].position.z` pulls one out, `drawers` go row by row from the top. */
export function cabinet(how: { columns?: number; rows?: number; w?: number; labels?: string[]; wood?: string; metal?: string } = {}) {
  const cols = how.columns ?? 4,
    rows = how.rows ?? 3,
    w = how.w ?? 1.2,
    u = w / cols,
    v = u * 0.62,
    h = v * rows,
    d = u * 1.1,
    t = u * 0.06,
    wood = surface('wood', how.wood ?? '#7a5133'),
    dark = surface('wood', '#2a1c12'),
    brass = surface('brass', how.metal),
    frame = [
      place(box(w + t * 2, t, d + t, wood, t / 4), [0, h + t * 1.5, t / 2]),
      place(box(w + t * 3, t * 1.4, d + t * 1.6, wood, t / 4), [0, t * 0.7, t / 2]),
      ...[-1, 1].map((s) => place(box(t, h, d, wood, t / 5), [s * (w / 2 + t / 2), h / 2 + t, 0])),
      place(box(w, h, t / 3, dark, 0), [0, h / 2 + t, -d / 2]),
    ],
    drawers = Array.from({ length: cols * rows }, (_, i) => {
      const x = ((i % cols) + 0.5) * u - w / 2,
        y = h - (Math.floor(i / cols) + 0.5) * v + t,
        g = group(
          box(u * 0.95, v * 0.92, t * 0.7, surface('wood', new THREE.Color(how.wood ?? '#7a5133').offsetHSL(0, 0, (chance(i) - 0.5) * 0.05).getStyle()), t / 6),
          place(box(u * 0.88, v * 0.8, t * 0.2, dark, 0), [0, -v * 0.02, -d * 0.86]),
          place(box(u * 0.88, t * 0.3, d * 0.86, wood, 0), [0, -v * 0.4, -d * 0.43]),
          ...[-1, 1].map((s) => place(box(t * 0.3, v * 0.74, d * 0.86, wood, 0), [s * u * 0.43, -v * 0.05, -d * 0.43])),
          place(
            turned(
              [
                [0, 0],
                [u * 0.02, 0],
                [u * 0.018, u * 0.03],
                [u * 0.04, u * 0.05],
                [u * 0.036, u * 0.066],
                [0, u * 0.07],
              ],
              brass,
            ),
            [0, -v * 0.2, t * 0.35],
            [90, 0, 0],
          ),
        );
      const label = how.labels?.[i];
      if (label)
        g.add(
          place(box(u * 0.56, v * 0.3, t * 0.12, brass, t * 0.05), [0, v * 0.18, t * 0.38]),
          place(sheet(u * 0.5, v * 0.23, print(label, '#1d1b18', 0.62), { thick: t * 0.05 }), [0, v * 0.18, t * 0.47]),
        );
      return place(group(place(g, [0, 0, 0])), [x, y, d / 2]);
    });
  return made({ drawers }, ...frame, ...drawers);
}
/** A glass jar with a lid. Put things into `jar.inside`. */
export function jar(how: { h?: number; lid?: 'cork' | 'metal' | 'none'; label?: Label; tint?: string } = {}) {
  const h = how.h ?? 0.4,
    r = h * 0.3,
    glass = place(
      turned(
        [
          [0, 0.008 * h],
          [r * 0.92, 0.008 * h],
          [r, 0.05 * h],
          [r, 0.7 * h],
          [r * 0.9, 0.8 * h],
          [r * 0.72, 0.85 * h],
          [r * 0.72, 0.93 * h],
          [r * 0.78, 0.94 * h],
        ],
        surface('glass', how.tint),
      ),
      [0, 0, 0],
    ),
    inside = group(),
    lid =
      how.lid === 'none'
        ? group()
        : how.lid === 'metal'
          ? place(
              turned(
                [
                  [0, 0.1 * h],
                  [r * 0.8, 0.1 * h],
                  [r * 0.84, 0.09 * h],
                  [r * 0.84, 0],
                ],
                surface('steel'),
              ),
              [0, 0.87 * h, 0],
            )
          : place(rod(r * 0.68, h * 0.13, surface('wood', '#b98d5b'), r * 0.76), [0, 0.95 * h, 0]),
    parts: THREE.Object3D[] = [glass, inside, lid];
  if (how.label) {
    const wide = 1.3,
      m = surface('paper', '#ffffff', { bump: 0.15 }),
      draw = drawing(how.label)!;
    m.map = picture(wide, 0.87, (c, W, H) => {
      c.fillStyle = '#f1e9d6';
      c.fillRect(0, 0, W, H);
      draw(c, W, H);
    });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, h * 0.26, 48, 1, true, -wide / 2, wide), m);
    p.castShadow = p.receiveShadow = true;
    parts.push(place(p, [0, h * 0.38, 0]));
  }
  return made({ lid, inside }, ...parts);
}
/** A desk lamp. `head` turns, `glow(k)` lights its bulb. Add kit.lamp at `[0.29 h, 0.85 h, 0]` for the light itself. */
export function lamp(how: { h?: number; colour?: string; metal?: 'brass' | 'steel' | 'copper' } = {}) {
  const h = how.h ?? 0.6,
    m = surface(how.metal ?? 'brass'),
    c = surface('lacquer', how.colour ?? '#1f4d3f'),
    foot = turned(
      [
        [0, 0],
        [h * 0.19, 0],
        [h * 0.2, h * 0.02],
        [h * 0.17, h * 0.045],
        [h * 0.05, h * 0.06],
        [h * 0.028, h * 0.1],
        [0, h * 0.1],
      ],
      c,
    ),
    arm = cable(
      [
        [0, h * 0.08, 0],
        [0, h * 0.6, 0],
        [h * 0.04, h * 0.9, 0],
        [h * 0.17, h * 0.99, 0],
        [h * 0.28, h * 0.94, 0],
      ],
      h * 0.014,
      m,
    ),
    joints = [place(ball(h * 0.026, m), [0, h * 0.1, 0]), place(ball(h * 0.024, m), [h * 0.28, h * 0.94, 0])],
    shade = turned(
      [
        [h * 0.03, 0],
        [h * 0.05, -h * 0.03],
        [h * 0.09, -h * 0.07],
        [h * 0.17, -h * 0.17],
        [h * 0.175, -h * 0.176],
      ],
      c,
    ),
    bulb = place(ball(h * 0.045, new THREE.MeshBasicMaterial({ color: '#fff0cf' })), [0, -h * 0.1, 0]),
    head = hinge([h * 0.28, h * 0.94, 0], shade, bulb, place(rod(h * 0.03, h * 0.04, m), [0, 0, 0]));
  const glow = (k: number) => {
    ((bulb as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set('#fff0cf').multiplyScalar(0.25 + 3 * k);
  };
  return made({ head, glow }, foot, arm, ...joints, head);
}
/** Scales with two pans. `tip(k)` from -1 (left down) to 1 (right down). `left` and `right` are the pans: add things to them. */
export function scales(how: { h?: number; metal?: 'brass' | 'steel' | 'copper' | 'iron'; base?: string } = {}) {
  const h = how.h ?? 0.8,
    m = surface(how.metal ?? 'brass'),
    wide = h * 0.46,
    foot = group(
      place(box(h * 0.6, h * 0.05, h * 0.3, surface('wood', how.base ?? '#4a2f1d'), h * 0.01), [0, h * 0.025, 0]),
      place(
        turned(
          [
            [h * 0.09, 0],
            [h * 0.07, h * 0.03],
            [h * 0.025, h * 0.06],
            [h * 0.02, h * 0.3],
            [h * 0.03, h * 0.33],
            [h * 0.018, h * 0.36],
            [h * 0.015, h * 0.86],
            [0, h * 0.88],
          ],
          m,
        ),
        [0, h * 0.05, 0],
      ),
    ),
    beam = hinge(
      [0, h * 0.86, 0],
      cutout(
        [
          [-wide, -h * 0.006],
          [-wide * 0.5, -h * 0.012],
          [0, -h * 0.03],
          [wide * 0.5, -h * 0.012],
          [wide, -h * 0.006],
          [wide, h * 0.008],
          [wide * 0.4, h * 0.016],
          [0, h * 0.03],
          [-wide * 0.4, h * 0.016],
          [-wide, h * 0.008],
        ],
        h * 0.018,
        m,
        false,
        h * 0.003,
      ),
      place(rod(h * 0.014, h * 0.06, m), [0, 0, 0], [90, 0, 0]),
      place(rod(h * 0.003, h * 0.24, surface('steel'), h * 0.001), [0, -h * 0.14, h * 0.02]),
      place(ball(h * 0.02, m), [0, h * 0.045, 0]),
    ),
    pan = () => {
      const r = h * 0.17,
        deep = h * 0.5;
      return group(
        place(
          turned(
            [
              [0, 0],
              [r * 0.6, h * 0.004],
              [r * 0.93, h * 0.025],
              [r, h * 0.04],
            ],
            m,
          ),
          [0, -deep, 0],
        ),
        ...[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2 + 0.5;
          return cable(
            [
              [0, 0, 0],
              [Math.cos(a) * r * 0.97, -deep + h * 0.04, Math.sin(a) * r * 0.97],
            ],
            h * 0.0028,
            m,
          );
        }),
      );
    },
    hang = [-1, 1].map((s) => place(pan(), [s * wide, h * 0.86, 0])),
    dish = hang.map((p) => {
      const g = place(group(), [0, -h * 0.495, 0]);
      p.add(g);
      return g;
    }),
    tip = (k: number) => {
      const a = degrees(-13 * Math.max(-1.2, Math.min(1.2, k)));
      beam.rotation.z = a;
      hang.forEach((p, i) => {
        const s = i ? 1 : -1;
        p.position.set(Math.cos(a) * s * wide, h * 0.86 + Math.sin(a) * s * wide, 0);
      });
    };
  return made({ beam, left: dish[0]!, right: dish[1]!, tip }, foot, beam, ...hang);
}
/** A coin, facing the camera. */
export function coin(how: { r?: number; metal?: 'gold' | 'copper' | 'steel' | 'brass'; print?: Label } = {}) {
  const r = how.r ?? 0.1,
    m = surface(how.metal ?? 'gold'),
    t = r * 0.14,
    n = 90,
    edge = cutout(
      Array.from({ length: n * 2 }, (_, i): [number, number] => {
        const a = (i / n) * Math.PI,
          q = r * (i % 2 ? 0.985 : 1);
        return [Math.cos(a) * q, Math.sin(a) * q];
      }),
      t,
      m,
      false,
      t * 0.12,
    ),
    parts: THREE.Object3D[] = [edge, place(ring(r * 0.88, t * 0.16, m), [0, 0, t * 0.5]), place(ring(r * 0.88, t * 0.16, m), [0, 0, -t * 0.5])];
  if (how.print) {
    const face = surface(how.metal ?? 'gold', '#3b2a0d', { rough: 0.7 });
    face.map = picture(1, 1, (c, W, H) => (typeof how.print === 'string' ? print(how.print, '#ffffff', 0.62) : (how.print as Draw))(c, W, H));
    face.transparent = true;
    face.depthWrite = false;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.2, r * 1.2), face);
    o.receiveShadow = true;
    parts.push(place(o, [0, 0, t * 0.53]));
  }
  const g = group(...parts);
  g.position.y = r;
  return made({}, g);
}
/** A pencil that lies along x, its point to the left. */
export function pencil(how: { long?: number; colour?: string; lead?: string } = {}) {
  const l = how.long ?? 0.5,
    r = l * 0.022,
    wood = surface('wood', '#dcb98a'),
    six = (a: number, long: number, m: THREE.Material) => {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(a, r, long, 6), m);
      o.castShadow = o.receiveShadow = true;
      return o;
    },
    body = place(six(r, l * 0.76, surface('lacquer', how.colour ?? '#c9992b')), [l * 0.05, r, 0], [0, 0, 90]),
    tip = place(rod(r * 0.98, l * 0.09, wood, r * 0.28), [-l * 0.375, r, 0], [0, 0, 90]),
    lead = place(rod(r * 0.28, l * 0.03, surface('rubber', how.lead ?? '#22201e'), r * 0.05), [-l * 0.435, r, 0], [0, 0, 90]),
    band = place(rod(r * 1.05, l * 0.05, surface('brass')), [l * 0.455, r, 0], [0, 0, 90]),
    rubber = place(rod(r * 0.98, l * 0.045, surface('rubber', '#c77b72')), [l * 0.5, r, 0], [0, 0, 90]);
  return made({}, body, tip, lead, band, rubber);
}
/** A clock for the wall or the table. `time(hours)` turns the hands. */
export function clock(how: { r?: number; colour?: string; face?: string; ink?: string; hand?: string } = {}) {
  const r = how.r ?? 0.3,
    ink = how.ink ?? '#1c1a17',
    rim = place(
      turned(
        [
          [r * 0.96, -r * 0.1],
          [r * 1.08, -r * 0.08],
          [r * 1.1, 0],
          [r * 1.06, r * 0.08],
          [r * 0.98, r * 0.07],
          [r * 0.95, 0],
        ],
        surface('lacquer', how.colour ?? '#27373a'),
      ),
      [0, 0, 0],
      [90, 0, 0],
    ),
    back = place(rod(r * 0.98, r * 0.06, surface('iron')), [0, 0, -r * 0.06], [90, 0, 0]),
    dial = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, 96), surface('paper', '#ffffff', { bump: 0.1 }));
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d')!;
  x.fillStyle = how.face ?? '#f1ead9';
  x.fillRect(0, 0, 1024, 1024);
  x.fillStyle = ink;
  for (let i = 0; i < 60; i++) {
    x.save();
    x.translate(512, 512);
    x.rotate((i / 60) * Math.PI * 2);
    x.fillRect(i % 5 ? -2 : -8, -480, i % 5 ? 4 : 16, i % 5 ? 26 : 70);
    x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  (dial.material as THREE.MeshPhysicalMaterial).map = t;
  dial.receiveShadow = true;
  const arm = (long: number, wide: number, z: number, colour = ink) =>
      hinge(
        [0, 0, z],
        cutout(
          [
            [-wide, -long * 0.18],
            [wide, -long * 0.18],
            [wide * 0.6, long],
            [-wide * 0.6, long],
          ],
          r * 0.012,
          surface('lacquer', colour),
          false,
          r * 0.002,
        ),
      ),
    hour = arm(r * 0.5, r * 0.036, r * 0.025),
    hand = arm(r * 0.78, r * 0.026, r * 0.045, how.hand),
    pin = place(rod(r * 0.04, r * 0.06, surface('brass')), [0, 0, r * 0.045], [90, 0, 0]),
    all = place(group(rim, back, dial, hour, hand, pin), [0, r * 1.1, 0]);
  return made(
    {
      hour,
      hand,
      time: (h: number) => {
        hour.rotation.z = (-h / 12) * Math.PI * 2;
        hand.rotation.z = -(h % 1) * Math.PI * 2;
      },
    },
    all,
  );
}
/** A luggage tag with a string, hanging from y = 0 downwards. */
export function tag(how: { w?: number; print?: Label; colour?: string; string?: string } = {}) {
  const w = how.w ?? 0.2,
    h = w * 1.9,
    t = w * 0.02,
    string = how.string ?? '#c8b48c',
    s = new THREE.Shape(
      [
        [-w / 2, -h],
        [w / 2, -h],
        [w / 2, -w * 0.25],
        [w * 0.28, 0],
        [-w * 0.28, 0],
        [-w / 2, -w * 0.25],
      ].map(([a, b]) => new THREE.Vector2(a, b)),
    );
  s.holes.push(new THREE.Path().absarc(0, -w * 0.22, w * 0.07, 0, Math.PI * 2, true));
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 32 }), surface('card', how.colour ?? '#dcc79c'));
  body.castShadow = body.receiveShadow = true;
  const parts: THREE.Object3D[] = [
    body,
    place(ring(w * 0.095, t * 0.6, surface('brass')), [0, -w * 0.22, t]),
    cable(
      [
        [0, -w * 0.2, t * 2],
        [w * 0.03, 0, t * 1.5],
        [-w * 0.02, w * 0.5, 0],
        [0, w, 0],
      ],
      w * 0.01,
      surface('cloth', string),
    ),
    cable(
      [
        [0, -w * 0.2, -t],
        [-w * 0.05, 0, 0],
        [w * 0.03, w * 0.5, 0],
        [0, w, 0],
      ],
      w * 0.01,
      surface('cloth', string),
    ),
  ];
  if (how.print)
    parts.push(
      place(sheet(w * 0.86, h * 0.62, drawing(how.print), { thick: t * 0.1, kind: 'card', colour: how.colour ?? '#dcc79c' }), [0, -h * 0.62, t * 1.08]),
    );
  return made({}, ...parts);
}
/** A wooden crate made of slats. `lid` lifts. */
export function crate(how: { w?: number; h?: number; d?: number; wood?: string; print?: Label } = {}) {
  const w = how.w ?? 0.6,
    h = how.h ?? w * 0.6,
    d = how.d ?? w * 0.7,
    t = w * 0.03,
    plank = (i: number, a: number, b: number, c: number) =>
      box(a, b, c, surface('wood', new THREE.Color(how.wood ?? '#b08a5c').offsetHSL(0, 0, (chance(i, 4) - 0.5) * 0.1).getStyle()), t * 0.2),
    parts: THREE.Object3D[] = [place(box(w * 0.97, t, d * 0.97, surface('wood', how.wood ?? '#8f6d45'), 0), [0, t / 2, 0])],
    rows = 4,
    v = h / rows;
  for (let i = 0; i < rows; i++) {
    const y = (i + 0.5) * v;
    for (const s of [-1, 1])
      parts.push(
        place(plank(i * 4 + s, w, v * 0.9, t), [0, y, s * (d / 2 - t / 2)], [0, 0, (chance(i, s + 9) - 0.5) * 0.7]),
        place(plank(i * 4 + s + 50, t, v * 0.9, d - t * 2), [s * (w / 2 - t / 2), y, 0]),
      );
  }
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      parts.push(place(plank(a + b * 3, t * 2.6, h, t), [a * (w / 2 - t * 1.3), h / 2, b * (d / 2 + t / 2)]));
      for (let i = 0; i < rows; i++)
        parts.push(place(rod(t * 0.2, t * 0.2, surface('iron')), [a * (w / 2 - t * 1.3), (i + 0.5) * v, b * (d / 2 + t)], [90, 0, 0]));
    }
  if (how.print) parts.push(place(sheet(w * 0.5, h * 0.42, drawing(how.print), { thick: t * 0.06 }), [0, h * 0.5, d / 2 + t * 0.1]));
  const lid = place(
    group(
      ...[0, 1, 2, 3].map((i) => place(plank(i + 80, w * 1.02, t, (d / 4) * 0.93), [0, t / 2, (i - 1.5) * (d / 4)])),
      ...[-1, 1].map((s) => place(plank(s + 90, t * 2.6, t, d), [s * w * 0.36, t * 1.5, 0])),
    ),
    [0, h, 0],
  );
  return made({ lid }, ...parts, lid);
}
/** A rubber stamp with a turned handle. Its rubber is at y = 0. */
export function stamper(how: { h?: number; w?: number; wood?: string; ink?: string } = {}) {
  const h = how.h ?? 0.4,
    w = how.w ?? h * 0.7;
  return made(
    {},
    place(box(w, h * 0.04, w * 0.6, surface('rubber', how.ink ?? '#8e2a26'), h * 0.008), [0, h * 0.02, 0]),
    place(box(w * 1.04, h * 0.14, w * 0.64, surface('wood', how.wood ?? '#8a5a34'), h * 0.02), [0, h * 0.11, 0]),
    place(rod(h * 0.05, h * 0.05, surface('brass')), [0, h * 0.2, 0]),
    place(
      turned(
        [
          [h * 0.045, 0],
          [h * 0.06, h * 0.05],
          [h * 0.05, h * 0.16],
          [h * 0.055, h * 0.3],
          [h * 0.12, h * 0.48],
          [h * 0.13, h * 0.58],
          [h * 0.09, h * 0.67],
          [0, h * 0.7],
        ],
        surface('lacquer', how.wood ?? '#5a2f1c'),
      ),
      [0, h * 0.2, 0],
    ),
  );
}
/** A key that lies flat towards the camera, standing on its tip. */
export function key(how: { h?: number; metal?: 'brass' | 'iron' | 'steel' | 'gold'; teeth?: number[] } = {}) {
  const h = how.h ?? 0.4,
    m = surface(how.metal ?? 'brass'),
    r = h * 0.035,
    teeth = how.teeth ?? [1, 0.5, 0.8];
  return made(
    {},
    place(rod(r, h * 0.68, m), [0, h * 0.34, 0]),
    ...[0.62, 0.66].map((y) => place(ring(r * 1.1, r * 0.4, m), [0, h * y, 0], [90, 0, 0])),
    ...[
      [-0.075, 0.76],
      [0.075, 0.76],
      [0, 0.88],
    ].map(([x, y]) => place(ring(h * 0.075, h * 0.02, m), [h * x!, h * y!, 0])),
    ...teeth.map((k, i) => place(box(h * 0.13 * k, h * 0.05, r * 1.1, m, r * 0.15), [h * 0.065 * k + r * 0.5, h * (0.05 + i * 0.065), 0])),
  );
}
/** An hourglass. `run(k)` from 0 (all above) to 1 (all below). */
export function hourglass(how: { h?: number; sand?: string; wood?: string } = {}) {
  const h = how.h ?? 0.5,
    R = h * 0.2,
    wood = surface('wood', how.wood ?? '#6b4226'),
    sand = surface('plaster', how.sand ?? '#d8b26a'),
    plate = (y: number) =>
      place(
        turned(
          [
            [0, 0],
            [R * 1.35, 0],
            [R * 1.42, h * 0.02],
            [R * 1.35, h * 0.04],
            [0, h * 0.045],
          ],
          wood,
        ),
        [0, y, 0],
      ),
    g0 = h * 0.045,
    H = h * 0.91,
    glass = place(
      turned(
        [
          [R * 0.9, 0],
          [R, H * 0.1],
          [R * 0.95, H * 0.25],
          [R * 0.45, H * 0.42],
          [R * 0.1, H * 0.5],
          [R * 0.45, H * 0.58],
          [R * 0.95, H * 0.75],
          [R, H * 0.9],
          [R * 0.9, H],
        ],
        surface('glass'),
      ),
      [0, g0, 0],
    ),
    top = place(
      turned(
        [
          [0, 0],
          [R * 0.4, H * 0.07],
          [R * 0.86, H * 0.22],
          [R * 0.9, H * 0.3],
          [0, H * 0.29],
        ],
        sand,
      ),
      [0, g0 + H * 0.51, 0],
    ),
    low = place(
      turned(
        [
          [R * 0.88, 0],
          [R * 0.86, H * 0.06],
          [R * 0.4, H * 0.2],
          [0, H * 0.27],
        ],
        sand,
      ),
      [0, g0 + H * 0.01, 0],
    ),
    stream = place(rod(R * 0.035, H * 0.48, sand), [0, g0 + H * 0.26, 0]),
    posts = [0, 1, 2].map((i) =>
      place(
        turned(
          [
            [R * 0.08, 0],
            [R * 0.13, H * 0.12],
            [R * 0.07, H * 0.3],
            [R * 0.12, H * 0.5],
            [R * 0.07, H * 0.7],
            [R * 0.13, H * 0.88],
            [R * 0.08, H],
          ],
          wood,
        ),
        [Math.cos(i * 2.094 + 0.5) * R * 1.2, g0, Math.sin(i * 2.094 + 0.5) * R * 1.2],
      ),
    ),
    run = (k: number) => {
      const a = Math.cbrt(Math.max(0.0001, 1 - k)),
        b = Math.cbrt(Math.max(0.0001, k));
      top.scale.set(a, a, a);
      low.scale.set(Math.min(1, 0.35 + b * 0.65), b, Math.min(1, 0.35 + b * 0.65));
      top.visible = k < 0.999;
      low.visible = k > 0.001;
      stream.visible = k > 0.001 && k < 0.999;
    };
  run(0);
  return made({ top, low, stream, run }, plate(0), plate(h * 0.955), glass, top, low, stream, ...posts);
}
/** A dial with a needle. `needle(k)` from 0 (left) to 1 (right). */
export function gauge(
  how: { r?: number; label?: string; marks?: string[]; danger?: number; metal?: 'brass' | 'steel' | 'copper'; ink?: string; red?: string } = {},
) {
  const r = how.r ?? 0.3,
    m = surface(how.metal ?? 'brass'),
    face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 96), surface('paper', '#fff', { bump: 0.1 })),
    c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d')!,
    ink = how.ink ?? '#1c1a17',
    angle = (k: number) => Math.PI * (0.8 + 1.4 * k);
  x.fillStyle = '#f2ecdc';
  x.fillRect(0, 0, 1024, 1024);
  if (how.danger !== undefined) {
    x.strokeStyle = how.red ?? '#c0392b';
    x.lineWidth = 46;
    x.beginPath();
    x.arc(512, 512, 410, angle(how.danger), angle(1));
    x.stroke();
  }
  x.strokeStyle = x.fillStyle = ink;
  for (let i = 0; i <= 50; i++) {
    const a = angle(i / 50),
      q = i % 5 ? 420 : 385;
    x.lineWidth = i % 5 ? 4 : 10;
    x.beginPath();
    x.moveTo(512 + Math.cos(a) * 455, 512 + Math.sin(a) * 455);
    x.lineTo(512 + Math.cos(a) * q, 512 + Math.sin(a) * q);
    x.stroke();
  }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `600 66px "${FONT}"`;
  how.marks?.forEach((l, i, all) => {
    const a = angle(all.length > 1 ? i / (all.length - 1) : 0.5);
    x.fillText(l, 512 + Math.cos(a) * 310, 512 + Math.sin(a) * 310);
  });
  if (how.label) {
    x.font = `600 72px "${FONT}"`;
    x.fillText(how.label, 512, 760, 520);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  (face.material as THREE.MeshPhysicalMaterial).map = t;
  face.receiveShadow = true;
  const hand = hinge(
      [0, 0, r * 0.05],
      cutout(
        [
          [-r * 0.03, -r * 0.2],
          [r * 0.03, -r * 0.2],
          [r * 0.008, r * 0.78],
          [-r * 0.008, r * 0.78],
        ],
        r * 0.012,
        surface('lacquer', how.red ?? '#c0392b'),
        false,
        r * 0.002,
      ),
    ),
    needle = (k: number) => {
      hand.rotation.z = -angle(k) - Math.PI / 2;
    };
  needle(0);
  return made(
    { hand, needle },
    place(
      group(
        place(
          turned(
            [
              [r * 0.94, -r * 0.14],
              [r * 1.05, -r * 0.13],
              [r * 1.09, 0],
              [r * 1.04, r * 0.09],
              [r * 0.95, r * 0.06],
            ],
            m,
          ),
          [0, 0, 0],
          [90, 0, 0],
        ),
        place(rod(r, r * 0.08, m), [0, 0, -r * 0.09], [90, 0, 0]),
        face,
        hand,
        place(rod(r * 0.07, r * 0.08, m), [0, 0, r * 0.05], [90, 0, 0]),
        ...[0, 1, 2, 3].map((i) =>
          place(
            rod(r * 0.03, r * 0.03, surface('steel')),
            [Math.cos(i * 1.571 + 0.785) * r * 1.03, Math.sin(i * 1.571 + 0.785) * r * 1.03, r * 0.08],
            [90, 0, 0],
          ),
        ),
      ),
      [0, r * 1.09, 0],
    ),
  );
}
/** A magnifying glass that lies in the picture plane, its handle downwards. */
export function lens(how: { h?: number; metal?: 'brass' | 'steel'; wood?: string } = {}) {
  const h = how.h ?? 0.5,
    r = h * 0.26;
  return made(
    {},
    place(
      turned(
        [
          [0, 0],
          [h * 0.024, h * 0.005],
          [h * 0.03, h * 0.08],
          [h * 0.02, h * 0.2],
          [h * 0.028, h * 0.33],
          [h * 0.02, h * 0.38],
        ],
        surface('lacquer', how.wood ?? '#3a2116'),
      ),
      [0, 0, 0],
    ),
    place(rod(h * 0.018, h * 0.08, surface(how.metal ?? 'brass')), [0, h * 0.42, 0]),
    place(ring(r, h * 0.016, surface(how.metal ?? 'brass')), [0, h * 0.46 + r, 0]),
    place(rod(r * 0.98, h * 0.012, surface('glass')), [0, h * 0.46 + r, 0], [90, 0, 0]),
  );
}
/** A paper roll that prints downwards. `out(k)` pulls the strip, 0 to 1; what is on it is drawn by you. */
export function roll(how: { w?: number; long?: number; print: Draw; colour?: string; metal?: 'steel' | 'brass' | 'iron' }) {
  const w = how.w ?? 0.3,
    long = how.long ?? 1.2,
    m = surface(how.metal ?? 'steel'),
    y = long * 1.02,
    strip = sheet(w, long, how.print, { colour: how.colour ?? '#f4efe3', thick: w * 0.004, px: 1200 }),
    hold = place(group(place(strip, [0, -long / 2, 0])), [0, y, w * 0.22]),
    clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), y);
  strip.traverse((o) => {
    const q = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (q) {
      q.clippingPlanes = [clip];
      q.clipShadows = true;
    }
  });
  return made(
    {
      strip: hold,
      out: (k: number) => {
        hold.position.y = y + long * (1 - Math.max(0.02, k));
      },
    },
    hold,
    place(rod(w * 0.2, w * 0.98, surface('paper', how.colour ?? '#efe9da')), [0, y + w * 0.14, 0], [0, 0, 90]),
    place(rod(w * 0.05, w * 1.2, m), [0, y + w * 0.14, 0], [0, 0, 90]),
    place(box(w * 1.16, w * 0.05, w * 0.08, m, w * 0.01), [0, y, w * 0.24]),
    ...[-1, 1].map((s) => place(box(w * 0.05, w * 0.5, w * 0.6, m, w * 0.012), [s * w * 0.6, y + w * 0.1, 0])),
  );
}
/** A lever switch on a plate. `throw(k)`: 0 is down, 1 is up. */
export function lever(how: { h?: number; colour?: string; plate?: string; labels?: [string, string] } = {}) {
  const h = how.h ?? 0.4,
    steel = surface('steel'),
    arm = hinge(
      [0, h * 0.5, h * 0.08],
      place(rod(h * 0.022, h * 0.36, steel), [0, h * 0.18, 0]),
      place(
        turned(
          [
            [0, 0],
            [h * 0.04, h * 0.01],
            [h * 0.05, h * 0.07],
            [h * 0.035, h * 0.14],
            [0, h * 0.15],
          ],
          surface('lacquer', how.colour ?? '#b3322b'),
        ),
        [0, h * 0.34, 0],
      ),
      place(rod(h * 0.045, h * 0.1, steel), [0, 0, 0], [0, 0, 90]),
    ),
    parts: THREE.Object3D[] = [
      place(box(h * 0.5, h, h * 0.05, surface('iron', how.plate ?? '#2e3334'), h * 0.02), [0, h / 2, 0]),
      place(box(h * 0.1, h * 0.7, h * 0.03, surface('rubber', '#0d0e0e'), h * 0.01), [0, h / 2, h * 0.02]),
      ...[
        [-1, 0.06],
        [1, 0.06],
        [-1, 0.94],
        [1, 0.94],
      ].map(([a, b]) => place(rod(h * 0.018, h * 0.014, steel), [a! * h * 0.2, b! * h, h * 0.03], [90, 0, 0])),
      arm,
    ];
  how.labels?.forEach((l, i) => {
    parts.push(place(sheet(h * 0.14, h * 0.07, print(l, '#1a1a18', 0.7), { thick: h * 0.004 }), [h * 0.165, h * (i ? 0.78 : 0.22), h * 0.03]));
  });
  const set = (k: number) => {
    arm.rotation.x = degrees(140 - 100 * k);
  };
  set(0);
  return made({ arm, throw: set }, ...parts);
}
/** A hanging lantern. `glow(k)` lights the flame. Put a kit.lamp at `[0, 0.36 h, 0]`. */
export function lantern(how: { h?: number; metal?: 'brass' | 'iron' | 'copper'; flame?: string } = {}) {
  const h = how.h ?? 0.6,
    m = surface(how.metal ?? 'brass'),
    r = h * 0.2,
    flame = place(
      turned(
        [
          [0, 0],
          [h * 0.022, h * 0.02],
          [h * 0.026, h * 0.045],
          [h * 0.012, h * 0.09],
          [0, h * 0.13],
        ],
        new THREE.MeshBasicMaterial({ color: '#ffc46b' }),
      ),
      [0, h * 0.24, 0],
    ),
    glow = (k: number) => {
      ((flame as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(how.flame ?? '#ffb04a').multiplyScalar(0.2 + 3.4 * k);
      flame.scale.set(0.8 + 0.2 * k, Math.max(0.05, k), 0.8 + 0.2 * k);
    };
  glow(1);
  return made(
    { flame, glow },
    turned(
      [
        [0, 0],
        [r * 1.15, 0],
        [r * 1.2, h * 0.03],
        [r * 0.95, h * 0.07],
        [r * 0.6, h * 0.12],
        [r * 0.5, h * 0.17],
        [0, h * 0.18],
      ],
      m,
    ),
    place(rod(h * 0.012, h * 0.06, surface('cloth', '#e8dfc8')), [0, h * 0.21, 0]),
    place(
      turned(
        [
          [r * 0.7, 0],
          [r, h * 0.08],
          [r, h * 0.28],
          [r * 0.7, h * 0.38],
        ],
        surface('glass'),
      ),
      [0, h * 0.17, 0],
    ),
    ...[0, 1, 2, 3].map((i) =>
      cable(
        [
          [Math.cos(i * 1.571) * r * 1.05, h * 0.06, Math.sin(i * 1.571) * r * 1.05],
          [Math.cos(i * 1.571) * r * 1.16, h * 0.3, Math.sin(i * 1.571) * r * 1.16],
          [Math.cos(i * 1.571) * r * 0.8, h * 0.57, Math.sin(i * 1.571) * r * 0.8],
        ],
        h * 0.007,
        m,
      ),
    ),
    place(
      turned(
        [
          [r * 0.95, 0],
          [r * 0.9, h * 0.03],
          [r * 0.5, h * 0.09],
          [r * 0.45, h * 0.14],
          [r * 0.6, h * 0.16],
          [0, h * 0.2],
        ],
        m,
      ),
      [0, h * 0.55, 0],
    ),
    cable(
      [
        [-r * 1.05, h * 0.56, 0],
        [-r * 1.2, h * 0.8, 0],
        [0, h, 0],
        [r * 1.2, h * 0.8, 0],
        [r * 1.05, h * 0.56, 0],
      ],
      h * 0.008,
      m,
    ),
    flame,
  );
}
/** A card index: a tray with cards that lean. `cards[i]` can be lifted. */
export function index(how: { cards?: number; w?: number; print?: (i: number) => string; wood?: string; tabs?: string[] } = {}) {
  const n = Math.min(40, how.cards ?? 14),
    w = how.w ?? 0.5,
    h = w * 0.62,
    d = w * 0.09 * n * 0.55 + w * 0.25,
    t = w * 0.025,
    wood = surface('wood', how.wood ?? '#8c6239'),
    cards = Array.from({ length: n }, (_, i) => {
      const g = sheet(
        w * 0.92,
        h,
        (c, W, H) => {
          c.strokeStyle = 'rgba(60,90,130,.45)';
          c.lineWidth = 2;
          for (let y = H * 0.3; y < H * 0.95; y += H * 0.1) {
            c.beginPath();
            c.moveTo(W * 0.05, y);
            c.lineTo(W * 0.95, y);
            c.stroke();
          }
          c.fillStyle = '#23201b';
          c.font = `600 ${H * 0.13}px "${FONT}"`;
          c.fillText(how.print?.(i) ?? '', W * 0.06, H * 0.19, W * 0.88);
        },
        { kind: 'card', colour: how.tabs?.[i % how.tabs.length] ?? '#efe5cc', thick: w * 0.005, px: 512 },
      );
      return place(
        group(place(g, [0, h / 2, 0])),
        [(chance(i, 3) - 0.5) * w * 0.02, t, d / 2 - w * 0.12 - i * w * 0.0495],
        [-14 + (chance(i) - 0.5) * 3, 0, (chance(i, 2) - 0.5) * 1.4],
      );
    });
  return made(
    { cards },
    place(box(w, t, d, wood, t / 4), [0, t / 2, 0]),
    ...[-1, 1].map((s) => place(box(t, h * 0.55, d, wood, t / 4), [s * (w / 2), h * 0.275, 0])),
    place(box(w + t, h * 0.4, t, wood, t / 4), [0, h * 0.2, d / 2]),
    place(box(w + t, h * 0.7, t, wood, t / 4), [0, h * 0.35, -d / 2]),
    place(box(w * 0.36, h * 0.16, t * 0.3, surface('brass'), t * 0.1), [0, h * 0.21, d / 2 + t * 0.6]),
    ...cards,
  );
}
