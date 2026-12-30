// The third way to draw: a real page, with real type, sharp and flat. The browser lays it out, a camera moves over it.
// A shot gives the html once. Before every picture the page is put back as it was, so `play` only says how it is at second t.
import { arrive, clamp, ease, smooth } from './time.ts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface PageView {
  /** What to look at: a selector, or a place in the page. Without it, the whole picture. */
  at?: string | Rect;
  /** How much of the picture it fills, 0.1 to 1. */
  fill?: number;
  /** Where it stands in the picture: 0.2 is right of the middle (or below it). */
  side?: number;
  lift?: number;
  roll?: number;
  /** Degrees. The page leans back (nod) or turns its side to us (yaw), as a sheet on a table does. */
  nod?: number;
  yaw?: number;
}
export interface PageShot {
  html: string | ((w: Record<string, unknown>, kit: unknown) => string);
  css?: string | ((w: Record<string, unknown>, kit: unknown) => string);
  play?: (t: number, p: Page, w: Record<string, unknown>, kit: unknown, length: number) => void;
}
type Kept = [Element, [string, string][], ChildNode[]] | [CharacterData, string];

const SVG = 'http://www.w3.org/2000/svg',
  BASE = `
:host { all: initial; }
*, *::before, *::after { box-sizing: border-box; animation: none !important; transition: none !important; caret-color: transparent; }
.stage { position: absolute; inset: 0; overflow: hidden; background: var(--ground); color: var(--ink); font: var(--body-weight) 40px/1.35 var(--body); }
.world { position: absolute; inset: 0; transform-origin: 0 0; transform-style: preserve-3d; }
h1, h2, h3, p, ul, ol, table, figure, pre, dl, dd { margin: 0; padding: 0; font: inherit; } ul, ol { list-style: none; }
.display, .title { font-family: var(--head); font-weight: var(--head-weight); text-wrap: balance; }
.display { font-size: 150px; line-height: .98; letter-spacing: -.02em; } .title { font-size: 92px; line-height: 1.05; letter-spacing: -.015em; }
.line { font-size: 48px; } .small { font-size: 34px; color: var(--quiet); } code, pre, .code { font-family: var(--code); }
img { display: block; max-width: none; } table { border-collapse: collapse; }
.marks { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }`;

