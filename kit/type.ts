// Words on the picture. They stand in places, not at coordinates, so they never leave the picture or lie on each other.
// Every word is written down as it is drawn: the engine measures its size, its contrast and how long it stays.
import * as THREE from 'three';
import { arrive, clamp, ease } from './time.ts';

export type Role = 'display' | 'title' | 'line' | 'small' | 'label' | 'number' | 'code';
export type Slot = 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'bottom' | 'top' | 'centre';
export interface Line {
  text: string;
  role?: Role;
  ink?: string;
  from?: number;
  to?: number;
}
export interface Block {
  at?: Slot;
  from?: number;
  to?: number;
  k?: number;
  lines: (string | Line)[];
  ink?: string /** Darkens (or lightens) the side where the words stand, to the ground colour. true, or how much from 0 to 1. */;
  wash?: boolean | number;
  every?: number;
}
export interface Box {
  text: string;
  role: string;
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  ink: string;
  k: number;
}
export interface Inks {
  ink: string;
  quiet: string;
  accent: string;
  ground: string;
  fonts: { head: string; body: string; code: string };
  weights?: { head?: number; body?: number };
  scale?: number;
  dark: boolean;
}
const SIZE: Record<Role, number> = { display: 132, title: 88, line: 54, small: 42, label: 40, number: 210, code: 40 },
  LEAD: Record<Role, number> = { display: 1.02, title: 1.14, line: 1.32, small: 1.36, label: 1.3, number: 1, code: 1.45 };

