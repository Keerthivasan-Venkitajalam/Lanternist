// The third way to draw: a real page, with real type, sharp and flat. The browser lays it out, a camera moves over it.
// A shot gives the html once. Before every picture the page is put back as it was, so `play` only says how it is at second t.
import * as air from './air.ts';
import { glass, type P3, type Part } from './glass.ts';
import type { Cover } from './studio.ts';
import { arrive, chance, clamp, ease, mix, smooth } from './time.ts';

const linear = (v: number) => (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4),
  bright = (r: number, g: number, b: number) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b),
  against = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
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
/** Where the light stands. Everything outside of it steps back. */
export interface PageLight {
  /** A selector, or a place in the page. Without it, the whole page is lit. */
  at?: string | Element | Rect;
  /** How dark the rest becomes, 0 to 0.8. */
  dim?: number;
  /** Room around the thing. */
  air?: number;
}
/** What is said in a scene: the sentences with their seconds, and how loud the voice is, thirty times a second from the start of the scene. */
export interface Said {
  lines: { text: string; from: number; to: number }[];
  loud?: number[];
}
export interface PageShot {
  html: string | ((w: Record<string, unknown>, kit: unknown) => string);
  css?: string | ((w: Record<string, unknown>, kit: unknown) => string);
  play?: (t: number, p: Page, w: Record<string, unknown>, kit: unknown, length: number) => void;
  /** Where the camera of the place is, second by second. The place stands behind every page that does not say `place: false`. */
  views?: object | ((w: Record<string, unknown>, kit: unknown) => object);
  place?: false | Behind;
}
type Kept = [Element, [string, string][], ChildNode[]] | [CharacterData, string];

const SVG = 'http://www.w3.org/2000/svg',
  // Without a trace of grain a dark ground falls into bands, and every colour looks like a slide.
  GRAIN = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 -.36"/></filter><rect width="320" height="320" filter="url(#g)" opacity=".2"/></svg>`,
  )}`,
  BASE = `