export class Page {
  readonly host = document.createElement('div');
  private stage = document.createElement('div');
  private kept: Kept[] = [];
  /** Numbers that run: what they say in the end. */
  private ends = new Map<Element, string>();
  /** Which texts of the script have a place of their own in the html: data-word="0" is the first. */
  readonly homes = new Map<number, HTMLElement>();
  private world: HTMLElement;
  private marks: SVGSVGElement;
  constructor(
    readonly name: string,
    html: string,
    css: string,
    vars: Record<string, string>,
    readonly W: number,
    base: string,
  ) {
    const root = this.host.attachShadow({ mode: 'open' }),
      style = document.createElement('style');
    this.host.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:1080px;transform-origin:0 0;`;
    for (const [k, v] of Object.entries(vars)) this.host.style.setProperty(k, v);
    const own = (s: string) => s.replace(/(["'(=])(?:\.?\/)?(?:film\/)?assets\//g, `$1${base}assets/`);
    style.textContent = `${BASE}\n${own(css)}`;
    this.stage.className = 'stage';
    this.stage.innerHTML = own(html);
    if (this.stage.querySelector('script')) throw new Error(`shots/${name}.mjs: a script in the html does not run. Put it in play(t, p)`);
    // Everything the camera moves is in one layer. Things with the class "fixed" stay where they are.
    let world = this.stage.querySelector<HTMLElement>(':scope > .world');
    if (!world) {
      world = document.createElement('div');
      world.className = 'world';
      world.append(...[...this.stage.childNodes].filter((n) => !(n instanceof Element && n.classList.contains('fixed'))));
      this.stage.prepend(world);
    }
    this.world = world;
    for (const e of this.stage.querySelectorAll<HTMLElement>('[data-word]')) this.homes.set(Number(e.dataset.word), e);
    this.marks = document.createElementNS(SVG, 'svg');
    this.marks.setAttribute('class', 'marks');
    this.marks.setAttribute('width', '1');
    this.marks.setAttribute('height', '1');
    world.append(this.marks);
    root.append(style, this.stage);
  }
  async ready() {
    await Promise.all(
      [...this.stage.querySelectorAll('img')].map((i) =>
        i.decode().catch(() => {
          throw new Error(`shots/${this.name}.mjs: the picture ${i.getAttribute('src')?.replace(/^\/film\//, 'film/')} is not there`);
        }),
      ),
    );
    const walk = document.createTreeWalker(this.stage, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n: Node | null = this.stage; n; n = walk.nextNode())
      this.kept.push(
        n instanceof Element ? [n, [...n.attributes].map((a) => [a.name, a.value]), [...n.childNodes]] : [n as CharacterData, (n as CharacterData).data],
      );
  }
  /** As it was built. */
  reset() {
    this.ends.clear();
    for (const k of this.kept) {
      if (k.length === 2) {
        if (k[0].data !== k[1]) k[0].data = k[1];
        continue;
      }
      const [e, attributes, children] = k;
      if (e.childNodes.length !== children.length || children.some((c, i) => e.childNodes[i] !== c)) e.replaceChildren(...children);
      for (const a of [...e.attributes]) if (!attributes.some(([n]) => n === a.name)) e.removeAttribute(a.name);
      for (const [n, v] of attributes) if (e.getAttribute(n) !== v) e.setAttribute(n, v);
    }
  }
  /** The first element for a selector. A wrong selector says so instead of doing nothing. */
  $ = <T extends HTMLElement = HTMLElement>(what: string | Element): T => {
    const e = typeof what === 'string' ? this.stage.querySelector(what) : what;
    if (!e) throw new Error(`shots/${this.name}.mjs: nothing in the html is "${what}"`);
    return e as T;
  };
  all = (what: string | Element | Element[]): HTMLElement[] => {
    if (typeof what !== 'string') return [what].flat() as HTMLElement[];
    const a = [...this.stage.querySelectorAll<HTMLElement>(what)];
    if (!a.length) throw new Error(`shots/${this.name}.mjs: nothing in the html is "${what}"`);
    return a;
  };
  /** Where something stands in the page, however the camera looks at it. */
  box = (what: string | Element): Rect => {
    const e = this.$(what),
      before = this.world.style.transform;
    this.world.style.transform = 'none';
    const k = this.host.getBoundingClientRect().width / this.W || 1,
      o = this.host.getBoundingClientRect(),
      r = e.getBoundingClientRect();
    this.world.style.transform = before;
    return { x: (r.x - o.x) / k, y: (r.y - o.y) / k, w: r.width / k, h: r.height / k };
  };
  /** Moves, scales, turns, fades or blurs. x and y in pixels of a picture that is 1080 high, turn in degrees. */
  put = (
    what: string | Element | Element[],
    how: { x?: number; y?: number; z?: number; nod?: number; yaw?: number; scale?: number; turn?: number; fade?: number; blur?: number },
  ) => {
    for (const e of this.all(what)) {
      const deep = how.z || how.nod || how.yaw;
      if (deep) for (let q = e.parentElement; q && q !== this.stage; q = q.parentElement) q.style.transformStyle = 'preserve-3d';
      e.style.transform = `translate${deep ? `3d(${how.x ?? 0}px, ${how.y ?? 0}px, ${how.z ?? 0}px) rotateX(${how.nod ?? 0}deg) rotateY(${how.yaw ?? 0}deg)` : `(${how.x ?? 0}px, ${how.y ?? 0}px)`} rotate(${how.turn ?? 0}deg) scale(${how.scale ?? 1})`;
      if (getComputedStyle(e).display === 'inline') e.style.display = 'inline-block';
      if (how.fade !== undefined) e.style.opacity = String(clamp(how.fade));
      if (how.blur) e.style.filter = `blur(${how.blur}px)`;
    }
  };
  /** Things arrive one after the other: from below, a little, and then they are there. */
  arrive = (
    t: number,
    what: string | Element | Element[],
    from: number,
    how: { every?: number; seconds?: number; x?: number; y?: number; scale?: number } = {},
  ) => {
    this.all(what).forEach((e, i) => {
      const a = from + i * (how.every ?? 0.12),
        k = arrive(t, a, a + (how.seconds ?? 0.7)),
        s = how.scale ?? 1;
      this.put(e, { x: (how.x ?? 0) * (1 - k), y: (how.y ?? 40) * (1 - k), scale: s + (1 - s) * k, fade: ease(t, a, a + (how.seconds ?? 0.7) * 0.6) });
    });
  };
  /** Lifts things off the page, one above the other, each with its own shadow. Give the camera a nod or a yaw, or nobody sees it. */
  lift = (what: string | Element | Element[], k: number, how: { high?: number; step?: number } = {}) => {
    if (k <= 0) return;
    this.all(what).forEach((e, i) => {
      const z = k * ((how.high ?? 90) + i * (how.step ?? 0));
      this.put(e, { z });
      e.style.boxShadow = `0 ${(z * 0.25).toFixed(1)}px ${(z * 0.5).toFixed(1)}px rgba(0, 0, 0, ${(0.28 * clamp(k)).toFixed(3)})`;
    });
  };
  leave = (t: number, what: string | Element | Element[], from: number, seconds = 0.4) => {
    if (t < from) return;
    for (const e of this.all(what)) e.style.opacity = String((1 - ease(t, from, from + seconds)) * Number(e.style.opacity || 1));
  };
  /** Letter by letter, or word by word. The layout never moves. */
  write = (t: number, what: string, from: number, how: { every?: number; by?: 'letter' | 'word' } = {}) => {
    const by = how.by ?? 'word',
      every = how.every ?? (by === 'word' ? 0.09 : 0.035);
    let i = 0;
    for (const e of this.all(what)) {
      const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
        texts: Text[] = [];
      while (walk.nextNode()) texts.push(walk.currentNode as Text);
      for (const n of texts)
        n.replaceWith(
          ...(by === 'word' ? n.data.split(/(\s+)/) : [...n.data]).map((s) => {
            if (!s.trim()) return document.createTextNode(s);
            const q = document.createElement('span'),
              k = ease(t, from + i * every, from + i * every + (by === 'word' ? 0.3 : 0.02));
            i++;
            q.textContent = s;
            q.style.opacity = String(k);
            return q;
          }),
        );
    }
  };
  /** A number that runs up and is right at the end. */
  count = (t: number, what: string, from: number, to: number, value: number, how: { start?: number; digits?: number; group?: string } = {}) => {
    const say = (v: number) => {
      const [a, b] = v.toFixed(how.digits ?? 0).split('.') as [string, string?];
      return a.replace(/\B(?=(\d{3})+(?!\d))/g, how.group ?? ',') + (b ? `.${b}` : '');
    };
    const e = this.$(what);
    e.textContent = say((how.start ?? 0) + (value - (how.start ?? 0)) * arrive(t, from, to));
    this.ends.set(e, say(value));
  };
  private path(d: string, colour: string, width: number, k: number, fill?: string) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    p.setAttribute('pathLength', '1');
    p.setAttribute('fill', fill ?? 'none');
    p.setAttribute('stroke', colour);
    p.setAttribute('stroke-width', String(width));
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    if (k < 1) p.setAttribute('stroke-dasharray', `${k} 2`);
    this.marks.append(p);
    return p;
  }
  /** A line that is drawn as far as k: past things (selectors) or through points [x, y] of the page. It leaves on the right of a thing and ends left of the last one, so that it never strikes through what is written there. */
  trace = (
    through: (string | Element | [number, number])[],
    k: number,
    how: { colour?: string; width?: number; bend?: number; dots?: number; side?: 'right' | 'left' | 'middle' } = {},
  ) => {
    if (k <= 0) return;
    const c = how.colour ?? 'var(--accent)',
      w = how.width ?? 6,
      points = through.map((x, i): [number, number] => {
        if (Array.isArray(x)) return x;
        const b = this.box(x),
          last = i > 0 && i === through.length - 1,
          side = how.side ?? 'right',
          at = side === 'middle' ? 'middle' : last ? (side === 'right' ? 'left' : 'right') : side;
        return [at === 'middle' ? b.x + b.w / 2 : at === 'right' ? b.x + b.w + 14 + w : b.x - 14 - w, b.y + b.h / 2];
      }),
      bend = how.bend ?? 0.18;
    let d = `M${points[0]}`;
    const lengths = [0];
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1]!, points[i]!],
        s = i % 2 ? 1 : -1,
        m = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend * s, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend * s];
      d += ` Q${m} ${b}`;
      lengths.push(lengths.at(-1)! + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    this.path(d, c, w, Math.min(1, k));
    if (how.dots !== 0)
      points.forEach(([x, y], i) => {
        const at = lengths[i]! / (lengths.at(-1) || 1);
        if (k < at) return;
        const o = document.createElementNS(SVG, 'circle');
        o.setAttribute('cx', String(x));
        o.setAttribute('cy', String(y));
        o.setAttribute('r', String((how.dots ?? w * 1.7) * smooth(clamp((k - at) * 12 + 0.3))));
        o.setAttribute('fill', c);
        this.marks.append(o);
      });
  };
  /** A frame around something, drawn as far as k. `ring` is an oval, `under` a line below it, `fill` a colour behind the frame. */
  mark = (
    what: string | Element,
    k: number,
    how: { colour?: string; width?: number; air?: number; round?: number; kind?: 'frame' | 'ring' | 'under'; fill?: string } = {},
  ) => {
    if (k <= 0) return;
    const b = this.box(what),
      a = how.air ?? 14,
      [x, y, w, h] = [b.x - a, b.y - a, b.w + 2 * a, b.h + 2 * a],
      r = Math.min(how.round ?? 10, w / 2, h / 2),
      d =
        how.kind === 'under'
          ? `M${x} ${y + h}H${x + w}`
          : how.kind === 'ring'
            ? `M${x + w * 0.1} ${y + h * 0.2}C${x + w * 0.45} ${y - h * 0.22} ${x + w * 1.08} ${y - h * 0.05} ${x + w} ${y + h * 0.55}C${x + w * 0.94} ${y + h * 1.2} ${x + w * 0.08} ${y + h * 1.18} ${x} ${y + h * 0.62}C${x - w * 0.04} ${y + h * 0.3} ${x + w * 0.1} ${y + h * 0.08} ${x + w * 0.3} ${y - h * 0.02}`
            : `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}`;
    const p = this.path(d, how.colour ?? 'var(--accent)', how.width ?? 6, Math.min(1, k), how.fill);
    if (how.fill) p.setAttribute('fill-opacity', String(0.22 * clamp(k)));
  };
  /** The camera over the page: [[0, {}], [3, { at: '#total', fill: 0.6 }]]. It rests at each view and moves softly between them. */
  camera = (t: number, keys: [number, PageView][]) => {
    const view = (v: PageView) => {
        const b = v.at === undefined ? { x: 0, y: 0, w: this.W, h: 1080 } : typeof v.at === 'string' ? this.box(v.at) : v.at,
          f = v.fill ?? (v.at === undefined ? 1 : 0.6),
          s = Math.min((this.W * f) / Math.max(1, b.w), (1080 * f) / Math.max(1, b.h));
        return { x: b.x + b.w / 2, y: b.y + b.h / 2, s, side: v.side ?? 0, lift: v.lift ?? 0, roll: v.roll ?? 0, nod: v.nod ?? 0, yaw: v.yaw ?? 0 };
      },
      list = [...keys].sort((a, b) => a[0] - b[0]);
    if (!list.length) return;
    const n = Math.max(
        0,
        list.findLastIndex((k) => k[0] <= t),
      ),
      a = view(list[n]![1]),
      to = list[n + 1],
      b = to ? view(to[1]) : a,
      // The last two seconds before a key are the way to it.
      k = to ? ease(t, Math.max(list[n]![0], to[0] - 2.2), to[0]) : 0,
      m = (p: number, q: number) => p + (q - p) * k,
      s = Math.exp(m(Math.log(a.s), Math.log(b.s))) * (1 + 0.012 * smooth(clamp((t - list[n]![0]) / 8))),
      // The place follows the scale, so that a move closer goes straight to its aim.
      j = Math.abs(b.s / a.s - 1) > 0.02 ? (1 / a.s - 1 / Math.exp(m(Math.log(a.s), Math.log(b.s)))) / (1 / a.s - 1 / b.s) : k,
      x = a.x + (b.x - a.x) * j,
      y = a.y + (b.y - a.y) * j;
    this.world.style.transform = `translate(${this.W * (0.5 + m(a.side, b.side))}px, ${1080 * (0.5 + m(a.lift, b.lift))}px) ${a.nod || b.nod || a.yaw || b.yaw ? `perspective(2600px) rotateX(${m(a.nod, b.nod)}deg) rotateY(${m(a.yaw, b.yaw)}deg) ` : ''}rotate(${m(a.roll, b.roll)}deg) scale(${s}) translate(${-x}px, ${-y}px)`;
  };
  /** Every piece of text that can be seen, where it is on the picture, and pictures of the real thing. */
  read() {
    const o = this.host.getBoundingClientRect(),
      k = o.width / this.W || 1,
      texts: { text: string; x: number; y: number; w: number; h: number; size: number; ink: string; k: number; head: boolean; meant: boolean }[] = [],
      photos: { file: string; sharp: number }[] = [],
      seen = (e: Element) => {
        let v = 1;
        for (let q: Element | null = e; q && q !== this.stage; q = q.parentElement) {
          const c = getComputedStyle(q);
          if (c.visibility === 'hidden' || c.display === 'none') return 0;
          if (/blur\((?!0)/.test(c.filter)) v *= 0.5;
          v *= Number(c.opacity);
        }
        return v;
      };
    // A piece of text is what one block says, also when its words are single spans.
    const blocks = new Map<Element, Text[]>(),
      walk = document.createTreeWalker(this.stage, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = walk.currentNode as Text;
      if (!n.data.trim()) continue;
      let e = n.parentElement!;
      while (e.parentElement && e.parentElement !== this.stage && getComputedStyle(e).display === 'inline') e = e.parentElement;
      blocks.set(e, [...(blocks.get(e) ?? []), n]);
    }
    for (const [e, list] of blocks) {
      const r = document.createRange();
      const size = Number.parseFloat(getComputedStyle(list[0]!.parentElement!).fontSize);
      let [x0, y0, x1, y1, v, air] = [9e9, 9e9, -9e9, -9e9, 1, 0];
      for (const n of list) {
        r.selectNodeContents(n);
        const b = r.getBoundingClientRect();
        [x0, y0, x1, y1] = [Math.min(x0, b.left), Math.min(y0, b.top), Math.max(x1, b.right), Math.max(y1, b.bottom)];
        // A row of letters is measured with the air above and below it. Only the letters count.
        air = Math.max(air, r.getClientRects()[0]?.height ?? 0);
        v = Math.min(v, seen(n.parentElement!));
      }
      const c = getComputedStyle(list[0]!.parentElement!),
        // The scale of the camera and of everything around it.
        zoom =
          e instanceof HTMLElement && e.offsetWidth
            ? e.getBoundingClientRect().width / e.offsetWidth / k
            : // Letters in an svg are as large as its viewBox makes them.
              e instanceof SVGGraphicsElement
              ? Math.hypot(e.getScreenCTM()?.a ?? k, e.getScreenCTM()?.b ?? 0) / k
              : 1;
      const trim = Math.max(0, (air - size * zoom * k * 0.86) / 2);
      y0 += trim;
      y1 -= trim;
      if (v < 0.05 || x1 <= o.left || y1 <= o.top || x0 >= o.right || y0 >= o.bottom) continue;
      const [, R, G, B] = /(\d+)[, ]+(\d+)[, ]+(\d+)/.exec(c.color) ?? [0, 0, 0, 0];
      texts.push({
        text: (this.ends.get(e) ?? this.ends.get(list[0]!.parentElement!) ?? list.map((n) => n.data).join('')).replace(/\s+/g, ' ').trim().slice(0, 90),
        x: (x0 - o.left) / k,
        y: (y0 - o.top) / k,
        w: (x1 - x0) / k,
        h: (y1 - y0) / k,
        size: Number.parseFloat(c.fontSize) * zoom,
        ink: `#${[R, G, B].map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`,
        k: v,
        head: Number.parseFloat(c.fontSize) * zoom >= 60,
        // Pale because that is the fault the film is showing.
        meant: !!e.closest('[data-faint]'),
      });
    }
    for (const i of this.stage.querySelectorAll('img')) {
      const b = i.getBoundingClientRect(),
        src = i.getAttribute('src') ?? '';
      if (b.width && !/\.svg/.test(src) && seen(i) > 0.5 && b.right > o.left && b.left < o.right && b.bottom > o.top && b.top < o.bottom)
        photos.push({ file: src.replace(/^.*assets\//, '').replace(/\?.*/, ''), sharp: b.width / k / i.naturalWidth });
    }
    const h = this.stage.querySelector('[data-hero]')?.getBoundingClientRect(),
      hero = h && {
        w: Math.max(0, Math.min(h.right, o.right) - Math.max(h.left, o.left)) / o.width,
        h: Math.max(0, Math.min(h.bottom, o.bottom) - Math.max(h.top, o.top)) / o.height,
      };
    // The colour most of the edge of the picture has: what somebody would call the background.
    const root = this.host.shadowRoot!,
      seenAt = new Map<string, number>();
    for (const [x, y] of [0.02, 0.27, 0.5, 0.73, 0.98].flatMap((v) => [
      [v, 0.02],
      [v, 0.98],
      [0.02, v],
      [0.98, v],
    ]) as [number, number][]) {
      let e: Element | null | undefined = root.elementsFromPoint(o.left + x * o.width, o.top + y * o.height).find((q) => this.stage.contains(q));
      while (e && /^(transparent|rgba\(.*, 0\))$/.test(getComputedStyle(e).backgroundColor)) e = e.parentElement;
      const c = e ? getComputedStyle(e).backgroundColor : '';
      if (c) seenAt.set(c, (seenAt.get(c) ?? 0) + 1);
    }
    const ground = [...seenAt].sort((a, b) => b[1] - a[1])[0]?.[0],
      deep = [this.world, ...this.world.querySelectorAll<HTMLElement>('[style*="3d"], [style*="perspective"]')].some((e) =>
        /rotate[XY]\(-?(?!0deg)|matrix3d/.test(e.style.transform),
      );
    return {
      texts,
      photos,
      ground,
      deep,
      hollow: !!h && (h.width < 1 || h.height < 1),
      hero: hero ? +Math.max(hero.w * (hero.h > 0 ? 1 : 0), hero.h * (hero.w > 0 ? 1 : 0)).toFixed(3) : undefined,
    };
  }
}
