// Films on paper: ink that is a little out of place, cut paper with a shadow, lines drawn by a hand that is not a machine.
import { chance, wander } from './time.ts';
import { canvas } from './materials.ts';

type P = [number, number];
export type C2 = CanvasRenderingContext2D;
export class Ink {
  private sheets = new Map<string, HTMLCanvasElement>();
  constructor(
    public c: C2,
    public W: number,
    public t: number,
    /** The second a trembling line was last drawn at. */
    private held = t,
  ) {}
  get H() {
    return 1080;
  }
  /** Fills the picture with a colour, or shades from one to another. */
  ground(colour: string, to?: string) {
    const { c, W } = this;
    if (to) {
      const g = c.createLinearGradient(0, 0, 0, 1080);
      g.addColorStop(0, colour);
      g.addColorStop(1, to);
      c.fillStyle = g;
    } else c.fillStyle = colour;
    c.fillRect(0, 0, W, 1080);
  }
  /** The fibres of the paper, over everything drawn so far. `much` 0 to 1. */
  fibres(much = 0.5, seed = 1) {
    const key = `f${seed}`;
    let s = this.sheets.get(key) ?? shared.get(key);
    if (!s) {
      const [q, x] = canvas(1024, 1024),
        d = x.createImageData(1024, 1024);
      for (let i = 0; i < 1024 * 1024; i++) {
        const v = 128 + (chance(i, seed) - 0.5) * 70 + (chance((i >> 1) + ((i >> 11) << 10), seed + 1) - 0.5) * 60;
        d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
        d.data[i * 4 + 3] = 255;
      }
      x.putImageData(d, 0, 0);
      x.globalAlpha = 0.25;
      for (let i = 0; i < 900; i++) {
        x.strokeStyle = i % 2 ? '#fff' : '#000';
        x.lineWidth = 0.6 + chance(i, 5);
        x.beginPath();
        const a = chance(i, 6) * 1024,
          b = chance(i, 7) * 1024,
          w = chance(i, 8) * 7;
        x.moveTo(a, b);
        x.quadraticCurveTo(a + Math.cos(w) * 12, b + Math.sin(w) * 12, a + Math.cos(w + 1) * 26, b + Math.sin(w + 1) * 26);
        x.stroke();
      }
      s = q;
      shared.set(key, q);
    }
    const { c } = this;
    c.save();
    c.globalCompositeOperation = 'soft-light';
    c.globalAlpha = much;
    c.fillStyle = c.createPattern(s, 'repeat')!;
    c.fillRect(0, 0, this.W, 1080);
    c.restore();
  }
  /** One ink of a print: everything in `draw` is laid over the paper, moved by a hair and a little uneven, like a real plate. */
  plate(seed: number, draw: (c: C2) => void, how: { off?: number; worn?: number; mix?: GlobalCompositeOperation } = {}) {
    const { c } = this,
      s = c.getTransform().a,
      key = 'plate';
    let q = shared.get(key);
    const w = c.canvas.width,
      h = c.canvas.height;
    if (!q || q.width !== w || q.height !== h) {
      q = canvas(w, h)[0];
      shared.set(key, q);
    }
    const x = q.getContext('2d')!;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.clearRect(0, 0, w, h);
    x.setTransform(c.getTransform());
    x.save();
    draw(x);
    x.restore();
    if (how.worn !== 0) {
      const k = `worn${seed % 3}`;
      let v = shared.get(k);
      if (!v) {
        const [n, y] = canvas(512, 512),
          d = y.createImageData(512, 512);
        for (let i = 0; i < 512 * 512; i++) {
          const r = chance(i, 40 + seed);
          d.data[i * 4 + 3] = r > 0.93 ? 150 * chance(i, 50 + seed) : r > 0.6 ? 16 : 0;
        }
        y.putImageData(d, 0, 0);
        v = n;
        shared.set(k, v);
      }
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = 'destination-out';
      x.globalAlpha = how.worn ?? 0.6;
      x.fillStyle = x.createPattern(v, 'repeat')!;
      x.fillRect(0, 0, w, h);
    }
    const off = (how.off ?? 2) * s,
      f = this.held;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = how.mix ?? 'multiply';
    c.drawImage(q, (chance(seed, 60) - 0.5) * 2 * off + (chance(f * 8, seed) - 0.5) * 0.5 * s, (chance(seed, 61) - 0.5) * 2 * off);
    c.restore();
  }
  /** A closed shape through these points, soft or with corners. */
  shape(points: P[], soft = true): Path2D {
    const p = new Path2D(),
      n = points.length;
    if (!soft) {
      for (const [x, y] of points) p.lineTo(x, y);
      p.closePath();
      return p;
    }
    const m = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = m(points[n - 1]!, points[0]!);
    p.moveTo(...s);
    for (let i = 0; i < n; i++) p.quadraticCurveTo(...points[i]!, ...m(points[i]!, points[(i + 1) % n]!));
    p.closePath();
    return p;
  }
  /** A piece of paper cut with scissors, lying on the picture with a shadow. */
  cut(path: Path2D, colour: string, how: { high?: number; edge?: string } = {}) {
    const { c } = this,
      s = c.getTransform().a,
      h = how.high ?? 8;
    c.save();
    c.shadowColor = 'rgba(20,14,8,.34)';
    c.shadowBlur = h * 1.7 * s;
    c.shadowOffsetX = h * 0.55 * s;
    c.shadowOffsetY = h * s;
    c.fillStyle = colour;
    c.fill(path);
    c.shadowColor = 'transparent';
    c.clip(path);
    c.strokeStyle = how.edge ?? 'rgba(255,255,255,.4)';
    c.lineWidth = 2.4;
    c.translate(0.8, 1);
    c.stroke(path);
    c.restore();
  }
  /** A line drawn by hand, as far as `k` (0 to 1). It trembles eight times a second. */
  line(points: P[], colour: string, width = 5, k = 1, seed = 0) {
    if (k <= 0) return;
    const { c } = this,
      f = this.held,
      out: P[] = [];
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1]!, points[i]!],
        n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14));
      for (let j = i > 1 ? 1 : 0; j <= n; j++) {
        const q = j / n,
          w = out.length;
        out.push([a[0] + (b[0] - a[0]) * q + wander(w * 0.13 + f * 3.7, seed) * 2.4, a[1] + (b[1] - a[1]) * q + wander(w * 0.13 + f * 3.7, seed + 9) * 2.4]);
      }
    }
    const end = Math.max(1, (out.length - 1) * Math.min(1, k));
    c.save();
    c.strokeStyle = colour;
    c.lineCap = c.lineJoin = 'round';
    for (let i = 0; i < end; i++) {
      const p = out[i]!,
        q = out[Math.min(i + 1, out.length - 1)]!;
      c.lineWidth = width * (0.78 + 0.34 * (wander(i * 0.11, seed + 3) + 0.4));
      c.beginPath();
      c.moveTo(...p);
      c.lineTo(...q);
      c.stroke();
    }
    c.restore();
  }
  /** Points of a circle or an oval, for `line` and `shape`. */
  round(x: number, y: number, rx: number, ry = rx, n = 28): P[] {
    return Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2 - 1.5) * rx, y + Math.sin((i / n) * Math.PI * 2 - 1.5) * ry]);
  }
  /** Dots in place of a grey, as in a newspaper. `dark` 0 to 1 may be a function of the place. */
  dots(path: Path2D, colour: string, dark: number | ((x: number, y: number) => number), every = 11, angle = 0.4) {
    const { c, W } = this;
    c.save();
    c.clip(path);
    c.fillStyle = colour;
    const s = Math.sin(angle),
      o = Math.cos(angle);
    c.beginPath();
    for (let a = -W; a < W * 2; a += every)
      for (let b = -W; b < W * 1.6; b += every) {
        const x = a * o - b * s,
          y = a * s + b * o;
        if (x < -every || y < -every || x > W + every || y > 1080 + every) continue;
        const r = Math.sqrt(Math.max(0, typeof dark === 'number' ? dark : dark(x, y))) * every * 0.62;
        if (r > 0.3) {
          c.moveTo(x + r, y);
          c.arc(x, y, r, 0, 7);
        }
      }
    c.fill();
    c.restore();
  }
  /** Lines side by side in a shape, as in an engraving. */
  hatch(path: Path2D, colour: string, every = 9, angle = 0.8, width = 1.6) {
    const { c, W } = this;
    c.save();
    c.clip(path);
    c.translate(W / 2, 540);
    c.rotate(angle);
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    for (let y = -W; y < W; y += every) {
      c.moveTo(-W, y);
      for (let x = -W; x <= W; x += 40) c.lineTo(x, y + wander(x * 0.01 + y, 4) * 1.6);
    }
    c.stroke();
    c.restore();
  }
  /** Draws somewhere else: moved, turned (degrees) and scaled. */
  at(x: number, y: number, draw: (c: C2) => void, turn = 0, size = 1) {
    const { c } = this;
    c.save();
    c.translate(x, y);
    c.rotate((turn * Math.PI) / 180);
    c.scale(size, size);
    draw(c);
    c.restore();
  }
}
const shared = new Map<string, HTMLCanvasElement>();