:host { all: initial; }
*, *::before, *::after { box-sizing: border-box; animation: none !important; transition: none !important; caret-color: transparent; }
.stage { position: absolute; inset: 0; overflow: hidden; background: var(--ground); color: var(--ink); font: var(--body-weight) 40px/1.35 var(--body); }
.world { position: absolute; inset: 0; transform-origin: 0 0; transform-style: preserve-3d; }
h1, h2, h3, p, ul, ol, table, figure, pre, dl, dd { margin: 0; padding: 0; font: inherit; } ul, ol { list-style: none; }
.display, .title { font-family: var(--head); font-weight: var(--head-weight); text-wrap: balance; }
.display { font-size: 150px; line-height: .98; letter-spacing: -.02em; } .title { font-size: 92px; line-height: 1.05; letter-spacing: -.015em; }
.stage { isolation: isolate; }
.stage::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; background: radial-gradient(ellipse 75% 85% at 58% 38%, rgba(255,255,255,.075), rgba(255,255,255,0) 70%); }
.stage::after { content: ""; position: absolute; inset: 0; z-index: 50; pointer-events: none; background: radial-gradient(ellipse 78% 82% at 50% 48%, rgba(0,0,0,0) 48%, rgba(0,0,0,.42)), url("${GRAIN}"); }
.stage.plain::before, .stage.plain::after { display: none; }
.sheet { background: #fbfaf6; color: #17181c; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,.22), 0 18px 40px rgba(0,0,0,.2), 0 60px 120px rgba(0,0,0,.28); }
.sheet::after { content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: inherit; background: linear-gradient(108deg, rgba(255,255,255,.16), rgba(255,255,255,0) 34%, rgba(10,12,30,.13)); }
.eyebrow { font: 600 28px/1.3 var(--body); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
.panel { padding: 30px 36px; border-radius: 18px; border: 2px solid color-mix(in srgb, currentColor 18%, transparent); background: color-mix(in srgb, currentColor 6%, transparent); box-shadow: 0 30px 70px rgba(0,0,0,.22); }
[data-log] { display: flex; flex-direction: column; justify-content: flex-end; min-height: 460px; font: 500 34px/1.3 var(--code); }
.said { margin: 0 0 12px; padding-left: 62px; text-indent: -62px; } .said b { display: inline-block; width: 62px; text-indent: 0; color: var(--accent); font-weight: 600; } .said b:empty { display: none; }
.chip { display: inline-block; padding: 6px 18px; border-radius: 99px; font: 600 30px/1.3 var(--body); border: 2px solid currentColor; background: color-mix(in srgb, currentColor 14%, transparent); }
.left, .right { position: absolute; top: 90px; bottom: 90px; display: flex; flex-direction: column; justify-content: center; gap: 28px; }
.left { left: 5.2%; width: 34%; } .right { left: 44%; right: 5.2%; }
[data-voice] { font: 500 44px/1.3 var(--head); min-height: 2.6em; text-wrap: balance; } [data-voice]:not(:empty) { border-left: 5px solid var(--accent); padding-left: 24px; }
[data-wave] { display: block; height: 90px; color: var(--accent); } [data-wave] svg { display: block; width: 100%; height: 100%; }
.beam { position: absolute; pointer-events: none; border-radius: 14px; }
.line { font-size: 48px; } .small { font-size: 34px; color: var(--quiet); } code, pre, .code { font-family: var(--code); }
img { display: block; max-width: none; } table { border-collapse: collapse; }
.air { position: absolute; pointer-events: none; }
.glass { position: relative; padding: 34px 40px; border-radius: 22px; color: var(--ink); background: linear-gradient(160deg, color-mix(in srgb, var(--c, var(--accent)) 26%, #0b0d14), #0b0d14 62%); border: 2px solid color-mix(in srgb, var(--c, var(--accent)) 46%, transparent); border-top: 5px solid var(--c, var(--accent)); box-shadow: 0 -14px 60px -18px var(--c, var(--accent)), 0 40px 90px rgba(0,0,0,.5); }
.huge { font: 700 250px/1 var(--head); letter-spacing: -.02em; white-space: nowrap; font-variant-numeric: tabular-nums; }
.middle { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px; text-align: center; }
.window { position: relative; padding-top: 58px; border-radius: 16px; overflow: hidden; background: #e7e8ec; box-shadow: 0 0 0 1px rgba(255,255,255,.2), 0 50px 130px rgba(0,0,0,.6); }
.window::before { content: ""; position: absolute; left: 24px; top: 20px; width: 18px; height: 18px; border-radius: 50%; background: #ff5f57; box-shadow: 30px 0 #febc2e, 60px 0 #28c840; }
.window::after { content: attr(data-title); position: absolute; left: 130px; right: 130px; top: 12px; font: 500 22px/34px var(--body); text-align: center; color: #4a4d57; background: #fff; border-radius: 9px; }
.ending { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; text-align: center; }
.ending .logo { height: 250px; margin-bottom: 22px; } .ending .name { font: 700 150px/1 var(--head); letter-spacing: -.03em; } .ending .line { font-size: 46px; } .ending .code { font-size: 36px; color: var(--quiet); }
.ending ul { display: flex; gap: 34px; margin: 14px 0; padding: 0; list-style: none; font: 600 30px/1.3 var(--body); } .ending li { min-width: 130px; padding-top: 14px; border-top: 5px solid var(--c, var(--accent)); }
.mood { position: absolute; inset: 0; pointer-events: none; }
.parade { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; } .parade > * { position: absolute; }
.marks { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }`;

type C2 = CanvasRenderingContext2D;
export interface Behind {
  /** The place, as in kit.set('name', …). */
  set?: string;
  light?: string | object;
  room?: object;
  /** The object of the film, if it stands in this place. */
  thing?: object;
  /** What goes through it. */
  through?: object;
}
/** From where the camera of the place looks. */
type Seen = { yaw: number; pitch: number; wide: number; at: [number, number, number]; set: string };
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
  /** What the light leaves out, in the page, and how dark it is there. */
  private dark?: { x: number; y: number; w: number; h: number; dim: number };
  private looked = false;
  private leans = false;
  /** What happened in the air in this picture: become, beam, parade, apart. */
  /** Photographs the room of the film. The stage gives it to every page. */
  behind?: (
    path: object,
    t: number,
    how: Behind,
  ) => {
    picture: HTMLCanvasElement;
    at: (p: never) => [number, number];
    printed: Cover;
    box: (o: never) => Rect;
    view: Seen;
    photos: () => { file: string; sharp: number; wide: number; near?: number; part?: boolean }[];
  };
  /** How much of a part of the picture is taken by printed things of the place. */
  private printed?: Cover;
  private seenFrom?: Seen;
  private shows?: () => { file: string; sharp: number; wide: number; near?: number; part?: boolean }[];
  /** The place of the film: what world.mjs gives back as `place`. */
  home: Behind & { views?: object } = {};
  /** Photographs a solid thing alone. The stage gives it to every page. */
  take?: (
    thing: object,
    yaw: number,
    pitch: number,
    lit: number,
  ) => { picture: HTMLCanvasElement; side: number; w: number; h: number; at: (p: P3) => [number, number] };
  readonly did = new Set<string>();
  /** The largest the object stood in this picture, as a part of its height. */
  stood = 0;
  private skies: { back?: C2; front?: C2; dust?: C2 } = {};
  private eye: [number, number] = [0, 0];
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
    this.dark = undefined;
    this.printed = this.seenFrom = this.shows = undefined;
    this.looked = this.leans = false;
    this.skies = {};
    this.did.clear();
    this.stood = 0;
    this.eye = [0, 0];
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
    if (!(e instanceof Element))
      throw new Error(`shots/${this.name}.mjs: this takes one selector or one element, not ${Array.isArray(e) ? 'a list' : typeof e}`);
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
    const last = say(value),
      k = clamp((t - from) / Math.max(0.01, to - from));
    this.ends.set(e, last);
    // A sum that is stopped halfway is a wrong sum, and somebody will stop there. So the figures settle one after the other, from the left, and what is not settled yet is pale.
    if (how.start === undefined) {
      const open = [...last].map((c, i) => [c, i] as const).filter(([c]) => /\d/.test(c)),
        firm = open.length * k,
        turn = Math.floor(t * 24);
      let n = 0;
      e.replaceChildren(
        ...[...last].map((c) => {
          const q = document.createElement('span');
          const waits = /\d/.test(c) && n++ >= firm;
          q.textContent = waits ? String(Math.floor(chance(turn + n * 7, 91) * 10)) : c;
          if (waits) q.style.opacity = '0.16';
          return q;
        }),
      );
      return;
    }
    e.textContent = say(how.start + (value - how.start) * arrive(t, from, to));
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
  /** Where the letters in it are. A line of text is as wide as the page, but nobody sees that. */
  private letters(what: string | Element): Rect {
    const e = this.$(what);
    if (e.querySelector('img, svg, canvas') || !e.textContent?.trim() || getComputedStyle(e).display === 'inline') return this.box(e);
    const own = getComputedStyle(e);
    if (own.boxShadow !== 'none' || !/, 0\)$|transparent/.test(own.backgroundColor)) return this.box(e);
    const r = document.createRange();
    r.selectNodeContents(e);
    const a = this.where(r);
    return a.w > 1 && a.h > 1 ? a : this.box(e);
  }
  /** The light over the page: [[0, {}], [2, { at: '#total', dim: 0.6 }], [5, {}]]. It moves to each place at its second. What stands in it is bright, the rest steps back. */
  light = (t: number, keys: [number, PageLight][], over = 0.7) => {
    const whole = { x: -400, y: -400, w: this.W + 800, h: 1880, dim: 0, round: 14, soft: 60 },
      of = (l: PageLight) => {
        if (l.at === undefined) return whole;
        const place = typeof l.at === 'object' && 'w' in l.at ? l.at : undefined,
          b = place ?? this.letters(l.at as string | Element),
          own = place ? undefined : getComputedStyle(this.$(l.at as string | Element)),
          // A card is cut out along its own edge. Round a line of text there is a little air, or a lighter frame would stand in the dark.
          card = !!own && (own.boxShadow !== 'none' || Number.parseFloat(own.borderRadius) > 8) && !/, 0\)$|transparent/.test(own.backgroundColor),
          // A solid thing has no straight edges: round it the light is a wide, soft pool.
          solid = !place && 'object' in (this.$(l.at as string | Element) as HTMLElement).dataset,
          a = card ? 0 : (l.air ?? (solid ? 50 : 14));
        return {
          round: card ? Number.parseFloat(own!.borderRadius) || 0 : solid ? 900 : Math.min(b.w, b.h) / 2 + a,
          // A sharp edge on a dark ground is a band, and a band looks like a mistake.
          soft: card ? 4 : solid ? 190 : Math.min(170, 40 + b.h * 0.6),
          x: b.x - a,
          y: b.y - a,
          w: b.w + 2 * a,
          h: b.h + 2 * a,
          dim: Math.min(0.86, Math.max(0.5, l.dim ?? 0.76)),
        };
      },
      list = [...keys].sort((a, b) => a[0] - b[0]),
      n = list.findLastIndex((k) => k[0] <= t);
    if (n < 0) return;
    const b = of(list[n]![1]),
      a = n ? of(list[n - 1]![1]) : b,
      k = ease(t, list[n]![0], list[n]![0] + over),
      // From everywhere to one place the edge does not have to travel in from outside the picture.
      from = a.dim ? a : { ...b, x: b.x - 160, y: b.y - 160, w: b.w + 320, h: b.h + 320, dim: 0 },
      to = b.dim ? b : { ...a, x: a.x - 160, y: a.y - 160, w: a.w + 320, h: a.h + 320, dim: 0 },
      r = {
        x: mix(from.x, to.x, k),
        y: mix(from.y, to.y, k),
        w: mix(from.w, to.w, k),
        h: mix(from.h, to.h, k),
        dim: mix(from.dim, to.dim, k),
        round: to.round,
        soft: to.soft,
      };
    if (r.dim < 0.004) return;
    this.dark = r;
    const e = document.createElement('div');
    e.className = 'beam';
    e.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;border-radius:${r.round}px;box-shadow:0 0 ${r.soft}px 5000px rgba(6,8,20,${r.dim.toFixed(3)})`;
    this.world.insertBefore(e, this.marks);
  };
  /** Goes through things in an order, one after the other: a reader, a check, a queue. The light follows, a line is drawn from each to the next, and it says which one it is at, counted from 0 (-1 before the first). */
  follow = (
    t: number,
    what: string | Element[],
    from: number,
    how: { every?: number; colour?: string; dim?: number; line?: boolean; numbers?: boolean; width?: number; side?: 'left' | 'middle' } = {},
  ) => {
    const list = this.all(what),
      every = how.every ?? 0.5,
      at = Math.min(list.length - 1, Math.floor((t - from) / every)),
      c = how.colour ?? 'var(--accent)';
    if (at < 0) return -1;
    if (how.dim !== 0)
      this.light(
        t,
        [[from - 0.8, {}], ...list.slice(0, at + 1).map((e, i): [number, PageLight] => [from + i * every, { at: e, air: 12, dim: how.dim ?? 0.8 }])],
        Math.min(0.7, every * 0.5),
      );
    for (const [i, e] of list.slice(0, at + 1).entries())
      this.mark(e, 1, { colour: c, width: i === at ? 5 : 2, air: 8, round: 6, fill: i === at ? c : undefined });
    if (how.line !== false && at > 0) {
      const k = ease(t, from + at * every, from + (at + 0.55) * every),
        points = list.slice(0, at + 1).map((e): [number, number] => {
          const b = this.box(e);
          return [how.side === 'middle' ? b.x + b.w / 2 : b.x - 32, b.y + b.h / 2];
        }),
        long = points.map((p, i) => (i ? Math.hypot(p[0] - points[i - 1]![0], p[1] - points[i - 1]![1]) : 0)),
        sum = long.reduce((a, b) => a + b, 0) || 1;
      this.trace(points, (sum - long.at(-1)! * (1 - k)) / sum, { colour: c, width: how.width ?? 5, bend: 0.1, dots: 8 });
    }
    if (how.numbers !== false)
      for (const [i, e] of list.slice(0, at + 1).entries()) {
        const b = this.box(e),
          x = b.x - (how.side === 'middle' ? 0 : 32),
          y = how.side === 'middle' ? b.y : b.y + b.h / 2,
          size = i === at ? 22 : 17,
          ball = document.createElementNS(SVG, 'circle'),
          n = document.createElementNS(SVG, 'text');
        ball.setAttribute('cx', String(x));
        ball.setAttribute('cy', String(y));
        ball.setAttribute('r', String(size));
        ball.style.fill = c;
        n.setAttribute('x', String(x));
        n.setAttribute('y', String(y + size * 0.38));
        n.setAttribute('text-anchor', 'middle');
        n.style.cssText = `font:700 ${size * 1.12}px var(--body);fill:var(--ground)`;
        n.textContent = String(i + 1);
        this.marks.append(ball, n);
      }
    return at;
  };
  /** What a machine says, line after line, beside the thing it reads: the newest line is bright, the older ones step back and go. `at` is what p.follow gave back. */
  log = (where: string, lines: string[], at: number, how: { keep?: number; numbers?: boolean } = {}) => {
    const keep = how.keep ?? 7;
    this.$(where).replaceChildren(
      ...lines
        .slice(0, at + 1)
        .slice(-keep)
        .map((text, i, all) => {
          const p = document.createElement('p'),
            n = document.createElement('b');
          p.className = i === all.length - 1 ? 'said now' : 'said';
          p.style.opacity = String(i === all.length - 1 ? 1 : 0.4 + (0.4 * (i + 1)) / all.length);
          n.textContent = how.numbers === false ? '' : String(at - all.length + i + 2);
          p.append(n, text);
          return p;
        }),
    );
  };
  /** Takes the thing apart: it leans back, and its parts come off it in layers, each with its shadow. k from 0 to 1. The strongest picture for "this is what is inside". */
  apart = (sheet: string, parts: string, k: number, how: { nod?: number; yaw?: number; high?: number; step?: number } = {}) => {
    this.put(sheet, { nod: (how.nod ?? 16) * k, yaw: (how.yaw ?? -26) * k });
    this.lift(parts, k, { high: how.high ?? 70, step: how.step ?? 22 });
    this.leans ||= k > 0.3;
    if (k > 0.3) this.did.add('apart');
  };
  /** A bar of light goes over a thing from top to bottom, between two seconds. What it has passed is there: `reveal` names those parts. */
  scan = (t: number, what: string | Element, from: number, to: number, how: { reveal?: string; colour?: string } = {}) => {
    const b = this.box(what),
      k = clamp((t - from) / (to - from)),
      y = b.y + b.h * k;
    if (how.reveal)
      for (const e of this.all(how.reveal)) {
        const r = this.box(e);
        e.style.opacity = String(t < from ? 0 : smooth(clamp((y - r.y - r.h / 2) / 60 + (k >= 1 ? 1 : 0))));
      }
    if (k <= 0 || k >= 1) return k;
    const e = document.createElement('div'),
      c = how.colour ?? 'var(--accent)';
    e.className = 'beam';
    e.style.cssText = `left:${b.x}px;top:${y - 170}px;width:${b.w}px;height:170px;border-radius:0;border-bottom:4px solid ${c};background:linear-gradient(transparent, color-mix(in srgb, ${c} 34%, transparent));clip-path:inset(${Math.max(0, b.y - y + 170)}px 0 0 0)`;
    this.world.insertBefore(e, this.marks);
    return k;
  };
  /** The sentence that is being said, its words lit one by one, and the line of the voice. The engine calls it for every page. */
  speak(t: number, said: Said) {
    const now = said.lines.findLast((l) => t >= l.from - 0.05 && t < l.to + 1.1);
    for (const e of this.stage.querySelectorAll<HTMLElement>('[data-voice]')) {
      // Most people read the film. In front of a place the sentence is never smaller than this.
      if (this.printed && Number.parseFloat(getComputedStyle(e).fontSize) < 46) e.style.fontSize = '46px';
      // The line at their side belongs to words that begin at the left.
      if (!/^(start|left|justify)/.test(getComputedStyle(e).textAlign)) Object.assign(e.style, { borderLeft: '0', paddingLeft: '0' });
      if (!now) {
        e.replaceChildren();
        continue;
      }
      const words = now.text.split(/\s+/),
        all = words.reduce((a, w) => a + w.length + 2, 0);
      let sum = 0;
      e.replaceChildren(
        ...words.map((w) => {
          const q = document.createElement('span'),
            at = now.from + ((now.to - now.from) * sum) / all;
          sum += w.length + 2;
          q.textContent = `${w} `;
          q.style.opacity = String(0.5 + 0.5 * ease(t, at - 0.06, at + 0.14));
          return q;
        }),
      );
    }
    for (const e of this.stage.querySelectorAll<HTMLElement>('[data-wave]')) {
      const n = Number(e.dataset.wave) || 56,
        svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('viewBox', `0 0 ${n * 10} 100`);
      svg.setAttribute('preserveAspectRatio', 'none');
      for (let i = 0; i < n; i++) {
        const s = t - (n - i) * 0.055,
          speaks = said.lines.some((l) => s >= l.from && s <= l.to),
          loud = said.loud ? (said.loud[Math.round(s * 30)] ?? 0) : speaks ? 0.3 + 0.7 * Math.abs(Math.sin(s * 9.1) * Math.sin(s * 23.7 + 1)) : 0,
          h = 4 + 92 * clamp(loud),
          r = document.createElementNS(SVG, 'rect');
        r.setAttribute('x', String(i * 10 + 2.5));
        r.setAttribute('y', String(50 - h / 2));
        r.setAttribute('width', '5');
        r.setAttribute('height', String(h));
        r.setAttribute('rx', '2.5');
        r.setAttribute('fill', 'currentColor');
        r.setAttribute('opacity', String(0.35 + 0.65 * (i / n)));
        svg.append(r);
      }
      e.replaceChildren(svg);
    }
  }
  /** Where the hero stands in the picture now, for the scene that comes after. */
  hero() {
    const e = this.stage.querySelector('[data-hero]'),
      o = this.host.getBoundingClientRect(),
      k = o.width / this.W || 1,
      r = e?.getBoundingClientRect();
    return r && r.width > 40 && r.height > 20 ? { x: (r.x - o.x) / k, y: (r.y - o.y) / k, w: r.width / k, h: r.height / k } : undefined;
  }
  /** The page comes in where the last scene left the hero, and goes to its own place from there. */
  carry(from: Rect, k: number) {
    const to = this.hero();
    if (!to) return;
    const s0 = Math.sqrt((from.w * from.h) / (to.w * to.h));
    if (s0 < 0.15 || s0 > 7) return;
    const s = Math.exp(Math.log(s0) * (1 - k)),
      c = (r: Rect) => [r.x + r.w / 2, r.y + r.h / 2] as const,
      [ax, ay] = c(from),
      [bx, by] = c(to);
    this.world.style.transform = `translate(${mix(ax, bx, k) - s * bx}px, ${mix(ay, by, k) - s * by}px) scale(${s}) ${this.world.style.transform}`;
  }
  /** A camera that nobody told anything still breathes a little. */
  rest(t: number) {
    if (!this.looked) this.camera(t, [[0, {}]]);
    // A room is never empty. Dust and one shaft of light stand between us and a dark ground.
    if (this.stage.querySelector('[data-still]') || this.stage.classList.contains('plain')) return;
    const ground = air.rgb(getComputedStyle(this.stage).backgroundColor);
    if (0.3 * ground[0] + 0.59 * ground[1] + 0.11 * ground[2] > 110) return;
    const c = this.sky('dust'),
      warm: air.Rgb = [mix(ground[0], 255, 0.8), mix(ground[1], 255, 0.8), mix(ground[2], 255, 0.8)];
    air.shaft(c, this.W, t, warm);
    air.dust(c, this.W, t, warm, this.eye);
  }
  /** A canvas in the page: behind the things, before them, or behind everything. */
  private sky(which: 'back' | 'front' | 'dust'): C2 {
    const had = this.skies[which];
    if (had) return had;
    const e = document.createElement('canvas'),
      far = which === 'dust' ? { x: 0, y: 0 } : air.OUT;
    e.className = 'air';
    e.width = this.W + 2 * far.x;
    e.height = 1080 + 2 * far.y;
    e.style.cssText = `left:${-far.x}px;top:${-far.y}px`;
    if (which === 'dust') this.stage.prepend(e);
    else if (which === 'back') this.world.prepend(e);
    else this.world.insertBefore(e, this.marks);
    const c = e.getContext('2d')!;
    c.translate(far.x, far.y);
    this.skies[which] = c;
    return c;
  }
  private colour(c: string | undefined, e?: Element) {
    const s = getComputedStyle(e ?? this.stage),
      name = /^var\((--[\w-]+)\)$/.exec(c ?? '')?.[1];
    return air.rgb(name ? s.getPropertyValue(name).trim() : (c ?? (s.getPropertyValue('--c').trim() || s.getPropertyValue('--accent').trim())));
  }
  /** One thing falls into thousands of grains, they fly, and are another thing: a page becomes data, a pile becomes one line. `to` can be several things, then it is shared out among them. */
  become = (
    t: number,
    from: string | Element,
    to: string | Element | Element[],
    at: number,
    how: { seconds?: number; grains?: number; swirl?: number; size?: number; by?: [number, number] } = {},
  ) => {
    const a = this.$(from),
      olds = typeof from === 'string' ? this.all(from) : [a],
      list = this.all(to),
      k = clamp((t - at) / (how.seconds ?? 2.4)),
      place = (e: Element | Range) => (e instanceof Element ? this.box(e) : this.where(e));
    if (k > 0) this.did.add('become');
    if (how.by && k > 0) this.did.add('through');
    if (k > 0 && k < 1) {
      const n = Math.round(Math.min(16000, how.grains ?? 9000)),
        each = Math.floor(n / list.length),
        out = olds.flatMap((e, i) =>
          air.grains(e, Math.floor(((i + 1) * each * list.length) / olds.length) - Math.floor((i * each * list.length) / olds.length), place),
        ),
        c = this.sky('front');
      // Every part of the first thing goes to every one of the others.
      list.forEach((e, i) => {
        air.fly(
          c,
          out.filter((_, j) => j % list.length === i),
          air.grains(e, each, place, 7 + i),
          k,
          { swirl: how.swirl ?? 150, size: how.size ?? 2.6, by: how.by },
        );
      });
    }
    const veil = (e: HTMLElement, gone: number, dir: string) => {
      e.style.visibility = gone >= 1 ? 'hidden' : '';
      e.style.maskImage = gone <= 0 || gone >= 1 ? '' : `linear-gradient(90deg, ${dir === 'out' ? 'transparent, #000' : '#000, transparent'})`;
      if (gone > 0 && gone < 1) {
        const p = dir === 'out' ? gone * 130 - 30 : (1 - gone) * 130 - 30,
          [p0, p1] = [`${p.toFixed(1)}%`, `${(p + 30).toFixed(1)}%`];
        e.style.maskImage = dir === 'out' ? `linear-gradient(90deg, transparent ${p0}, #000 ${p1})` : `linear-gradient(90deg, #000 ${p0}, transparent ${p1})`;
      }
    };
    for (const e of olds) veil(e, clamp(k / 0.5), 'out');
    for (const e of list) veil(e, 1 - clamp((k - 0.52) / 0.44), 'in');
    return k;
  };
  /** Where a piece of text stands in the page. */
  private where(r: Range): Rect {
    const before = this.world.style.transform;
    this.world.style.transform = 'none';
    const o = this.host.getBoundingClientRect(),
      k = o.width / this.W || 1,
      b = r.getBoundingClientRect();
    this.world.style.transform = before;
    return { x: (b.x - o.x) / k, y: (b.y - o.y) / k, w: b.width / k, h: b.height / k };
  }
  /** A beam of light goes from one thing to another, or to several at once, and stays. Each has the colour of the thing it reaches (`--c` in its style) or `colour`. */
  beam = (
    t: number,
    from: string | Element | [number, number],
    to: string | Element | Element[],
    at: number,
    how: { seconds?: number; every?: number; colour?: string; width?: number; until?: number } = {},
  ) => {
    if (t < at) return;
    const off = how.until === undefined ? 1 : 1 - ease(t, how.until, how.until + 0.5);
    if (off <= 0) return;
    this.did.add('beam');
    const c = this.sky('back'),
      mid = (b: Rect): [number, number] => [b.x + b.w / 2, b.y + b.h / 2],
      a = Array.isArray(from) ? from : mid(this.box(from));
    if (!a.every(Number.isFinite)) throw new Error(`shots/${this.name}.mjs: p.beam starts from a selector, an element or [x, y] in pixels of the page`);
    c.globalAlpha = off;
    this.all(to).forEach((e, i) => {
      const s = at + i * (how.every ?? 0.08),
        k = ease(t, s, s + (how.seconds ?? 0.9)),
        b = this.box(e),
        [x, y] = mid(b),
        dx = x - a[0],
        dy = y - a[1],
        // It ends at the edge of the thing, on the side it comes from.
        f = Math.min(Math.abs(dx) > 1 ? b.w / 2 / Math.abs(dx) : 9, Math.abs(dy) > 1 ? b.h / 2 / Math.abs(dy) : 9, 0.9);
      air.shine(c, a, [x - dx * f, y - dy * f], k, this.colour(how.colour, e), { width: how.width ?? 5, t, salt: 60 + i * 5 });
    });
    c.globalAlpha = 1;
  };
  /** What the room feels like: red while it is wrong, green when it is right. The ground stays the same, light of that colour fills it, and the accent goes with it. [second, colour or null]. */
  mood = (t: number, keys: [number, string | null][]) => {
    const list = [...keys].sort((a, b) => a[0] - b[0]),
      n = list.findLastIndex((x) => x[0] <= t);
    if (n < 0) return;
    const now = list[n]!,
      was = list[n - 1]?.[1],
      k = n ? ease(t, now[0], now[0] + 0.7) : 1;
    for (const [c, o] of [[was, 1 - k] as const, [now[1], k] as const]) {
      if (!c || o <= 0) continue;
      const [r, g, b] = this.colour(c),
        e = document.createElement('div');
      e.className = 'mood';
      e.style.background = `radial-gradient(ellipse 95% 100% at 50% 44%, rgba(${r * 0.62},${g * 0.62},${b * 0.62},.42), rgba(${r * 0.4},${g * 0.4},${b * 0.4},.2) 78%)`;
      e.style.opacity = String(o);
      // In a real place the light falls into the dark. Laid over everything it made white paper pink.
      if (this.printed) e.style.mixBlendMode = 'screen';
      this.world.before(e);
    }
    if (now[1] && k > 0.3) this.stage.style.setProperty('--accent', `rgb(${this.colour(now[1]).join(',')})`);
    if (now[1]) this.did.add('mood');
  };
  /** Light comes together from the whole room and is a thing: a logo, a name, a number. */
  gather = (t: number, what: string | Element, at: number, how: { seconds?: number; grains?: number; size?: number } = {}) => {
    const e = this.$(what),
      k = clamp((t - at) / (how.seconds ?? 1.8));
    if (k > 0) this.did.add('gather');
    if (k > 0 && k < 1) {
      const to = air.grains(e, how.grains ?? 6000, (q) => (q instanceof Element ? this.box(q) : this.where(q)), 17),
        c = this.box(e),
        [x, y] = [c.x + c.w / 2, c.y + c.h / 2],
        from = to.map((g, i) => {
          const a = chance(i, 71) * 6.283,
            r = 260 + 900 * chance(i, 72) ** 0.6;
          return { ...g, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7 };
        });
      air.fly(this.sky('front'), from, to, k, { swirl: 120, size: how.size ?? 2.4 });
      air.glow(this.sky('back'), x, y, Math.max(c.w, c.h) * (0.6 + 0.9 * k), this.colour(undefined, e), 0.8 * Math.sin(Math.PI * k));
    }
    e.style.opacity = String(ease(k, 0.68, 0.98));
    return k;
  };
  /** A soft light that comes out of a thing, 0 to 1. */
  glow = (what: string | Element | Element[], k: number, colour?: string) => {
    if (k <= 0) return;
    for (const e of this.all(what)) {
      const b = this.box(e);
      air.glow(this.sky('back'), b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h) * 0.95, this.colour(colour, e), 0.75 * k);
    }
  };
  /** Things pass by in the depth of the room, one after the other: the one it is about stands in front, large and sharp, the others wait behind it. For everything a project makes or can do. They go in a `<div class="parade">`. Gives back the index in front. */
  parade = (t: number, what: string | Element[], from: number, how: { every?: number; wide?: number; deep?: number } = {}) => {
    const list = this.all(what),
      every = how.every ?? 1.6,
      at = clamp((t - from) / every, 0, list.length - 1),
      n = Math.floor(at),
      // It rests at each of them, and goes on quickly.
      now = n + smooth(clamp((at - n - 0.62) / 0.38)),
      wide = how.wide ?? Math.max(560, Math.max(...list.map((e) => e.offsetWidth)) * 1.12);
    this.did.add('parade');
    list.forEach((e, i) => {
      const d = i - now,
        far = Math.min(3, Math.abs(d)),
        z = -(how.deep ?? 420) * far;
      this.put(e, {
        x: Math.sign(d) * wide * Math.min(3, Math.abs(d)) - e.offsetWidth / 2,
        y: -e.offsetHeight / 2,
        z,
        yaw: -26 * clamp(d, -1, 1),
        fade: far > 2.6 ? 0 : 1 - 0.3 * far,
        blur: far < 0.05 ? 0 : 2.4 * far,
      });
      e.style.zIndex = String(50 - Math.round(far * 10));
    });
    return Math.round(now);
  };
  /**
   * One thing becomes many, the whole shot in one call: `from` falls into light, the light flies apart and is a row of cards on one thread of light,
   * then every card comes to the front, large, one after the other, and at the end they all stand together again.
   * The cards stand in a `<div class="parade">`. Gives back the index in front, or -1 while all are to be seen.
   */
  spread = (
    t: number,
    from: string | Element,
    what: string | Element[],
    at: number,
    how: { every?: number; beams?: boolean; seconds?: number; low?: number; by?: [number, number] } = {},
  ) => {
    const list = this.all(what),
      n = list.length,
      every = how.every ?? 1.5,
      seconds = how.seconds ?? 2.4,
      a1 = at + seconds + 1.1,
      a2 = a1 + n * every,
      step = (this.W - 150) / n,
      low = how.low ?? (how.by ? 210 : 60),
      j = clamp((t - a1) / every, 0, n - 1),
      f = Math.floor(j),
      now = f + smooth(clamp((j - f - 0.66) / 0.34)),
      near = every > 0 ? ease(t, a1 - 0.6, a1 + 0.15) * (1 - ease(t, a2 - 0.1, a2 + 0.8)) : 0;
    this.did.add('spread');
    list.forEach((e, i) => {
      const [w, h] = [e.offsetWidth || 1, e.offsetHeight || 1],
        d = i - now,
        far = Math.min(3, Math.abs(d)),
        small = Math.min(1, (step * 0.92) / w, 620 / h),
        large = Math.min(1.25, 800 / h, 1150 / w),
        fit = large * (1 - 0.34 * Math.min(1, far)) * (1 - 0.12 * Math.max(0, far - 1));
      this.put(e, {
        x:
          mix((i - (n - 1) / 2) * step, Math.sign(d) * (w * large * 0.92) * Math.min(far, 1) + Math.sign(d) * w * large * 0.62 * Math.max(0, far - 1), near) -
          w / 2,
        y: low - h / 2,
        yaw: mix(-(i - (n - 1) / 2) * 3, -24 * clamp(d, -1, 1), near),
        scale: mix(small, fit, near),
        fade: 1 - near * Math.min(0.92, 0.4 * far),
        blur: near * Math.min(4, 2.2 * far),
      });
      e.style.zIndex = String(50 - Math.round(near * far * 10));
    });
    const k = this.become(t, from, list, at, { seconds, grains: 13000, swirl: 260, size: 3, by: how.by });
    if (k >= 0.7 && near < 1) this.thread(t, list, ease(t, at + seconds * 0.8, at + seconds + 0.7), 1 - near);
    return near > 0.5 ? Math.round(now) : -1;
  };
  /** One thread of light under a row of things. It runs from the first to the last, takes the colour of each on the way, and hangs a little between them. Gives back where its end is. */
  private thread(t: number, list: HTMLElement[], k: number, o = 1, one?: air.Rgb): number {
    const c = this.sky('back'),
      b = list.map((e) => this.box(e)),
      low = Math.max(...b.map((x) => x.y + x.h)) + 46,
      x0 = b[0]!.x - 90,
      x1 = b.at(-1)!.x + b.at(-1)!.w + 90,
      end = mix(x0, x1, k),
      step = (x1 - x0) / list.length,
      y = (x: number) => low + 9 * Math.sin(((x - x0) / step) * Math.PI * 2 + t * 0.7) * Math.sin(t * 0.5 + x * 0.003);
    if (k <= 0 || o <= 0) return x0;
    const g = c.createLinearGradient(x0, 0, x1, 0);
    for (const [i, e] of list.entries()) {
      const mid = b[i]!.x + b[i]!.w / 2;
      g.addColorStop((mid - x0) / (x1 - x0), `rgb(${(one && end > mid ? one : this.colour(undefined, e)).join(',')})`);
    }
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = o;
    c.lineCap = 'round';
    c.beginPath();
    for (let x = x0; x <= end; x += 14) c.lineTo(x, y(x));
    c.lineTo(end, y(end));
    for (const [w, a] of [
      [44, 0.05],
      [20, 0.1],
      [7, 0.5],
      [2.4, 0.95],
    ] as const) {
      c.lineWidth = w;
      c.globalAlpha = o * a;
      c.strokeStyle = w < 3 ? '#fff' : g;
      c.stroke();
    }
    c.globalAlpha = o;
    if (k < 1) air.glow(c, end, y(end), 130, one ?? [255, 255, 255], 0.9);
    c.restore();
    return end;
  }
  /** Somebody checks them all: the thread of light runs on under the row, and what it has reached is lit from below and gets its tick, drawn in one stroke. Gives back how many. */
  approve = (t: number, what: string | Element | Element[], at: number, how: { seconds?: number; colour?: string } = {}) => {
    const list = this.all(what),
      seconds = how.seconds ?? 2.6,
      rgb = this.colour(how.colour ?? '#37d67a'),
      paint = `rgb(${rgb.join(',')})`,
      k = clamp((t - at) / seconds);
    if (t <= at) return 0;
    this.did.add('approve');
    const b = list.map((e) => this.box(e)),
      x0 = b[0]!.x - 90,
      x1 = b.at(-1)!.x + b.at(-1)!.w + 90,
      c = this.sky('back');
    this.thread(t, list, k, 1, rgb);
    let passed = 0;
    b.forEach((q, i) => {
      const mid = q.x + q.w / 2,
        was = at + (seconds * (mid - x0)) / (x1 - x0);
      if (t < was) return;
      passed++;
      const r = Math.min(q.w * 0.3, q.h * 0.24),
        y = q.y + q.h * 0.62,
        tick = document.createElementNS(SVG, 'path');
      air.glow(c, mid, q.y + q.h, q.w * (0.7 + 0.5 * Math.exp(-(t - was) * 3)), rgb, 0.8 * ease(t, was, was + 0.25));
      list[i]!.style.setProperty('--c', paint);
      tick.setAttribute('d', `M${mid - r} ${y}L${mid - r * 0.28} ${y + r * 0.72}L${mid + r} ${y - r * 0.72}`);
      tick.setAttribute('pathLength', '1');
      tick.setAttribute('stroke-dasharray', `${ease(t, was + 0.05, was + 0.5)} 2`);
      tick.setAttribute('fill', 'none');
      tick.setAttribute('stroke', paint);
      tick.setAttribute('stroke-width', String(r * 0.26));
      tick.setAttribute('stroke-linecap', 'round');
      tick.setAttribute('stroke-linejoin', 'round');
      this.marks.append(tick);
    });
    return passed;
  };
  /** The picture of the place that is behind this page now. */
  place() {
    return this.stage.querySelector<HTMLCanvasElement>('.place') ?? undefined;
  }
  /** The picture of the scene before, over the one of this scene, on its way out. */
  over(old: HTMLCanvasElement, k: number) {
    const c = document.createElement('canvas');
    c.width = old.width;
    c.height = old.height;
    c.getContext('2d')!.drawImage(old, 0, 0);
    c.style.cssText = `position:absolute;left:0;top:0;width:${this.W}px;height:1080px;z-index:-1;opacity:${k}`;
    this.place()?.after(c);
  }
  /** Between two scenes: what stands in the room goes or comes, the room stays. Two pictures never lie over each other. */
  veil(o: number, stays = false) {
    for (const e of this.stage.children as unknown as Iterable<HTMLElement>)
      if (!(stays && e.classList.contains('place')) && !e.classList.contains('air') && !e.classList.contains('mood'))
        e.style.opacity = String(o * Number(getComputedStyle(e).opacity));
  }
  /** Where the letters of an element are on the picture, in pixels of the page. */
  private inked(e: Element): Rect | undefined {
    const o = this.host.getBoundingClientRect(),
      k = o.width / this.W || 1,
      r = document.createRange();
    r.selectNodeContents(e);
    const b = r.getBoundingClientRect();
    return b.width && b.height && e.textContent?.trim() ? { x: (b.left - o.left) / k, y: (b.top - o.top) / k, w: b.width / k, h: b.height / k } : undefined;
  }
  /** While the camera travels to the next scene, what stood there before still passes behind the new words. They wait until it is gone. */
  wait(come: number) {
    if (!this.printed) return;
    for (const e of this.stage.querySelectorAll<HTMLElement>('[data-voice], [data-word], h1, h2, h3, .title, .display')) {
      const b = this.inked(e);
      if (b) e.style.opacity = String(come * (1 - clamp(this.printed(b, 'printed') / 0.2)) * Number(getComputedStyle(e).opacity));
    }
  }
  /** Words in front of a real place: behind them it gets a little calmer, without an edge anywhere. The engine calls it for every page. */
  calm() {
    if (!this.printed) return;
    const place = this.stage.querySelector<HTMLCanvasElement>('.place');
    if (!place) return;
    const one = document.createElement('canvas'),
      k = place.width / this.W;
    one.width = 12;
    one.height = 4;
    const pen = one.getContext('2d', { willReadFrequently: true })!;
    for (const e of this.stage.querySelectorAll<HTMLElement>('[data-voice], h1, h2, h3, .title, .display, .line')) {
      const b = this.inked(e);
      if (!b || e.closest('.window, .sheet, .glass')) continue;
      // The colour that is there already, a little away from the ink: seen only by how well the words can be read.
      pen.drawImage(place, Math.max(0, b.x * k), Math.max(0, b.y * k), Math.max(1, b.w * k), Math.max(1, b.h * k), 0, 0, 12, 4);
      const all = pen.getImageData(0, 0, 12, 4).data,
        mean = (c: number) => all.reduce((s, v, i) => s + (i % 4 === c ? v : 0), 0) / 48,
        [R, G, B] = [mean(0), mean(1), mean(2)],
        [, r, g, l] = (/(\d+)[, ]+(\d+)[, ]+(\d+)/.exec(getComputedStyle(e).color) ?? [0, 0, 0, 0]).map(Number) as [number, number, number, number],
        ink = bright(r, g, l),
        // As much as is needed. Where the words can be read anyway it was only a dark cloud on the table and on the paper beside it.
        worst = Math.min(...Array.from({ length: 48 }, (_, i) => against(ink, bright(all[i * 4]!, all[i * 4 + 1]!, all[i * 4 + 2]!)))),
        need = clamp((6.5 - worst) / 3);
      if (!need) continue;
      const to = r * 0.3 + g * 0.59 + l * 0.11 > 128 ? 0 : 255,
        rgb = [R!, G!, B!].map((v) => Math.round(v + (to - v) * 0.34)).join(' '),
        c = document.createElement('div'),
        a = 90 + b.h * 0.5;
      c.className = 'calm';
      c.style.cssText = `position:absolute;left:${b.x - a * 1.6}px;top:${b.y - a}px;width:${b.w + a * 3.2}px;height:${b.h + a * 2}px;z-index:-1;pointer-events:none;opacity:${need * Number(getComputedStyle(e).opacity)};background:radial-gradient(closest-side, rgb(${rgb} / .74), rgb(${rgb} / .5) 50%, rgb(${rgb} / .16) 78%, transparent)`;
      place.after(c);
    }
  }
  /** In a real place things are solid. A card of html in front of it is another film. */
  private pasted(o: DOMRect): string | undefined {
    if (!this.printed) return undefined;
    for (const e of this.stage.querySelectorAll<HTMLElement>('.glass, .sheet, .window, .panel, .paper, .card, .parade > *, table, img')) {
      const b = e.getBoundingClientRect(),
        wide = Math.min(b.right, o.right) - Math.max(b.left, o.left),
        high = Math.min(b.bottom, o.bottom) - Math.max(b.top, o.top);
      if (wide <= 0 || high <= 0 || wide * high < o.width * o.height * 0.02 || !e.checkVisibility() || Number(getComputedStyle(e).opacity) < 0.3) continue;
      if (/(logo|icon|mark)/i.test(`${e.className} ${e.getAttribute('src') ?? ''}`)) continue;
      return e.id ? `#${e.id}` : `.${e.classList[0] ?? e.tagName.toLowerCase()}`;
    }
    return undefined;
  }
  /** In a real place words stand free. A painted box behind them is a sticker on a photograph. */
  private boxed(o: DOMRect): string | undefined {
    if (!this.printed) return undefined;
    for (const e of this.stage.querySelectorAll<HTMLElement>('[data-voice], h1, h2, h3, p, .title, .display, .line, .small, .code, .huge')) {
      if (!e.textContent?.trim() || e.closest('.window, .sheet, .glass, .panel')) continue;
      for (let q: HTMLElement | null = e; q && q !== this.stage; q = q.parentElement) {
        const s = getComputedStyle(q),
          r = q.getBoundingClientRect(),
          [, , , , A] = /(\d+)[, ]+(\d+)[, ]+(\d+)(?:[, /]+([\d.]+))?/.exec(s.backgroundColor) ?? [0, 0, 0, 0, '0'];
        if ((A === undefined || Number(A) > 0.2) && Number(s.opacity) > 0.3 && r.width * r.height < o.width * o.height * 0.8)
          return e.textContent.trim().slice(0, 60);
      }
    }
    return undefined;
  }
  /** White boxes on a coloured wall, however well they are set: that is what a slide looks like. */
  private whites(o: DOMRect): number {
    const found: Element[] = [];
    for (const e of this.stage.querySelectorAll<HTMLElement>('*')) {
      if (e.closest('.window') || found.some((x) => x.contains(e))) continue;
      const s = getComputedStyle(e),
        r = e.getBoundingClientRect(),
        part = (r.width * r.height) / (o.width * o.height),
        [, R, G, B, A] = /(\d+)[, ]+(\d+)[, ]+(\d+)(?:[, /]+([\d.]+))?/.exec(s.backgroundColor) ?? [0, 0, 0, 0, 0];
      if (part < 0.012 || part > 0.8 || s.visibility === 'hidden' || Number(s.opacity) < 0.4 || (A !== undefined && Number(A) < 0.5)) continue;
      if (Number(R) * 0.3 + Number(G) * 0.59 + Number(B) * 0.11 > 200) found.push(e);
    }
    return found.length;
  }
  /**
   * The one object of the film, of glass and light, built from solids. It stands behind the html.
   * Gives back a function: where a point [x, y, z] of it is on the page, for the grains, a beam, a word.
   */
  object = (
    _t: number,
    parts: (Omit<Part, 'colour'> & { colour?: string })[],
    how: { at: [number, number]; size?: number; yaw?: number; nod?: number; colour?: string; draw?: number; lit?: number; front?: boolean },
  ) => {
    if (!Array.isArray(parts) || !parts.length)
      throw new Error(`shots/${this.name}.mjs: p.object needs a list of solids, for example [{ box: [300, 40, 200] }]`);
    for (const q of parts)
      if (!q.lathe && !q.box && !q.plate && !q.rod)
        throw new Error(`shots/${this.name}.mjs: a solid of p.object is one of lathe, box, plate or rod. This one has ${Object.keys(q).join(', ')}`);
    const made = glass(
      this.sky(how.front ? 'front' : 'back'),
      parts.map((q) => ({ ...q, colour: q.colour ? this.colour(q.colour) : undefined })),
      { ...how, colour: this.colour(how.colour) },
    );
    if ((how.draw ?? 1) > 0.3) {
      this.did.add('object');
      // How large it stands in the picture, the camera counted in.
      const k = this.stage.getBoundingClientRect().width / this.stage.offsetWidth || 1;
      this.stood = Math.max(this.stood, (Math.max(made.high, made.wide * 0.6) * k) / 1080);
    }
    return made.at;
  };
  /**
   * A real solid thing, of brass, wood or glass, in real light, standing in the page where `where` is: a <div> with a place and a size.
   * The thing is built in world.mjs with the kit (group, box, turned, surface …) and is NOT given to kit.add. Move its parts before this call.
   * Gives back a function: where a point [x, y, z] of the thing is on the page.
   */
  solid = (_t: number, where: string | Element, thing: object, how: { yaw?: number; pitch?: number; lit?: number } = {}) => {
    const e = this.$(where) as HTMLElement;
    if (!(thing as { isObject3D?: boolean })?.isObject3D)
      throw new Error(`shots/${this.name}.mjs: p.solid(t, '.place', thing) needs a thing from world.mjs, for example w.till. This is ${typeof thing}`);
    const [W, H] = [e.offsetWidth, e.offsetHeight];
    if (W < 40 || H < 40) throw new Error(`shots/${this.name}.mjs: p.solid: the place of the thing is ${W} x ${H} pixels. Give the div a width and a height`);
    const s = this.take!(thing, how.yaw ?? -22, how.pitch ?? 10, how.lit ?? 1),
      scale = Math.min(W / s.w, H / s.h),
      C = s.side * scale,
      c = document.createElement('canvas'),
      S = s.picture.width;
    c.width = c.height = S;
    c.getContext('2d')!.drawImage(s.picture, 0, 0);
    c.style.cssText = `position:absolute;left:${(W - C) / 2}px;top:${(H - C) / 2}px;width:${C}px;height:${C}px;max-width:none;pointer-events:none`;
    e.prepend(c);
    e.dataset.object ??= '';
    return (p: P3): [number, number] => {
      const b = this.box(e),
        q = s.at(p),
        k = (b.w / W) * C;
      return [b.x + b.w / 2 + (q[0] - 0.5) * k, b.y + b.h / 2 + (q[1] - 0.5) * k];
    };
  };
  /**
   * A real place behind the page: what world.mjs put there with kit.add or kit.set, in real light, with a camera that travels.
   * Move its parts before this call. Gives back a function: where a thing or a point [x, y, z] of the room is on the page.
   */
  room = (t: number, views: object, more: Behind = {}) => {
    const how = { ...this.home, ...more },
      s = this.behind!(views, t, how),
      c = s.picture;
    c.style.cssText = `position:absolute;left:0;top:0;width:${this.W}px;height:1080px;z-index:-1`;
    c.className = 'place';
    this.stage.prepend(c);
    // The room has its own light and its own dark edges.
    this.stage.classList.add('plain');
    this.printed = s.printed;
    for (const e of this.stage.querySelectorAll<HTMLElement>('.mood')) e.style.mixBlendMode = 'screen';
    this.seenFrom = s.view;
    this.shows = s.photos;
    this.did.add('room');
    let there = !!how.thing;
    for (let q = how.thing as { visible: boolean; parent: unknown } | undefined; q; q = q.parent as typeof q) there &&= q.visible;
    // A thing that is put away for this scene is in nobody's way.
    if (there) {
      // Nothing to see: it says where the object is, for the measuring and for the words that must not lie on it.
      const b = s.box(how.thing as never),
        e = document.createElement('div');
      e.dataset.object = '';
      e.style.cssText = `position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;z-index:-1;pointer-events:none`;
      this.stage.prepend(e);
      if (how.through) {
        const [x, y] = s.at(how.through as never);
        if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) this.did.add('through');
      }
    }
    return s.at as unknown as (p: P3 | object) => [number, number];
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
    this.looked = true;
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
    const nod = m(a.nod, b.nod),
      yaw = m(a.yaw, b.yaw);
    this.leans = Math.abs(nod) > 11 || Math.abs(yaw) > 11;
    this.eye = [x - this.W / 2 + yaw * 14, y - 540 - nod * 14];
    this.world.style.transform = `translate(${this.W * (0.5 + m(a.side, b.side))}px, ${1080 * (0.5 + m(a.lift, b.lift))}px) perspective(2600px) rotateX(${(nod + 0.5 * Math.sin(t * 0.43)).toFixed(3)}deg) rotateY(${(yaw + 0.9 * Math.sin(t * 0.31 + 0.6)).toFixed(3)}deg) rotate(${m(a.roll, b.roll)}deg) scale(${s}) translate(${-x}px, ${-y}px)`;
  };
  /** Outside the light, where nobody is meant to read now. */
  private shaded(e: Element) {
    const d = this.dark;
    if (!d || d.dim < 0.3 || !this.world.contains(e)) return false;
    const b = this.box(e);
    return b.x + b.w / 2 < d.x || b.x + b.w / 2 > d.x + d.w || b.y + b.h / 2 < d.y || b.y + b.h / 2 > d.y + d.h;
  }
  /** How the picture is built: one thing alone in the middle, something that fills it, or a thing on one side and words on the other. */
  private shape(o: DOMRect): string | undefined {
    const seen = (e: HTMLElement) =>
        e.checkVisibility({ opacityProperty: true, visibilityProperty: true } as never) && Number(getComputedStyle(e).opacity) > 0.4,
      size = (e: Element) => {
        const r = e.getBoundingClientRect(),
          [x0, x1] = [Math.max(o.left, r.left), Math.min(o.right, r.right)],
          [y0, y1] = [Math.max(o.top, r.top), Math.min(o.bottom, r.bottom)];
        return { e, w: Math.max(0, x1 - x0) / o.width, h: Math.max(0, y1 - y0) / o.height, x: ((x0 + x1) / 2 - o.left) / o.width };
      },
      things = [...this.stage.querySelectorAll<HTMLElement>('[data-hero], .sheet, .glass, .window, .panel, .huge, img, .ending')]
        .filter(seen)
        .map(size)
        .filter((q) => q.w * q.h > 0.02),
      big = things.sort((a, b) => b.w * b.h - a.w * a.h)[0];
    if (!big) return undefined;
    if (big.w > 0.86 && big.h > 0.86 && !big.e.matches('.ending')) return 'inside';
    if (Math.abs(big.x - 0.5) < 0.09) return 'middle';
    return 'beside';
  }
  /** The sentence of the voice lies over the edge of a thing. */
  private covered(o: DOMRect): string | undefined {
    const v = [...this.stage.querySelectorAll<HTMLElement>('[data-voice]')].find((e) => e.childNodes.length);
    if (!v) return undefined;
    const r = document.createRange();
    r.selectNodeContents(v);
    const a = r.getBoundingClientRect();
    for (const e of this.stage.querySelectorAll<HTMLElement>('.sheet, .glass, .window, .panel, [data-hero], img')) {
      if (e.contains(v) || Number(getComputedStyle(e).opacity) < 0.3 || getComputedStyle(e).visibility === 'hidden') continue;
      const b = e.getBoundingClientRect(),
        w = Math.min(a.right, b.right) - Math.max(a.left, b.left),
        h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > o.width * 0.02 && h > a.height * 0.12) return e.id ? `#${e.id}` : `.${e.classList[0] ?? e.tagName.toLowerCase()}`;
    }
    return undefined;
  }
  /** Every piece of text that can be seen, where it is on the picture, and pictures of the real thing. */
  read() {
    const o = this.host.getBoundingClientRect(),
      k = o.width / this.W || 1,
      texts: {
        text: string;
        x: number;
        y: number;
        w: number;
        h: number;
        size: number;
        ink: string;
        k: number;
        head: boolean;
        meant: boolean;
        from: Element;
      }[] = [],
      photos: { file: string; sharp: number; wide: number; near?: number; part?: boolean }[] = [],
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
        meant: !!e.closest('[data-faint], [data-voice]') || this.shaded(e),
        from: e,
      });
    }
    for (const i of this.stage.querySelectorAll('img')) {
      const b = i.getBoundingClientRect(),
        src = i.getAttribute('src') ?? '';
      if (b.width && !/\.svg/.test(src) && seen(i) > 0.5 && b.right > o.left && b.left < o.right && b.bottom > o.top && b.top < o.bottom)
        photos.push({ file: src.replace(/^.*assets\//, '').replace(/\?.*/, ''), sharp: b.width / k / i.naturalWidth, wide: b.width / o.width });
    }
    if (this.shows) photos.push(...this.shows());
    // The object may also be built in html: data-object says which thing it is.
    let laid: string | undefined;
    for (const e of this.stage.querySelectorAll<HTMLElement>('[data-object], .sheet, .paper, .glass, .window, .panel, img')) {
      const b = e.getBoundingClientRect(),
        [x0, x1] = [Math.max(b.left, o.left), Math.min(b.right, o.right)],
        [y0, y1] = [Math.max(b.top, o.top), Math.min(b.bottom, o.bottom)];
      if (x1 <= x0 || y1 <= y0 || seen(e) < 0.5) continue;
      const main = 'object' in e.dataset,
        // In a place the box around a thing is larger than the thing. What counts is whether something is really there.
        bare = (q: { x: number; y: number; w: number; h: number }) => main && !!this.printed && this.printed(q, 'any') < 0.05;
      if (main) {
        this.did.add('object');
        this.stood = Math.max(this.stood, (y1 - y0) / o.height, ((x1 - x0) / o.height) * 0.6);
      }
      const [l, u, r, d] = [(b.left - o.left) / k, (b.top - o.top) / k, (b.right - o.left) / k, (b.bottom - o.top) / k];
      laid ??= texts.find(
        (q) =>
          q.head &&
          q.k > 0.5 &&
          !e.contains(q.from) &&
          !bare(q) &&
          Math.min(q.x + q.w, r) - Math.max(q.x, l) > 20 &&
          Math.min(q.y + q.h, d) - Math.max(q.y, u) > q.h * 0.12 &&
          // On a sheet a headline may stand, but not across its edge.
          (main || q.y < u - 4 || q.y + q.h > d + 4 || q.x < l - 4 || q.x + q.w > r + 4),
      )?.text;
    }
    // In a real place everything that has something printed on it is in the way, not only the one object.
    let over: string | undefined, across: string | undefined;
    if (this.printed)
      for (const e of this.stage.querySelectorAll<HTMLElement>('[data-voice], h1, h2, h3, .title, .display')) {
        const b = seen(e) > 0.5 ? this.inked(e) : undefined;
        if (b && this.printed(b, 'printed') > 0.08) over ??= e.textContent!.trim().slice(0, 60);
        if (b && !e.dataset.voice && this.printed(b, 'high') > 0.05) across ??= e.textContent!.trim().slice(0, 60);
      }
    // Half on the desk pad and half beside it: words stand on one ground, whichever it is.
    let halved: string | undefined;
    if (this.printed)
      for (const q of texts) {
        if (q.k < 0.6 || q.meant || q.size < 24 || (q.from as HTMLElement).closest?.('[data-voice], .sheet, .glass, .window, .panel, .paper')) continue;
        const on = this.printed({ x: q.x, y: q.y + q.h * 0.15, w: q.w, h: q.h * 0.7 }, 'any');
        if (on > 0.06 && on < 0.94) halved ??= q.text.slice(0, 60);
      }
    // An empty table with a sentence under it. A hundred looks, a little away from the edges, find anything that is there.
    const bare =
      !!this.printed &&
      this.printed({ x: this.W * 0.04, y: 60, w: this.W * 0.92, h: 960 }, 'any') === 0 &&
      !texts.some((q) => q.head && q.k > 0.5 && q.size >= 140) &&
      ![...this.stage.querySelectorAll('img, svg:not(.marks), .marks *, canvas:not(.place), .huge, .sheet, .glass, .window, .panel')].some((e) => {
        const b = e.getBoundingClientRect();
        return b.width > 40 && b.height > 40 && seen(e) > 0.5;
      });
    // How much of the picture the things take. Six small cards in a large dark room look unfinished.
    const taken = this.printed ? this.printed({ x: 0, y: 0, w: this.W, h: 1080 }, 'any') : undefined;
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
      deep = this.leans || !!this.world.querySelector('[style*="3d("]');
    return {
      texts: texts.map(({ from: _, ...q }) => q),
      photos,
      ground,
      deep,
      lit: (this.dark?.dim ?? 0) > 0.4,
      did: [...this.did],
      stood: this.stood ? Math.round(this.stood * 100) / 100 : undefined,
      laid,
      over,
      across,
      halved,
      taken,
      bare,
      boxed: this.boxed(o),
      view: this.seenFrom,
      pasted: this.pasted(o),
      shape: this.shape(o),
      covered: this.covered(o),
      whites: this.whites(o),
      // A headline above and a sentence below, with something in between.
      plan:
        texts.some((q) => q.head && q.k > 0.5 && !q.meant && q.y < 260 && q.y + q.h < 420) &&
        [...this.stage.querySelectorAll('[data-voice]')].some((e) => e.childNodes.length && e.getBoundingClientRect().y - o.y > o.height * 0.72),
      frame: h && { x: (h.x - o.x) / o.width, y: (h.y - o.y) / o.height, w: h.width / o.width, h: h.height / o.height },
      hollow: !!h && (h.width < 1 || h.height < 1),
      hero: hero ? +Math.max(hero.w * (hero.h > 0 ? 1 : 0), hero.h * (hero.w > 0 ? 1 : 0)).toFixed(3) : undefined,
    };
  }
}
