// What is between the things of a page: dust in the light, beams, and thousands of grains that were one thing and become another.
// It is drawn on two canvases in the page, one behind the things and one before them. Everything follows from t alone.
import { chance, clamp, mix, smooth } from './time.ts';
import type { Rect } from './page.ts';

type C2 = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type Rgb = [number, number, number];
/** The canvases reach further than the picture, because the camera moves over the page. */
export const OUT = { x: 400, y: 400 };
const probe = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
export function rgb(colour: string): Rgb {
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#fff';
  probe.fillStyle = colour;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0]!, d[1]!, d[2]!];
}
const css = ([r, g, b]: Rgb, a: number) => `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(3)})`,
  clear = (c: string) => !c || c === 'transparent' || /, 0\)$/.test(c);

export interface Grain {
  x: number;
  y: number;
  c: Rgb;
}
/** A thing as grains: where its letters and faces are, and in which colour. `box` says where something stands in the page. */
export function grains(e: HTMLElement, n: number, box: (e: Element | Range) => Rect, salt = 1): Grain[] {
  const b = box(e),
    k = Math.min(1, 900 / Math.max(b.w, b.h, 1)),
    w = Math.max(2, Math.round(b.w * k)),
    h = Math.max(2, Math.round(b.h * k)),
    c = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true })!;
  c.scale(k, k);
  c.translate(-b.x, -b.y);
  const walk = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let q: Node | null = e; q; q = walk.nextNode()) {
    if (q instanceof HTMLElement) {
      const s = getComputedStyle(q),
        r = box(q);
      if (s.visibility === 'hidden' || s.display === 'none') continue;
      if (!clear(s.backgroundColor)) {
        c.fillStyle = s.backgroundColor;
        c.fillRect(r.x, r.y, r.w, r.h);
      }
      if (Number.parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle !== 'none') {
        c.fillStyle = s.borderBottomColor;
        c.fillRect(r.x, r.y + r.h - Number.parseFloat(s.borderBottomWidth), r.w, Number.parseFloat(s.borderBottomWidth));
      }
      if (q instanceof HTMLImageElement && q.naturalWidth) c.drawImage(q, r.x, r.y, r.w, r.h);
    } else if (q instanceof SVGGeometryElement) {
      // A shape in an svg: where it is filled, looked at on a grid.
      const s = getComputedStyle(q),
        r = box(q),
        v = q.getBBox(),
        g = 48;
      if (s.fill === 'none' || !v.width || !v.height) continue;
      c.fillStyle = s.fill;
      for (let i = 0; i < g; i++)
        for (let j = 0; j < g; j++)
          if (q.isPointInFill(new DOMPoint(v.x + ((i + 0.5) / g) * v.width, v.y + ((j + 0.5) / g) * v.height)))
            c.fillRect(r.x + (i / g) * r.w, r.y + (j / g) * r.h, r.w / g + 0.5, r.h / g + 0.5);
    } else if (q instanceof Text && q.data.trim()) {
      const s = getComputedStyle(q.parentElement!),
        range = document.createRange();
      c.fillStyle = s.color;
      c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      c.textBaseline = 'middle';
      for (const m of q.data.matchAll(/\S+/g)) {
        range.setStart(q, m.index);
        range.setEnd(q, m.index + m[0].length);
        const r = box(range);
        c.fillText(s.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0], r.x, r.y + r.h / 2, r.w || undefined);
      }
    }
  }
  const d = c.getImageData(0, 0, w, h).data,
    seen = new Map<number, number>(),
    key = (i: number) => ((d[i]! >> 4) << 8) | ((d[i + 1]! >> 4) << 4) | (d[i + 2]! >> 4);
  for (let i = 0; i < d.length; i += 4 * 7) if (d[i + 3]! > 40) seen.set(key(i), (seen.get(key(i)) ?? 0) + 1);
  // The face of the thing is one colour. What is written on it is what the eye knows it by, so most grains come from there.
  const face = [...seen].sort((p, q) => q[1] - p[1])[0]?.[0],
    ink: number[] = [],
    flat: number[] = [];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 40) (key(i) === face ? flat : ink).push(i);
  const out: Grain[] = [];
  for (let i = 0; i < n; i++) {
    const from = ink.length && (!flat.length || chance(i, salt) < 0.62) ? ink : flat;
    if (!from.length) break;
    const p = from[Math.floor(chance(i, salt + 1) * from.length)]!,
      at = p / 4;
    out.push({
      x: b.x + ((at % w) + chance(i, salt + 2)) / k,
      y: b.y + (Math.floor(at / w) + chance(i, salt + 3)) / k,
      c: [d[p]!, d[p + 1]!, d[p + 2]!],
    });
  }
  // From left to right, so that neighbours stay neighbours on the way.
  return out.sort((p, q) => p.x - q.x);
}
/** The grains on their way. k from 0 (still the one thing) to 1 (the other). */
export function fly(c: C2, from: Grain[], to: Grain[], k: number, how: { swirl: number; size: number; by?: [number, number] }) {
  if (k <= 0 || k >= 1 || !from.length || !to.length) return;
  c.save();
  c.globalCompositeOperation = 'lighter';
  const n = Math.min(from.length, to.length);
  for (let i = 0; i < n; i++) {
    const a = from[i]!,
      b = to[i]!,
      late = 0.32 * (i / n) + 0.1 * chance(i, 31),
      j = clamp((k - late) / 0.58);
    if (j <= 0 || j >= 1) continue;
    const s = smooth(j),
      up = Math.sin(Math.PI * j),
      wide = how.swirl * (0.35 + chance(i, 32)),
      turn = chance(i, 33) * 6.283 + j * 2.6,
      // Through one place: they come together there, and leave as something else.
      by = how.by && ([how.by[0] + 34 * (chance(i, 35) - 0.5), how.by[1] + 34 * (chance(i, 36) - 0.5)] as const),
      [m, r] = [smooth(clamp(j * 2)), smooth(clamp(j * 2 - 1))],
      loose = by ? 0.55 * Math.abs(Math.sin(2 * Math.PI * j)) : up,
      x = (by ? (j < 0.5 ? mix(a.x, by[0], m) : mix(by[0], b.x, r)) : mix(a.x, b.x, s)) + loose * wide * Math.cos(turn),
      y = (by ? (j < 0.5 ? mix(a.y, by[1], m) : mix(by[1], b.y, r)) : mix(a.y, b.y, s)) + loose * wide * 0.8 * Math.sin(turn) - loose * how.swirl * 0.35,
      near = 0.55 + 1.1 * chance(i, 34) ** 3,
      z = how.size * near * (1 + 0.5 * up),
      q: Rgb = [mix(a.c[0], b.c[0], s), mix(a.c[1], b.c[1], s), mix(a.c[2], b.c[2], s)],
      // Dark letters fly as light, or nobody sees them on a dark ground.
      low = Math.max(...q),
      f = low < 120 ? 120 / Math.max(30, low) : 1,
      v: Rgb = [Math.min(255, q[0] * f + (low < 40 ? 70 : 0)), Math.min(255, q[1] * f + (low < 40 ? 78 : 0)), Math.min(255, q[2] * f + (low < 40 ? 95 : 0))],
      o = Math.min(1, j * 9, (1 - j) * 9);
    c.fillStyle = css(v, 0.9 * o);
    c.fillRect(x - z / 2, y - z / 2, z, z);
    if (i % 9 === 0) {
      c.fillStyle = css(v, 0.09 * o);
      c.beginPath();
      c.arc(x, y, z * 5, 0, 7);
      c.fill();
    }
  }
  c.restore();
}
/** A beam of light from one place to another, as far as k. */
export function shine(c: C2, a: [number, number], b: [number, number], k: number, colour: Rgb, how: { width: number; t: number; salt: number }) {
  if (k <= 0) return;
  const x = mix(a[0], b[0], k),
    y = mix(a[1], b[1], k),
    hot: Rgb = [mix(colour[0], 255, 0.72), mix(colour[1], 255, 0.72), mix(colour[2], 255, 0.72)];
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  for (const [w, o, q] of [
    [11, 0.035, colour],
    [6, 0.06, colour],
    [3, 0.16, colour],
    [1.4, 0.55, colour],
    [0.45, 0.9, hot],
  ] as const) {
    c.strokeStyle = css(q, o);
    c.lineWidth = how.width * w;
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(x, y);
    c.stroke();
  }
  const far = Math.hypot(x - a[0], y - a[1]);
  for (let i = 0; i < far / 46; i++) {
    const j = (chance(i, how.salt) + how.t * (0.16 + 0.2 * chance(i, how.salt + 1))) % 1,
      off = (chance(i, how.salt + 2) - 0.5) * how.width * 9,
      r = how.width * (0.16 + 0.32 * chance(i, how.salt + 3));
    c.fillStyle = css(hot, 0.7 * Math.sin(Math.PI * j));
    c.beginPath();
    c.arc(mix(a[0], x, j) - ((y - a[1]) / (far || 1)) * off, mix(a[1], y, j) + ((x - a[0]) / (far || 1)) * off, r, 0, 7);
    c.fill();
  }
  glow(c, x, y, how.width * 15 * (k < 1 ? 1 : 0.7), colour, k < 1 ? 0.75 : 0.4);
  c.restore();
}
export function glow(c: C2, x: number, y: number, r: number, colour: Rgb, o: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, css([mix(colour[0], 255, 0.5), mix(colour[1], 255, 0.5), mix(colour[2], 255, 0.5)], o));
  g.addColorStop(0.18, css(colour, o * 0.55));
  g.addColorStop(0.5, css(colour, o * 0.13));
  g.addColorStop(1, css(colour, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
/** Dust in a room with one light. It drifts, some of it is close to the lens, and it moves less than the page when the camera does. */
export function dust(c: C2, W: number, t: number, colour: Rgb, shift: [number, number], much = 1) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  const wide = W + 240,
    high = 1320;
  for (let i = 0; i < 90 * much; i++) {
    const near = chance(i, 51) ** 4,
      x = (((chance(i, 52) * wide + t * (4 + 14 * near) + 16 * Math.sin(t * 0.3 + i) - shift[0] * (0.05 + 0.3 * near)) % wide) + wide) % wide,
      y = (((chance(i, 53) * high - t * (3 + 9 * near) + 12 * Math.cos(t * 0.23 + i * 2) - shift[1] * (0.05 + 0.3 * near)) % high) + high) % high,
      r = 1.1 + 1.6 * chance(i, 54) + 30 * near,
      o = (near > 0.25 ? 0.05 : 0.34) * (0.45 + 0.55 * Math.sin(t * (0.4 + chance(i, 55)) + i) ** 2);
    if (r > 5) {
      const g = c.createRadialGradient(x - 120, y - 120, 0, x - 120, y - 120, r);
      g.addColorStop(0, css(colour, o));
      g.addColorStop(0.75, css(colour, o * 0.75));
      g.addColorStop(1, css(colour, 0));
      c.fillStyle = g;
    } else c.fillStyle = css(colour, o);
    c.beginPath();
    c.arc(x - 120, y - 120, r, 0, 7);
    c.fill();
  }
  c.restore();
}
/** One soft shaft of light from above, wide and slow. */
export function shaft(c: C2, W: number, t: number, colour: Rgb, o = 1) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.filter = 'blur(46px)';
  for (let i = 0; i < 3; i++) {
    const a = 0.34 + i * 0.13 + 0.02 * Math.sin(t * 0.21 + i * 2),
      x = W * (0.78 + i * 0.07),
      far = 1700,
      w = 70 + 60 * i,
      g = c.createLinearGradient(x, -120, x - Math.sin(a) * far, -120 + Math.cos(a) * far);
    g.addColorStop(0, css(colour, 0.13 * o));
    g.addColorStop(1, css(colour, 0));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - w * 0.4, -160);
    c.lineTo(x + w * 0.4, -160);
    c.lineTo(x - Math.sin(a) * far + w * 3, Math.cos(a) * far);
    c.lineTo(x - Math.sin(a) * far - w * 3, Math.cos(a) * far);
    c.fill();
  }
  c.restore();
}
