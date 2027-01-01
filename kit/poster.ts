// The printing house of the poster films: loads the scenes, and prints any moment of them.
import * as THREE from 'three';
import type { Kit } from './kit.ts';
import { PALETTES, PAPER, card, group, mesh, box, plate, printed, text, things, type C, type Journey, type Palette, type TextHow } from './journey.ts';
import * as journey from './journey.ts';
import type { GIANTS } from './journey.ts';
import { giant } from './giants.ts';
import { PLATES, type Base, type Plate, type Seen, type Setting } from './plates.ts';
import * as spray from './spray.ts';
import { HOW, all, inked, paintSky, paperIs, print, sky } from './spray.ts';
import * as time from './time.ts';
import { clamp, ease } from './time.ts';
import type { Box, Inks } from './type.ts';
import type { Scene } from './stage.ts';

export interface Traveller {
  kind: 'paper' | 'thing' | 'parcel' | 'letter' | 'card' | 'person' | 'own';
  /** What it carries: a picture of the real thing, from film/assets. */
  file?: string;
  /** Or real text that is printed on it. */
  text?: string;
}
export interface PosterLook {
  journey: Journey;
  palette: string | (Partial<Palette> & { from?: string });
  press?: keyof typeof HOW;
  traveller: Traveller;
}
interface Film {
  base: string;
  W: number;
  scenes: Scene[];
}
interface Printed {
  start: number;
  seconds: number;
  id: string;
  plate: Plate;
  words: NonNullable<Scene['words']>;
  last: boolean;
  name: string;
}
const halton = (i: number, b: number) => {
  let f = 1,
    r = 0;
  while (i > 0) {
    f /= b;
    r += f * (i % b);
    i = Math.floor(i / b);
  }
  return r;
};
/** A picture of a thing on a plain ground, without the ground. */
export function cutOut(im: HTMLImageElement): HTMLCanvasElement {
  const k = Math.min(1, 1400 / Math.max(im.width, im.height)),
    W = Math.max(2, Math.round(im.width * k)),
    H = Math.max(2, Math.round(im.height * k)),
    a = document.createElement('canvas'),
    c = a.getContext('2d', { willReadFrequently: true })!;
  a.width = W;
  a.height = H;
  c.drawImage(im, 0, 0, W, H);
  const d = c.getImageData(0, 0, W, H),
    q = d.data,
    rim: number[] = [];
  for (let x = 0; x < W; x++) rim.push(x, (H - 1) * W + x);
  for (let y = 1; y < H - 1; y++) rim.push(y * W, y * W + W - 1);
  const solid = rim.filter((i) => q[i * 4 + 3]! > 20),
    // The ground is what most of the rim is made of. The thing itself may touch the rim.
    mid = [0, 1, 2].map((j) => solid.map((i) => q[i * 4 + j]!).sort((u, v) => u - v)[solid.length >> 1] ?? 0),
    far = (i: number) => Math.max(...mid.map((m, j) => Math.abs(q[i * 4 + j]! - m)));
  if (solid.length > rim.length * 0.3) {
    if (solid.filter((i) => far(i) < 24).length < solid.length * 0.7)
      throw new Error(
        'The traveller is a "thing", but its picture has no plain ground that could be cut away. Photograph it on one colour, or take the kind "paper"',
      );
    const seen = new Uint8Array(W * H),
      todo = rim.filter((i) => far(i) < 24);
    for (const i of todo) seen[i] = 1;
    while (todo.length) {
      const i = todo.pop()!,
        v = far(i);
      q[i * 4 + 3] = v < 12 ? 0 : Math.round(((v - 12) / 32) * 255);
      const x = i % W;
      for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
        if (n >= 0 && n < W * H && !seen[n] && far(n) < 44) {
          seen[n] = 1;
          todo.push(n);
        }
    }
    c.putImageData(d, 0, 0);
  }
  let [x0, y0, x1, y1] = [W, H, 0, 0];
  for (let i = 0; i < W * H; i++)
    if (q[i * 4 + 3]! > 60) {
      const x = i % W,
        y = (i / W) | 0;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  if (x1 <= x0 || y1 <= y0) throw new Error('The picture of the traveller is empty when its ground is cut away');
  const o = document.createElement('canvas');
  o.width = x1 - x0 + 1;
  o.height = y1 - y0 + 1;
  o.getContext('2d')!.drawImage(a, -x0, -y0);
  return o;
}
export const paletteOf = (p: PosterLook['palette']): Palette => {
  const from = typeof p === 'string' ? p : (p.from ?? 'midnight'),
    base = PALETTES[from];
  if (!base) throw new Error(`look.json: there is no palette "${from}". There are: ${Object.keys(PALETTES).join(', ')}`);
  return typeof p === 'string' ? base : { ...base, ...p, skies: { ...base.skies, ...p.skies } };
};
/** One long line in several, broken where a reader would: after a space, a comma, a bracket. */
export const fold = (s: string, cols: number): string[] => {
  const out: string[] = [];
  let q = s;
  while (q.length > cols) {
    const at = [...q.slice(0, cols + 1).matchAll(/[ ,;(){}/]/g)].map((m) => m.index + (m[0] === ' ' ? 0 : 1)).filter((k) => k <= cols),
      k = at.length && at.at(-1)! > cols * 0.45 ? at.at(-1)! : cols;
    out.push(q.slice(0, k).trimEnd());
    q = `  ${q.slice(k).trimStart()}`;
    if (q.trim() === '') return out;
  }
  return [...out, q];
};
export class Posters {
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera();
  private quad = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(2, 2), sky);
  private board = new THREE.Scene();
  private ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private add = new THREE.ShaderMaterial({
    uniforms: { t: { value: null } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=texture2D(t,u);}',
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    depthTest: false,
    depthWrite: false,
  });
  private over = document.createElement('canvas');
  private overTex = new THREE.CanvasTexture(this.over);
  private one?: THREE.WebGLRenderTarget;
  private sum?: THREE.WebGLRenderTarget;
  private size = '';
  private plates: Printed[] = [];
  private boxes: Box[] | null = null;
  readonly palette: Palette;
  constructor(
    private renderer: THREE.WebGLRenderer,
    private film: Film,
    private look: PosterLook,
    private inks: Inks,
  ) {
    this.quad.frustumCulled = false;
    this.board.add(this.quad);
    this.overTex.colorSpace = THREE.NoColorSpace;
    this.overTex.premultiplyAlpha = true;
    this.overTex.generateMipmaps = false;
    this.overTex.minFilter = THREE.LinearFilter;
    this.palette = paletteOf(look.palette);
  }
  private get tall() {
    return this.film.W < 1080;
  }
  /** Units of the paper: a tall sheet is 1350 of them high, a wide one 1080. */
  private get units() {
    return this.tall ? 1350 : 1080;
  }
  private async asset(kit: Kit, file: string) {
    const t = (await kit.asset(file)).clone();
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 16;
    t.needsUpdate = true;
    return t;
  }
  /** What goes on the journey: the real thing of the program, with a small case. */
  private async traveller(kit: Kit, own?: unknown): Promise<(high?: number) => THREE.Group> {
    const { kind, file, text: words } = this.look.traveller,
      t = things(this.palette, this.look.journey, this.inks.fonts),
      p = this.palette;
    if (kind === 'own') {
      if (typeof own !== 'function')
        throw new Error('look.json says the traveller is your own. Then world.mjs has to give back { traveller: (high) => a thing }');
      return (high = 1.5) => {
        const o = own(high) as THREE.Object3D;
        if (!o?.isObject3D) throw new Error('world.mjs: traveller(high) did not give back a thing');
        return group(inked(o));
      };
    }
    const tex = file ? await this.asset(kit, file) : undefined,
      im = tex?.image as HTMLImageElement | undefined,
      whole = kind === 'thing' && im ? cutOut(im) : undefined,
      lines = (c: C, w: number, h: number, size: number, colour: string, x = w * 0.08, y0 = h * 0.12) => {
        // Real lines are often very long. They go on in the next line, and the letters are as large as the sheet lets them be, or nobody can read them.
        const from = (words ?? '').split('\n'),
          set = (z: number) => from.flatMap((q) => fold(q, Math.floor((w * 0.84) / (z * 0.6)))),
          fits = (z: number) => {
            const q = set(z);
            return q.length * z * 1.45 <= h * 0.8 && Math.max(...q.map((x) => x.length)) * z * 0.6 <= w * 0.84;
          };
        let z = size * 1.9;
        while (z > size && !fits(z)) z -= 2;
        const l = set(z).slice(0, 22);
        z = Math.min(z, (w * 0.84) / (Math.max(1, ...l.map((q) => q.length)) * 0.6));
        l.forEach((q, i) => {
          const y = y0 + z + i * z * 1.45;
          if (y < h * 0.95) text(c, q, x, y, z, { font: this.inks.fonts.code, weight: 400, align: 'left', colour });
        });
      },
      bag = () => {
        const g = group(mesh(box(0.36, 0.27, 0.13), t.red()), mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20, Math.PI), t.red(), 0, 0.14, 0));
        g.position.set(0, 0.14, 0.06);
        return g;
      };
    return (high = 1.5) => {
      const g = new THREE.Group();
      if (kind === 'person') {
        g.add(t.person(1, { high: 1.4 }));
      } else if (whole) {
        // The thing itself, as it is: no sheet behind it, and no case.
        const h = 1.4,
          w = (h * whole.width) / whole.height;
        g.add(
          card(
            w,
            h,
            printed(whole.width, whole.height, (c) => c.drawImage(whole, 0, 0)),
            { cut: 0.3, even: 0.85, spray: 0.3, clear: true },
          ).translateY(h / 2),
        );
      } else if (kind === 'parcel') {
        const w = 1.15,
          h = 0.9;
        g.add(
          mesh(box(w, h, 0.8), t.brass({ span: [0.2, 1] }), 0, h / 2, 0),
          mesh(box(w * 1.01, 0.12, 0.81), t.red(), 0, h / 2, 0),
          mesh(box(0.12, h * 1.01, 0.81), t.red(), -w * 0.28, h / 2, 0),
        );
        const m = printed(640, 420, (c, W, H) => {
          plate(c, 6, 6, W - 12, H - 12, '#fbf0d6', p.accent, 18);
          if (im) {
            const k = Math.min((W - 60) / im.width, (H - 60) / im.height);
            c.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
          } else lines(c, W, H, 56, p.ink);
        });
        g.add(
          card(0.74, 0.485, m, { cut: 0.2, clear: true })
            .translateX(0.1)
            .translateY(h * 0.52)
            .translateZ(0.42),
        );
        g.scale.setScalar(1.25);
      } else if (kind === 'letter') {
        const w = 1.5,
          h = 0.98,
          m = printed(1050, 686, (c, W, H) => {
            c.fillStyle = '#f7ecd4';
            c.fillRect(0, 0, W, H);
            const n = 26;
            for (let i = 0; i < n; i++) {
              c.fillStyle = i % 2 ? p.accent : p.body[1];
              for (const y of [0, H - 24]) {
                c.beginPath();
                c.moveTo((i * W) / n + 10, y);
                c.lineTo(((i + 0.62) * W) / n + 10, y);
                c.lineTo(((i + 0.62) * W) / n - 6, y + 24);
                c.lineTo((i * W) / n - 6, y + 24);
                c.fill();
              }
            }
            if (im) {
              const k = Math.min((W * 0.5) / im.width, (H * 0.6) / im.height);
              c.drawImage(im, W * 0.08, H * 0.2, im.width * k, im.height * k);
            } else lines(c, W * 0.78, H, 62, p.ink, W * 0.07, H * 0.24);
            plate(c, W * 0.8, H * 0.1, W * 0.14, H * 0.27, p.accent, '#fbf0d6', 4);
          });
        g.add(mesh(box(w, h, 0.05), spray.ink(['#a98e6a', '#e6d3a8', '#f7ecd4']), 0, h / 2 + 0.1, -0.03), card(w, h, m, PAPER).translateY(h / 2 + 0.1));
        g.add(bag().translateX(w / 2 + 0.2));
      } else {
        // A sheet of the real thing, or a card with the real text on it.
        const ratio = im ? clamp(im.height / im.width, 0.62, 1.42) : kind === 'card' ? 0.72 : 1.41,
          w = ratio < 1 ? 1.45 : 0.98,
          h = w * ratio,
          m = printed(1200, Math.round(1200 * ratio), (c, W, H) => {
            const dark = kind === 'card' && !im;
            c.fillStyle = dark ? p.ink : '#ffffff';
            c.fillRect(0, 0, W, H);
            if (dark) {
              // A light edge, or it is lost in the dark.
              c.strokeStyle = p.gold;
              c.lineWidth = 26;
              c.strokeRect(13, 13, W - 26, H - 26);
            }
            if (im) {
              // A page that is longer shows its upper part.
              const k = W / im.width;
              c.drawImage(im, 0, 0, W, im.height * k);
            } else lines(c, W, H, dark ? 74 : 60, dark ? p.gold : p.ink);
          });
        g.add(
          card(w, h, m, ratio < 1 ? { ...PAPER, cut: 0.5 } : PAPER).translateY(h / 2 + 0.17),
          mesh(box(w, h, 0.03), spray.ink(['#8a6a3c', '#d6bb84', '#f7e6c0']), 0, h / 2 + 0.17, -0.025),
          bag().translateX(w / 2 + 0.17),
        );
      }
      const b = new THREE.Box3().setFromObject(g),
        // As high as asked, but never much wider than that: a flat parcel must not cover the picture.
        s = Math.min(high / (b.max.y - Math.min(0, b.min.y)), (high * 1.12) / (b.max.x - b.min.x));
      g.scale.multiplyScalar(s);
      return group(g);
    };
  }
  /** What a scene has on its table, also for the world they share. */
  bench() {
    return {
      THREE,
      make: { ...journey },
      press: { ...spray },
      p: this.palette,
      fonts: this.inks.fonts,
      t: things(this.palette, this.look.journey, this.inks.fonts),
    };
  }
  async load(kit: Kit, bring: (p: string) => Promise<unknown>, data: (id: string) => boolean, world: Record<string, unknown>) {
    paperIs(this.palette.paper);
    all.how.value = HOW[this.look.press ?? 'spray'] ?? 0;
    const later: (() => void)[] = [],
      traveller = await this.traveller(kit, world.traveller),
      t = things(this.palette, this.look.journey, this.inks.fonts);
    for (const s of this.film.scenes) {
      const where = `shots/${s.id}.${data(s.id) ? 'json' : 'mjs'}`,
        d = (await bring(where).catch((e) => {
          throw new Error(`${where}: ${(e as Error).message}`);
        })) as { default?: (Base & Record<string, unknown>) | { build: (s: unknown) => Promise<Plate> | Plate } };
      if (!d.default) throw new Error(`${where} has no default export`);
      const lines = s.said?.lines ?? [],
        titles = (s.words ?? []).filter((w) => /display|title/.test(w.role ?? '')),
        others = (s.words ?? []).filter((w) => !/display|title/.test(w.role ?? '')),
        setting: Setting = {
          t,
          p: this.palette,
          fonts: this.inks.fonts,
          journey: this.look.journey,
          W: this.film.W,
          tall: this.tall,
          len: s.seconds,
          scene: s.id,
          lines: lines.length,
          // A scene that says less than a picture asks for still gets sensible times.
          say: (i) => lines[i - 1]?.from ?? (lines.length ? Math.min(s.seconds - 1.5, lines.at(-1)!.to + (i - lines.length) * 0.8) : (s.seconds * i) / 4),
          said: (i) => lines[i - 1]?.to ?? lines.at(-1)?.to ?? s.seconds * 0.7,
          traveller,
          asset: (f) => this.asset(kit, f),
          text: (f) => kit.text(f),
          sky: (name, or, more = {}) => ({ ...this.palette.skies[name ?? or], ...more }),
          write: (c, q, x, y, size, o = {}) => this.write(c, q, x, y, size, o),
          shoot: (id, second, width) => {
            const q = this.film.scenes.find((v) => v.id === id);
            if (!q) throw new Error(`there is no scene "${id}"`);
            const src = this.draw([q.start + second], width, 8),
              c = document.createElement('canvas');
            Object.assign(c, { width: src.width, height: src.height });
            c.getContext('2d')!.drawImage(src, 0, 0);
            return c;
          },
          later: (f) => later.push(f),
          scenes: this.film.scenes.map((q) => ({
            id: q.id,
            seconds: q.seconds,
            ...(q.words?.some((w) => /display|title/.test(w.role ?? '')) ? { place: 'yes' } : {}),
          })),
        };
      let plate: Plate,
        name = 'own';
      if ('build' in d.default && typeof d.default.build === 'function') {
        plate = await d.default.build({
          ...setting,
          ...time,
          THREE,
          kit,
          world,
          press: { ...spray },
          make: { ...journey },
          giant: (g: keyof typeof GIANTS, say?: string) => giant(g, t, say),
          picture: (q: Base & Record<string, unknown>) => this.ready(setting, q, where),
        });
        if (!(plate?.root as THREE.Object3D)?.isObject3D || typeof plate.place !== 'function')
          throw new Error(`${where}: build(s) has to give back { root, place: (t) => ({ cam: { eye, look }, sky }), over? }`);
      } else {
        const q = d.default as Base & Record<string, unknown>;
        name = q.picture;
        const last = name === 'depart',
          own = last
            ? {
                title: titles[0]?.text ?? '',
                tagline: others.find((w) => !/code|small/.test(w.role ?? ''))?.text ?? '',
                address: others.find((w) => w.role === 'small')?.text,
                start: others.find((w) => w.role === 'code')?.text,
              }
            : { name: titles[0]?.text, line: others[0]?.text };
        plate = await this.ready(setting, { ...own, ...q } as never, where);
      }
      plate.root.visible = false;
      this.scene.add(plate.root);
      this.plates.push({ start: s.start, seconds: s.seconds, id: s.id, plate, words: s.words ?? [], last: name === 'depart', name });
    }
    this.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !(o as THREE.InstancedMesh).isInstancedMesh) o.frustumCulled = false;
    });
    for (const f of later) f();
  }
  private ready(s: Setting, d: Base & Record<string, unknown>, where: string): Promise<Plate> {
    const make = (PLATES as Record<string, (s: Setting, d: never) => Promise<Plate>>)[d.picture];
    if (!make)
      throw new Error(
        `${where}: there is no picture "${d.picture}". There are: ${Object.keys(PLATES).join(', ')}. Or export default { build(s) { … } } for one of your own.`,
      );
    return make(s, d as never).catch((e) => {
      throw new Error(`${where} (${d.picture}): ${(e as Error).message}`);
    });
  }
  /** Text over the picture. When the picture is measured, it is remembered where it stands. */
  private write(c: C, s: string, x: number, y: number, size: number, o: TextHow & { back?: string }) {
    const r = text(c, s, x, y, size, o);
    // What is still fading in is not measured: it is dim because it is on its way.
    if (this.boxes && s.trim() && c.globalAlpha > 0.97) {
      const m = c.getTransform(),
        k = this.over.height / 1080;
      this.boxes.push({
        text: s,
        role: r.size > 60 ? 'display' : 'line',
        x: (m.a * r.x + m.e) / k,
        y: (m.d * (y - r.size * 0.74) + m.f) / k,
        w: (m.a * r.w) / k,
        h: (m.d * r.size * 0.78) / k,
        size: (m.d * r.size) / k,
        ink: o.colour ?? '#000000',
        k: c.globalAlpha,
      } as Box);
    }
    return r;
  }
  /** The title at the foot of the poster comes from the words of the script. */
  private foot(c: C, q: Printed, t: number) {
    if (q.last || !q.words.length) return;
    const W = this.film.W,
      p = this.palette,
      f = this.inks.fonts,
      k = (w: Printed['words'][number]) => ease(t, w.from, w.from + 0.4) * (w.to > q.seconds - 0.4 ? 1 : 1 - ease(t, w.to - 0.3, w.to)),
      big = q.words.filter((w) => /display|title/.test(w.role ?? '')),
      small = q.words.filter((w) => !/display|title/.test(w.role ?? '')),
      first = Math.min(...q.words.map((w) => w.from)),
      end = Math.max(...q.words.map((w) => w.to)),
      up = ease(t, first - 0.25, first + 0.35) * (end > q.seconds - 0.4 ? 1 : 1 - ease(t, end - 0.35, end)),
      two = this.tall && big.length > 0 && small.length > 0,
      h = this.tall ? (big.length ? (two ? 196 : 150) : 112) : big.length ? 150 : 108,
      y = 1080 - 27 - h * up;
    if (up <= 0) return;
    c.save();
    c.fillStyle = p.ink;
    c.fillRect(0, y, W, h + 40);
    c.fillStyle = p.gold;
    c.fillRect(0, y, W, 5);
    c.beginPath();
    c.rect(0, y, W, h);
    c.clip();
    for (const w of big) {
      c.globalAlpha = k(w) * up;
      if (c.globalAlpha < 0.01) continue;
      if (this.tall)
        this.write(c, w.text, W / 2, y + (two ? 116 : 112), 112, { font: f.head, weight: 700, colour: '#fdf0cf', gap: 4, max: W - 110, back: p.ink });
      else
        this.write(c, w.text, small.length ? 80 : W / 2, y + 112, 112, {
          font: f.head,
          weight: 700,
          align: small.length ? 'left' : 'center',
          colour: '#fdf0cf',
          gap: 4,
          max: small.length ? W * 0.5 : W - 160,
          back: p.ink,
        });
    }
    for (const w of small) {
      c.globalAlpha = k(w) * up;
      if (c.globalAlpha < 0.01) continue;
      if (this.tall || !big.length)
        this.write(c, w.text, W / 2, y + (two ? 166 : 70), two ? 34 : 42, {
          font: f.body,
          weight: 600,
          colour: big.length ? p.red[2] : '#fdf0cf',
          gap: 0.5,
          max: W - 110,
          back: p.ink,
        });
      else this.write(c, w.text, W - 80, y + 92, 42, { font: f.body, weight: 600, align: 'right', colour: p.red[2], gap: 0.5, max: W * 0.4, back: p.ink });
    }
    c.restore();
  }
  private pass(m: THREE.Material, to: THREE.WebGLRenderTarget | null, clear: boolean) {
    const r = this.renderer;
    this.quad.material = m;
    r.setRenderTarget(to);
    r.autoClear = clear;
    r.render(this.board, this.ortho);
  }
  at(T: number) {
    return this.plates.findLast((x) => T >= x.start - 1e-6) ?? this.plates[0]!;
  }
  draw(times: number[], w: number, samples: number, words = true): HTMLCanvasElement {
    const r = this.renderer,
      h = Math.round((w * 1080) / this.film.W / 2) * 2,
      k = h / this.units,
      keep = { tone: r.toneMapping, out: r.outputColorSpace, clear: r.autoClear, ratio: r.getPixelRatio() };
    r.toneMapping = THREE.NoToneMapping;
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.setPixelRatio(1);
    r.setSize(w, h, false);
    if (this.size !== `${w}x${h}`) {
      this.size = `${w}x${h}`;
      this.one?.dispose();
      this.sum?.dispose();
      this.one = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
      this.sum = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: false });
      this.overTex.dispose();
      Object.assign(this.over, { width: w, height: h });
    }
    all.px.value = 1.25 * k;
    sky.uniforms.size!.value.set(w, h);
    r.setRenderTarget(this.sum!);
    r.setClearColor('#000', 0);
    r.clear();
    const each = Math.max(1, Math.round(samples / times.length)),
      cam = this.camera;
    let i = 0,
      L: Seen = { cam: { eye: [0, 0, 1], look: [0, 0, 0] } },
      q = this.plates[0]!;
    const from = this.at(times[0]!);
    for (const T0 of times) {
      // One picture shows one scene. The shutter does not stay open across a cut.
      const T = Math.min(T0, from.start + from.seconds - 1e-4);
      q = from;
      for (const x of this.plates) x.plate.root.visible = x === q;
      L = q.plate.place(T - q.start);
      if (!L?.cam?.eye || !L.cam.look) throw new Error(`shots/${q.id}.mjs: place(t) has to give back { cam: { eye: [x, y, z], look: [x, y, z] }, sky }`);
      const bad = [...L.cam.eye, ...L.cam.look].some((v) => !Number.isFinite(v));
      if (bad) throw new Error(`shots/${q.id}.mjs: the camera is nowhere at second ${(T - q.start).toFixed(1)}: ${JSON.stringify(L.cam)}`);
      (all.sun.value as THREE.Vector3).set(...(L.sun ?? [-0.4, 0.7, 0.6])).normalize();
      all.haze.value.setStyle(L.haze ?? L.sky?.inks[2] ?? '#000000', THREE.LinearSRGBColorSpace);
      all.reach.value.set(...(L.reach ?? [1e4, 2e4]));
      paintSky(L.sky ?? this.palette.skies.night);
      cam.aspect = w / h;
      cam.fov = L.cam.fov ?? 40;
      cam.near = 0.05;
      cam.far = 900;
      cam.position.set(...L.cam.eye);
      cam.up.set(Math.sin(L.cam.roll ?? 0), Math.cos(L.cam.roll ?? 0), 0);
      cam.lookAt(...L.cam.look);
      cam.updateMatrixWorld();
      const up = new THREE.Quaternion();
      q.plate.root.traverse((o) => {
        if (!o.userData.faces) return;
        // Also inside something that is turned itself.
        o.quaternion.copy(cam.quaternion);
        if (o.parent) o.quaternion.premultiply(o.parent.getWorldQuaternion(up).invert());
      });
      for (let j = 0; j < each; j++) {
        i++;
        cam.setViewOffset(w, h, halton(i, 2) - 0.5 + (L.cam.shift?.[0] ?? 0) * w, halton(i, 3) - 0.5 + (L.cam.shift?.[1] ?? 0) * h, w, h);
        cam.updateProjectionMatrix();
        this.pass(sky, this.one!, true);
        r.autoClear = false;
        r.render(this.scene, cam);
        this.add.uniforms.t!.value = this.one!.texture;
        this.pass(this.add, this.sum!, false);
      }
    }
    cam.setViewOffset(w, h, (L.cam.shift?.[0] ?? 0) * w, (L.cam.shift?.[1] ?? 0) * h, w, h);
    cam.updateProjectionMatrix();
    const c = this.over.getContext('2d')!,
      v = new THREE.Vector3(),
      t = Math.min(times[0]!, from.start + from.seconds - 1e-4) - from.start;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.clearRect(0, 0, w, h);
    c.scale(h / 1080, h / 1080);
    c.save();
    from.plate.over?.(c, t, (x, y, z) => {
      v.set(x, y, z).project(cam);
      return [((v.x + 1) * this.film.W) / 2, (1 - v.y) * 540];
    });
    c.restore();
    if (words) this.foot(c, from, t);
    this.overTex.needsUpdate = true;
    const u = print.uniforms;
    u.t!.value = this.sum!.texture;
    u.n!.value = i;
    u.over!.value = this.overTex;
    u.size!.value.set(w, h);
    u.k!.value = k;
    u.black!.value = L.black ?? 0;
    u.margin!.value = L.margin ?? 34;
    this.pass(print, null, true);
    r.toneMapping = keep.tone;
    r.outputColorSpace = keep.out;
    r.autoClear = keep.clear;
    r.setPixelRatio(keep.ratio);
    return r.domElement;
  }
  /** A moment, with what the checks want to know about it. */
  shoot(times: number[], w: number, samples: number, measure: boolean, words = true) {
    this.boxes = measure ? [] : null;
    const picture = this.draw(times, w, samples, words),
      boxes = this.boxes ?? [],
      q = this.at(times[0]!),
      photos: { file: string; sharp: number; wide: number }[] = [];
    this.boxes = null;
    if (measure) {
      const a = new THREE.Vector3(),
        b = new THREE.Vector3();
      q.plate.root.traverseVisible((o) => {
        const f = o.userData.photo as { file: string; px: number; w: number } | undefined;
        if (!f) return;
        o.localToWorld(a.set(-f.w / 2, 0, 0)).project(this.camera);
        o.localToWorld(b.set(f.w / 2, 0, 0)).project(this.camera);
        const long = (Math.abs(b.x - a.x) * this.film.W) / 2;
        photos.push({ file: f.file, sharp: long / f.px, wide: long / this.film.W });
      });
    }
    return { picture, boxes, photos, scene: q.id, name: q.name };
  }
}