const spares = new Map<string, HTMLCanvasElement>();
const spare = (name: string, w: number, h: number) => {
  const q = spares.get(name) ?? document.createElement('canvas');
  spares.set(name, q);
  Object.assign(q, { width: w, height: h });
  return [q, q.getContext('2d')!] as const;
};
export class Type {
  boxes: Box[] = [];
  constructor(
    public c: CanvasRenderingContext2D,
    public look: Inks,
    public W: number,
    private project: (p: THREE.Vector3) => { x: number; y: number; z: number },
  ) {}
  get H() {
    return 1080;
  }
  private font(role: Role) {
    const l = this.look,
      tall = this.W < 1200 ? 1.12 : 1,
      size = SIZE[role] * (l.scale ?? 1) * tall,
      head = role === 'display' || role === 'title' || role === 'number';
    return {
      size,
      css: `${role === 'code' ? 500 : head ? (l.weights?.head ?? 600) : (l.weights?.body ?? 450)} ${size}px "${role === 'code' ? l.fonts.code : head ? l.fonts.head : l.fonts.body}"`,
    };
  }
  private wrap(text: string, wide: number) {
    const rows: string[] = [];
    for (const part of text.split('\n')) {
      let row = '';
      for (const w of part.split(' ')) {
        const next = row ? `${row} ${w}` : w;
        if (row && this.c.measureText(next).width > wide) {
          rows.push(row);
          row = w;
        } else row = next;
      }
      rows.push(row);
    }
    return rows;
  }
  /** Some lines in one of the nine places. From `from` to `to` (seconds of the scene), or as visible as `k`. */
  block(t: number, b: Block) {
    const { c, W, H } = this,
      slot = b.at ?? 'left',
      gone = b.k !== undefined ? 1 : 1 - ease(t, (b.to ?? 1e9) - 0.4, b.to ?? 1e9),
      mx = Math.max(72, W * 0.058),
      my = 84,
      half = slot === 'left' || slot === 'right' || /-/.test(slot);
    if (gone <= 0.002 || (b.from !== undefined && t < b.from)) return;
    const wide = half ? Math.min(W - mx * 2, W > 1200 ? W * 0.36 : W - mx * 2) : W - mx * 2.4,
      align = slot === 'centre' || slot === 'top' || slot === 'bottom' ? 'center' : /right/.test(slot) ? 'left' : 'left';
    const rows: { s: string; role: Role; size: number; css: string; ink: string; i: number; lead: number; from?: number; to?: number }[] = [];
    b.lines.forEach((l, i) => {
      const o = typeof l === 'string' ? { text: l } : l,
        role = o.role ?? 'line',
        f = this.font(role);
      c.font = f.css;
      if (rows.length) rows.at(-1)!.lead += f.size * 0.3;
      for (const s of this.wrap(o.text, wide))
        rows.push({
          s,
          role,
          ...f,
          ink: o.ink ?? b.ink ?? (role === 'small' || role === 'label' ? this.look.quiet : this.look.ink),
          i,
          lead: f.size * LEAD[role],
          ...(o.from !== undefined ? { from: o.from } : {}),
          ...(o.to !== undefined ? { to: o.to } : {}),
        });
    });
    const high = rows.reduce((a, r) => a + r.lead, 0),
      widest = Math.max(
        ...rows.map((r) => {
          c.font = r.css;
          return c.measureText(r.s).width;
        }),
      ),
      x0 = align === 'center' ? W / 2 : /right/.test(slot) ? W - mx - (half ? Math.max(widest, Math.min(wide, W * 0.3)) : widest) : mx;
    let y = /top/.test(slot) ? my : /bottom/.test(slot) ? H - my - high : (H - high) / 2;
    if (b.wash && slot !== 'centre') this.wash(slot, b.wash === true ? 1 : b.wash, (b.k ?? ease(t, b.from ?? 0, (b.from ?? 0) + 0.7)) * gone, widest, high);
    for (const r of rows) {
      const from = r.from ?? (b.from ?? 0) + r.i * (b.every ?? 0.18),
        k = clamp(b.k ?? ease(t, from, from + 0.45)) * (r.to !== undefined ? 1 - ease(t, r.to - 0.35, r.to) : gone),
        base = y + r.size * 0.8;
      if (k > 0.002) {
        c.save();
        c.globalAlpha = k;
        c.font = r.css;
        c.textAlign = align;
        c.textBaseline = 'alphabetic';
        c.fillStyle = r.ink;
        const up = b.k !== undefined ? 0 : (1 - arrive(t, from, from + 0.6)) * 14;
        c.fillText(r.s, x0, base + up);
        const w = c.measureText(r.s).width;
        this.boxes.push({ text: r.s, role: r.role, x: align === 'center' ? x0 - w / 2 : x0, y: y + up, w, h: r.size, size: r.size, ink: r.ink, k });
        c.restore();
      }
      y += r.lead;
    }
  }
  /** The light falls off towards the side where the words stand, so that they can be read. */
  private wash(slot: Slot, strength: number, k: number, wide: number, high: number) {
    const { c, W, H } = this;
    if (k <= 0) return;
    const side = slot === 'left' || slot === 'right' || (/-/.test(slot) && W > 1200),
      w = side ? Math.min(W * 0.72, wide * 1.25 + 420) : W,
      h = side ? H : Math.min(H, high + 380),
      right = /right/.test(slot),
      low = /bottom/.test(slot),
      g = side ? c.createLinearGradient(right ? W : 0, 0, right ? W - w : w, 0) : c.createLinearGradient(0, low ? H : 0, 0, low ? H - h : h);
    for (let i = 0; i <= 14; i++) {
      const q = i / 14;
      g.addColorStop(q, `rgba(0,0,0,${k * (q < 0.38 ? 1 : 0.5 + 0.5 * Math.cos(((q - 0.38) / 0.62) * Math.PI))})`);
    }
    // The picture itself, very soft and a little nearer to the ground colour: the room stays, only its detail goes.
    const own = c.canvas,
      [layer, l] = spare('layer', Math.round(W / 4), Math.round(H / 4)),
      soft = layer.width * 0.02;
    l.imageSmoothingQuality = 'high';
    l.filter = `blur(${soft}px)`;
    // A little larger than the picture, so that nothing comes in from outside its edges.
    l.drawImage(own, -soft * 2, -soft * 2, layer.width + soft * 4, layer.height + soft * 4);
    l.filter = 'none';
    l.fillStyle = alpha(this.look.ground, Math.min(0.9, 0.5 * strength));
    l.fillRect(0, 0, layer.width, layer.height);
    l.globalCompositeOperation = 'destination-in';
    l.setTransform(layer.width / W, 0, 0, layer.height / H, 0, 0);
    l.fillStyle = g;
    l.fillRect(0, 0, W, H);
    l.setTransform(1, 0, 0, 1, 0, 0);
    c.save();
    c.imageSmoothingQuality = 'high';
    c.drawImage(layer, 0, 0, W, H);
    c.restore();
  }
  /** A name with a thin line to a thing in the picture. `dir` is where the words stand: [right, up], in steps of about 100. */
  pin(
    t: number,
    thing: THREE.Object3D | [number, number, number],
    text: string,
    how: { from?: number; to?: number; dir?: [number, number]; role?: Role; ink?: string } = {},
  ) {
    const from = how.from ?? 0,
      k = ease(t, from, from + 0.4) * (1 - ease(t, (how.to ?? 1e9) - 0.35, how.to ?? 1e9));
    if (k <= 0.002) return;
    const v = new THREE.Vector3();
    if (Array.isArray(thing)) v.set(...thing);
    else new THREE.Box3().setFromObject(thing).getCenter(v);
    const p = this.project(v);
    if (p.z > 1) return;
    const { c, W, H } = this,
      f = this.font(how.role ?? 'line'),
      [dx, dy] = how.dir ?? [1.6, 1.2],
      grow = arrive(t, from, from + 0.5);
    c.save();
    c.font = f.css;
    const w = c.measureText(text).width,
      m = 60,
      left = dx < 0;
    let x = p.x + dx * 100,
      y = p.y - dy * 100;
    x = left ? Math.max(m + w + 14, Math.min(W - m, x)) : Math.max(m, Math.min(W - m - w - 14, x));
    y = Math.max(m + f.size, Math.min(H - m, y));
    const x1 = left ? x - w - 14 : x + 14;
    c.globalAlpha = k;
    c.strokeStyle = how.ink ?? this.look.accent;
    c.fillStyle = c.strokeStyle;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(p.x, p.y, 6, 0, 7);
    c.fill();
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(p.x + (x - p.x) * grow, p.y + (y - f.size * 0.35 - p.y) * grow);
    c.stroke();
    c.fillStyle = how.ink ?? this.look.ink;
    c.textAlign = 'left';
    c.fillText(text, x1, y);
    this.boxes.push({ text, role: how.role ?? 'line', x: x1, y: y - f.size * 0.8, w, h: f.size, size: f.size, ink: c.fillStyle, k });
    c.restore();
  }
  /** A number that counts up to `to` between two seconds, and is right at the end. */
  count(t: number, a: number, b: number, to: number, from = 0) {
    return Math.round(from + (to - from) * arrive(t, a, b));
  }
}
export const alpha = (hex: string, a: number) => {
  const c = new THREE.Color(hex).getHex(THREE.SRGBColorSpace);
  return `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${Math.max(0, a).toFixed(4)})`;
};
