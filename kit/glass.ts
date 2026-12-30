// Things of glass and light: a loom, a scale, a lens, a bell. Solid shapes, drawn on a page as lit edges and clear faces, so that a page film can have an object in it.
import type { Rgb } from './air.ts';
import { clamp, mix } from './time.ts';

type C2 = CanvasRenderingContext2D;
export type P3 = [number, number, number];
/** One solid. Sizes are pixels of the page, x to the right, y down, z towards the viewer. */
export interface Part {
  /** A turned thing (glass, bell, wheel, lens): [radius, height] from top to bottom. */
  lathe?: [number, number][];
  /** Width, height, depth. */
  box?: P3;
  /** A flat outline [x, y] with a thickness, `deep`. */
  plate?: [number, number][];
  deep?: number;
  /** A rod or a wire through these points. */
  rod?: P3[];
  thick?: number;
  at?: P3;
  /** Degrees, around the axis towards the viewer, the upright one, and the one from left to right. */
  turn?: number;
  spin?: number;
  tip?: number;
  colour?: Rgb;
  /** 0 is only edges, 1 is nearly solid. */
  fill?: number;
}
const D = Math.PI / 180,
  sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a: P3): P3 => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function turned([x, y, z]: P3, turn = 0, spin = 0, tip = 0): P3 {
  const [a, b, c] = [turn * D, spin * D, tip * D];
  [x, y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  [y, z] = [y * Math.cos(c) - z * Math.sin(c), y * Math.sin(c) + z * Math.cos(c)];
  [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
  return [x, y, z];
}
/** The faces of a solid. `soft` says which sides of a face are only there because a round thing has many: they get a line only where the outline is. */
function faces(p: Part): { at: P3[]; soft: boolean[] }[] {
  const out: { at: P3[]; soft: boolean[] }[] = [];
  if (p.lathe) {
    const N = 40,
      l = p.lathe,
      ring = (r: number, y: number, i: number): P3 => [r * Math.cos((i / N) * 2 * Math.PI), y, r * Math.sin((i / N) * 2 * Math.PI)];
    const sharp = l.map((q, i) => {
      const a = l[i - 1],
        b = l[i + 1];
      if (!a || !b) return true;
      return Math.abs(Math.atan2(q[1] - a[1], q[0] - a[0]) - Math.atan2(b[1] - q[1], b[0] - q[0])) > 0.6;
    });
    for (let k = 0; k < l.length - 1; k++)
      for (let i = 0; i < N; i++)
        out.push({
          at: [ring(...l[k]!, i), ring(...l[k]!, i + 1), ring(...l[k + 1]!, i + 1), ring(...l[k + 1]!, i)],
          soft: [!sharp[k] || l[k]![0] < 1, true, !sharp[k + 1] || l[k + 1]![0] < 1, true],
        });
  }
  const slab = (o: [number, number][], d: number) => {
    const front = o.map(([x, y]): P3 => [x, y, d / 2]),
      back = o.map(([x, y]): P3 => [x, y, -d / 2]),
      n = o.length,
      // A round outline has many short sides, and no edge between them.
      round = o.map((q, i) => {
        const a = o[(i - 1 + n) % n]!,
          b = o[(i + 1) % n]!;
        const v = Math.abs(Math.atan2(q[1] - a[1], q[0] - a[0]) - Math.atan2(b[1] - q[1], b[0] - q[0]));
        return Math.min(v, 2 * Math.PI - v) < 0.45;
      });
    out.push({ at: front, soft: o.map(() => false) }, { at: [...back].reverse(), soft: o.map(() => false) });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      out.push({ at: [front[j]!, front[i]!, back[i]!, back[j]!], soft: [false, round[i]!, false, round[j]!] });
    }
  };
  if (p.box) {
    const [w, h, d] = p.box;
    slab(
      [
        [-w / 2, -h / 2],
        [w / 2, -h / 2],
        [w / 2, h / 2],
        [-w / 2, h / 2],
      ],
      d,
    );
  }
  if (p.plate) {
    // Wound the same way round, whatever order somebody wrote it in.
    const area = p.plate.reduce((a, [x, y], i) => a + x * p.plate![(i + 1) % p.plate!.length]![1] - p.plate![(i + 1) % p.plate!.length]![0] * y, 0);
    slab(area > 0 ? p.plate : [...p.plate].reverse(), p.deep ?? 30);
  }
  return out;
}
export interface Stand {
  at: [number, number];
  size?: number;
  yaw?: number;
  nod?: number;
  colour: Rgb;
  /** 0 to 1: the edges draw themselves, then the faces are there. */
  draw?: number;
  /** 0 to 1: how much light is in it. */
  lit?: number;
}
/** Draws the solids, and gives back where a point of the thing is on the page. */
export function glass(c: C2, parts: Part[], how: Stand): { at: (p: P3) => [number, number]; wide: number; high: number } {
  const far = 2600,
    size = how.size ?? 1,
    k = clamp(how.draw ?? 1),
    lit = how.lit ?? 0.5,
    see = (p: P3): P3 => turned([p[0] * size, p[1] * size, p[2] * size], 0, how.yaw ?? -24, how.nod ?? -10),
    flat = (q: P3): [number, number] => {
      const f = far / (far - q[2]);
      return [how.at[0] + q[0] * f, how.at[1] + q[1] * f];
    },
    lamp = unit([-0.45, -0.75, 0.55]),
    all: { at: P3[]; soft: boolean[]; z: number; n: P3; colour: Rgb; fill: number }[] = [],
    lines: { at: P3[]; colour: Rgb; z: number; thick: number }[] = [];
  for (const p of parts) {
    const place = (q: P3): P3 => {
        const r = turned(q, p.turn, p.spin, p.tip);
        return see([r[0] + (p.at?.[0] ?? 0), r[1] + (p.at?.[1] ?? 0), r[2] + (p.at?.[2] ?? 0)]);
      },
      colour = p.colour ?? how.colour;
    if (p.rod) {
      const at = p.rod.map(place);
      lines.push({ at, colour, z: at.reduce((a, q) => a + q[2], 0) / at.length, thick: p.thick ?? 6 });
    }
    for (const f of faces(p)) {
      const at = f.at.map(place),
        n = unit(cross(sub(at[1]!, at[0]!), sub(at[2]!, at[0]!)));
      all.push({ at, soft: f.soft, z: at.reduce((a, q) => a + q[2], 0) / at.length, n, colour, fill: p.fill ?? 0.35 });
    }
  }
  const css = (q: Rgb, o: number) => `rgba(${q[0] | 0},${q[1] | 0},${q[2] | 0},${clamp(o).toFixed(3)})`,
    white = (q: Rgb, o: number): Rgb => [mix(q[0], 255, o), mix(q[1], 255, o), mix(q[2], 255, o)],
    path = (at: P3[], shut: boolean, part = 1) => {
      c.beginPath();
      const q = at.map(flat),
        w = shut ? [...q, q[0]!] : q,
        n = (w.length - 1) * part;
      c.moveTo(...w[0]!);
      for (let i = 1; i <= Math.ceil(n); i++) {
        const j = Math.min(1, n - i + 1);
        c.lineTo(mix(w[i - 1]![0], w[i]![0], j), mix(w[i - 1]![1], w[i]![1], j));
      }
    };
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const solid = clamp((k - 0.55) / 0.45),
    drawn = clamp(k / 0.7);
  for (const f of [...all.map((x) => ({ ...x, thick: 0 })), ...lines.map((x) => ({ ...x, soft: [] as boolean[], n: [0, 0, 1] as P3, fill: 0 }))].sort(
    (a, b) => a.z - b.z,
  )) {
    if (f.thick) {
      for (const [w, o, q] of [
        [4.5, 0.07, f.colour],
        [1.8, 0.24, f.colour],
        [1, 0.9, white(f.colour, 0.25)],
        [0.3, 0.9, [255, 255, 255] as Rgb],
      ] as const) {
        path(f.at, false, drawn);
        c.strokeStyle = css(q, o);
        c.lineWidth = f.thick * size * w;
        c.stroke();
      }
      continue;
    }
    const facing = f.n[2],
      front = facing > 0,
      // Clear glass is seen best where it is looked at from the side.
      rim = (1 - Math.abs(facing)) ** 2,
      shine = Math.max(0, dot(f.n, unit([lamp[0], lamp[1], lamp[2] + 1]))) ** 26;
    path(f.at, true);
    if (solid > 0) {
      // A little of the dark first, so that what stands behind steps back.
      if (front) {
        c.fillStyle = css([6, 9, 16], solid * f.fill * 0.55);
        c.fill();
      }
      c.fillStyle = css(
        white(f.colour, 0.15 + 0.5 * lit),
        solid * (f.fill * (0.1 + 0.42 * rim + 0.2 * Math.max(0, dot(f.n, lamp))) + 0.16 * lit) * (front ? 1 : 0.55),
      );
      c.fill();
      if (front && shine > 0.02) {
        c.fillStyle = css([255, 255, 255], solid * shine * 0.6);
        c.fill();
      }
    }
    f.at.forEach((a, i) => {
      const b = f.at[(i + 1) % f.at.length]!;
      let o = front ? 1 : 0.3;
      // Between two faces of a round thing there is a line only where one turns away.
      if (f.soft[i]) {
        if (Math.abs(facing) > 0.16) return;
        o *= 0.55 * (1 - Math.abs(facing) / 0.16);
      }
      for (const [w, q, v] of [
        [13, f.colour, 0.05],
        [5, f.colour, 0.16],
        [1.9, white(f.colour, 0.55 + 0.4 * lit), 0.92],
      ] as const) {
        path([a, b], false, drawn);
        c.strokeStyle = css(q, v * o * (0.7 + 0.5 * lit));
        c.lineWidth = w;
        c.stroke();
      }
    });
  }
  c.restore();
  const all2 = [...all, ...lines].flatMap((f) => f.at.map(flat)),
    [xs, ys] = [all2.map((q) => q[0]), all2.map((q) => q[1])];
  return { at: (p) => flat(see(p)), wide: Math.max(...xs) - Math.min(...xs), high: Math.max(...ys) - Math.min(...ys) };
}
