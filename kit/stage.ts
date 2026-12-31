// The page the pictures are made in. It loads one film, and gives back any moment of it.
import * as THREE from 'three';
import { along, useWay, between, extent, full, type Full, type Path, type View } from './camera.ts';
import { PRESSES } from './press.ts';
import { Ink, type C2 } from './ink.ts';
import { makeKit, type Kit } from './kit.ts';
import { develops } from './materials.ts';
import { Posters, type PosterLook } from './poster.ts';
import { Page, type Behind, type PageShot, type Rect, type Said } from './page.ts';
import { ALONE, LIGHTS, Studio, type Finish, type Light, type Room } from './studio.ts';
import { clamp, ease } from './time.ts';
import { Type, type Box, type Inks, type Role, type Slot } from './type.ts';

type World = Record<string, unknown>;
interface Shot {
  set?: string;
  light?: string | Partial<Light>;
  /** The room in other colours, for this scene alone: dark where something is wrong, bright where it is solved. */
  room?: Partial<Room>;
  camera?: Path | ((w: World, kit: Kit) => Path);
  breath?: number;
  /** How it begins: a cut, a dissolve, up from black, or the camera travels on from the shot before. */
  enter?: 'cut' | 'dissolve' | 'black' | 'travel' | 'carry';
  enterSeconds?: number;
  play?: (t: number, w: World, kit: Kit, live: { light: Light; length: number }) => void;
  /** A flat page of html instead of a room: sharp type, real tables, lines that are drawn over them. */
  page?: PageShot;
  draw?: (ink: Ink, t: number, w: World, kit: Kit, length: number) => void;
  words?: (type: Type, t: number, w: World, kit: Kit, length: number) => void;
  subject?: (w: World) => THREE.Object3D | THREE.Object3D[];
}
export interface Text {
  text: string;
  from: number;
  to: number;
  at?: Slot;
  role?: Role;
  ink?: string;
  wash?: boolean | number;
}
export interface Scene {
  id: string;
  start: number;
  seconds: number;
  words?: Text[];
  said?: Said;
  /** The shot is data in a .json file. */
  data?: boolean;
}
export interface Look {
  inks: Inks;
  colours: Record<string, string>;
  light: Light;
  room: Room;
  finish: Finish;
  way: { picture: string; lens: string; clock: string; camera: string; words: string; size: string };
  /** The film is made of pages in front of one place. */
  page?: boolean;
  /** The film is a journey through printed posters. */
  poster?: PosterLook;
  fps: number;
}
interface Film {
  base: string;
  W: number;
  scenes: Scene[];
  look: Look;
  stamp: number;
  /** false: the film has no world.mjs, everything comes from the ready pictures. */
  world?: boolean;
}

const HOLD = ['visible'] as const;
type Kept = () => void;
/** Remembers how everything stands after it was built. Before every picture it is put back, so a shot can never spoil another one. */
function remember(root: THREE.Object3D): Kept {
  const back: Kept[] = [],
    seen = new Set<THREE.Material>();
  root.traverse((o) => {
    const p = o.position.clone(),
      q = o.quaternion.clone(),
      s = o.scale.clone(),
      v = HOLD.map((k) => o[k]);
    back.push(() => {
      o.position.copy(p);
      o.quaternion.copy(q);
      o.scale.copy(s);
      HOLD.forEach((k, i) => {
        o[k] = v[i]!;
      });
    });
    const l = o as THREE.PointLight;
    if (l.isPointLight) {
      const i = l.intensity,
        c = l.color.clone();
      back.push(() => {
        l.intensity = i;
        l.color.copy(c);
      });
    }
    const n = o as THREE.InstancedMesh;
    if (n.isInstancedMesh) {
      const a = n.instanceMatrix.array.slice(),
        c = n.instanceColor?.array.slice(),
        k = n.count;
      back.push(() => {
        n.count = k;
        n.instanceMatrix.array.set(a);
        n.instanceMatrix.needsUpdate = true;
        if (c) {
          n.instanceColor!.array.set(c);
          n.instanceColor!.needsUpdate = true;
        }
      });
    }
    const m = (o as THREE.Mesh).material;
    for (const x of Array.isArray(m) ? m : m ? [m] : []) {
      if (seen.has(x)) continue;
      seen.add(x);
      const e = x as THREE.MeshPhysicalMaterial,
        c = e.color?.clone(),
        g = e.emissive?.clone(),
        i = e.emissiveIntensity,
        a = x.opacity,
        t = x.transparent,
        map = e.map,
        u = (x as THREE.ShaderMaterial).uniforms,
        uv = u
          ? Object.entries(u)
              .filter(([, y]) => typeof y.value === 'number')
              .map(([k, y]) => [k, y.value] as const)
          : [];
      back.push(() => {
        if (c) e.color.copy(c);
        if (g) {
          e.emissive.copy(g);
          e.emissiveIntensity = i;
        }
        x.opacity = a;
        x.transparent = t;
        if (e.map !== map) {
          e.map = map;
        }
        for (const [k, y] of uv) u![k]!.value = y;
      });
    }
  });
  return () => {
    for (const f of back) f();
  };
}
const lit = (base: Light, more?: string | Partial<Light>): Light => {
  const c = structuredClone(base);
  if (!more) return c;
  // The light of the film by its name is the one of the look, with everything the look changed. Another name is another light.
  const name = typeof more === 'string' ? more : more.from;
  if (name && name !== base.from) {
    const l = LIGHTS[name];
    if (!l) throw new Error(`There is no light "${name}". Use one of: ${Object.keys(LIGHTS).join(', ')}`);
    return lit({ ...structuredClone(l), from: name }, typeof more === 'string' ? undefined : more);
  }
  if (typeof more === 'string') return c;
  for (const [k, v] of Object.entries(more))
    (c as unknown as Record<string, unknown>)[k] = typeof v === 'object' ? { ...(c as unknown as Record<string, object>)[k], ...v } : v;
  return c;
};

/** The light is metered on a white sheet that lies there, as a photographer does it: paper is white in every light, and what is printed on it stays black. Nobody has to darken the room, or print on grey, because it burns. */
const SHEET = 0.85;
const metered = (l: Light): Light => {
  const falls = (q: Light['key'], k = 1) => {
      const c = new THREE.Color(q.colour);
      return q.power * k * Math.max(0.05, Math.sin((q.pitch * Math.PI) / 180)) * (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b);
    },
    all = falls(l.key, l.panes ? 1.35 : 1) + falls(l.rim) + l.sky.power * 0.6;
  return all > SHEET ? { ...l, exposure: (l.exposure * SHEET) / all } : l;
};
/** From one light to another, while the camera is on its way. */
const mixed = (a: Light, b: Light, k: number): Light => {
  const n = (x: number, y: number) => x + (y - x) * k,
    c = (x: string, y: string) => `#${new THREE.Color(x).lerp(new THREE.Color(y), k).getHexString()}`,
    q = (x: Light['key'], y: Light['key']) => ({
      yaw: x.yaw + (((((y.yaw - x.yaw) % 360) + 540) % 360) - 180) * k,
      pitch: n(x.pitch, y.pitch),
      size: n(x.size, y.size),
      power: n(x.power, y.power),
      colour: c(x.colour, y.colour),
    }),
    panes = (k < 0.5 ? a : b).panes;
  return {
    key: q(a.key, b.key),
    rim: q(a.rim, b.rim),
    sky: { power: n(a.sky.power, b.sky.power), colour: c(a.sky.colour, b.sky.colour) },
    shine: b.shine,
    exposure: n(a.exposure, b.exposure),
    haze: n(a.haze, b.haze),
    pool: n(a.pool ?? 0.6, b.pool ?? 0.6),
    ...(panes ? { panes } : {}),
  };
};

let posters: Posters | undefined;
let film: Film, studio: Studio, kit: Kit, world: World, shots: Map<string, Shot>, pages: Map<string, Page>, restore: Kept, views: Map<string, [number, Full][]>;
const paper = document.createElement('canvas'),
  page = document.createElement('canvas'),
  /** Over a page of html: the words of the script, on glass. */
  glass = document.createElement('canvas'),
  night = document.createElement('div');

/** How far below zero the things of a set reach. */
const deep = new Map<string, number>();

async function load(f: Film) {
  film = f;
  useWay(f.look.way);
  studio?.renderer.dispose();
  studio = new Studio();
  document.body.replaceChildren(studio.renderer.domElement);
  const { look } = f;
  const drawn = PRESSES[look.way.picture] ?? 0;
  studio.press = {
    kind: drawn,
    ink: look.inks.ink,
    paper: look.inks.ground,
    accent: look.inks.accent,
    tones: [...new Set([look.inks.ground, look.inks.ink, ...Object.values(look.colours), look.inks.accent])],
  };
  studio.build(look.room);
  solids.clear();
  studio.reflections(look.light, look.room);
  const fonts = [look.inks.fonts.head, look.inks.fonts.body, look.inks.fonts.code];
  await Promise.all(fonts.flatMap((n) => ['400', '700'].map((w) => document.fonts.load(`${w} 64px "${n}"`))));
  for (const n of new Set(fonts)) if (!document.fonts.check(`64px "${n}"`)) throw new Error(`The font "${n}" did not load`);
  develops.white = !!look.page;
  kit = makeKit(studio, look, f.W, f.base, look.page);
  posters = undefined;
  // Now and then a computer that is busy does not get a file across the first time. A file with a mistake in it says something else, and is not asked for twice.
  const bring = async (p: string) => {
    for (let n = 0; ; n++)
      try {
        const at = `${f.base}${p}?${f.stamp}${n ? `.${n}` : ''}`;
        if (!p.endsWith('.json')) return await import(at);
        const r = await fetch(at).catch(() => null);
        if (!r?.ok) throw new Error(`Failed to fetch dynamically ${p}`);
        return { default: await r.json() };
      } catch (e) {
        // Windows can say for a moment that a file it has just written is not there. So a 404 is not believed at once either.
        if (!/Failed to fetch dynamically/.test((e as Error).message) || n > 8) throw e;
        await new Promise((ok) => setTimeout(ok, 200 * (n + 1)));
      }
  };
  const press = look.poster ? new Posters(studio.renderer, f, look.poster, look.inks) : undefined,
    table = press ? Object.assign(Object.create(kit), press.bench()) : kit;
  world = (f.world === false ? {} : ((await (await bring('world.mjs')).default(table)) ?? {})) as World;
  if (press) {
    shots = new Map();
    pages = new Map();
    views = new Map();
    const p = press,
      data = new Set(f.scenes.filter((s) => s.data).map((s) => s.id));
    await p.load(kit, bring, (id) => data.has(id), world);
    posters = p;
    return { gpu: studio.gpu, sets: [], world: Object.keys(world) };
  }
  // A table of its own stands on the floor of the room. Both at the same height, and they flicker through each other.
  deep.clear();
  studio.root.updateMatrixWorld(true);
  for (const g of studio.root.children) {
    let low = 0;
    g.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const y = new THREE.Box3().setFromObject(o).min.y;
      if (y > -3 && y < low) low = y;
    });
    if (low < -0.02) deep.set(g.name, low);
  }
  // The light of the window falls where the thing of the film stands before anything has moved.
  const thing = (world.place as Behind | undefined)?.thing as THREE.Object3D | undefined;
  studio.pane.set(0, 0, 0);
  if (thing?.isObject3D) studio.pane.copy(extent(thing, 0, 0).mid).setY(0);
  shots = new Map();
  for (const s of f.scenes) {
    const m = (await bring(`shots/${s.id}.mjs`).catch((e) => {
      throw new Error(`shots/${s.id}.mjs: ${(e as Error).message}`);
    })) as { default: Shot };
    if (!m.default) throw new Error(`shots/${s.id}.mjs has no default export`);
    shots.set(s.id, m.default);
  }
  // What world.mjs gives back and did not put into the room are things for a page to stand in.
  if ([...shots.values()].some((x) => x.page)) {
    // A flat side of metal shows what stands in front of it. In a black room it would be black.
    studio.reflections(ALONE, { kind: 'cove', colour: '#3d4149' });
    const find = (x: unknown, deep: number) => {
      if ((x as THREE.Object3D)?.isObject3D) known(x as THREE.Object3D);
      else if (x && typeof x === 'object' && deep < 3 && !(x instanceof THREE.Material)) for (const y of Object.values(x)) find(y, deep + 1);
    };
    find(world, 0);
  }
  studio.mirror(studio.root, look.light.shine);
  studio.mirror(studio.room, look.light.shine);
  restore = remember(studio.root);
  pages = new Map();
  for (const s of f.scenes) {
    const q = shots.get(s.id)!.page;
    if (!q) continue;
    if (q.html === undefined) throw new Error(`shots/${s.id}.mjs: page has no html`);
    const say = (x: PageShot['css'] | PageShot['html']) => (typeof x === 'function' ? x(world, kit) : (x ?? '')),
      { inks, colours } = look,
      p = new Page(
        s.id,
        say(q.html),
        say(q.css),
        {
          // The film's own names first: a colour called "ink" does not take the place of the ink.
          ...Object.fromEntries(Object.entries(colours).map(([k, v]) => [`--${k}`, v])),
          '--ground': inks.ground,
          '--ink': inks.ink,
          '--quiet': inks.quiet,
          '--accent': inks.accent,
          '--head': `"${inks.fonts.head}"`,
          '--body': `"${inks.fonts.body}"`,
          '--code': `"${inks.fonts.code}"`,
          '--head-weight': String(inks.weights?.head ?? 600),
          '--body-weight': String(inks.weights?.body ?? 450),
        },
        f.W,
        f.base,
      );
    p.host.style.display = 'none';
    document.body.append(p.host);
    await p.ready();
    pages.set(s.id, p);
  }
  night.style.cssText = 'position:absolute;inset:0;background:#000;display:none';
  glass.style.cssText = 'position:absolute;left:0;top:0;display:none';
  if (pages.size) document.body.append(glass, night);
  views = new Map();
  for (const s of f.scenes) {
    const shot = shots.get(s.id)!;
    if (shot.draw || shot.page) continue;
    restore();
    only(shot.set);
    const keys = typeof shot.camera === 'function' ? shot.camera(world, kit) : shot.camera;
    if (!keys?.length) throw new Error(`shots/${s.id}.mjs has no camera. Give it a list of [second, view], for example [[0, kit.see(w.thing, { fill: 0.5 })]]`);
    views.set(
      s.id,
      keys
        .map(([t, v]) => {
          // Measured as the thing stands at that second. One that is not there yet is measured as it was built.
          restore();
          shot.play?.(Math.max(0, Math.min(s.seconds, t)), world, kit, { light: lit(f.look.light, shot.light), length: s.seconds });
          const o = v.at as THREE.Object3D | undefined;
          if (o?.isObject3D && !extent(o, 0, 0).any) restore();
          return [t, full(v, f.W / 1080)] as [number, Full];
        })
        .sort((a, b) => a[0] - b[0]),
    );
  }
  return { gpu: studio.gpu, sets: studio.root.children.filter((o) => o.name.startsWith('set:')).map((o) => o.name.slice(4)), world: Object.keys(world) };
}
const bright = (c: string) => {
  const q = new THREE.Color(c);
  return 0.2126 * q.r + 0.7152 * q.g + 0.0722 * q.b;
};
const apart = (a: string, b: string) => (Math.max(bright(a), bright(b)) + 0.05) / (Math.min(bright(a), bright(b)) + 0.05);
/** The inks of a scene. In a room of another colour the words, and the lines of a drawn picture, stay readable. */
const inksOf = (shot: Shot): Inks => {
  const { inks } = film.look;
  if (!shot.room?.colour && !shot.room?.wall) return inks;
  const deep = shot.room.kind === 'dark' || shot.room.kind === 'wet',
    wall = (shot.room.wall ?? shot.room.colour)!,
    ground = deep ? `#${new THREE.Color(wall).multiplyScalar(0.35).getHexString()}` : wall,
    ink = apart(inks.ink, ground) >= 5 ? inks.ink : bright(ground) < 0.18 ? '#f7f5ef' : '#141414',
    soft = `#${new THREE.Color(ink).lerp(new THREE.Color(ground), 0.12).getHexString()}`;
  return {
    ...inks,
    ink,
    ground,
    quiet: apart(inks.quiet, ground) >= 5 ? inks.quiet : soft,
    accent: apart(inks.accent, ground) >= 4.6 ? inks.accent : ink,
    dark: bright(ground) < 0.18,
  };
};
/** Puts the room of a scene around it. */
const dress = (shot: Shot) => {
  studio.room.position.y = 0;
  if (studio.build(shot.room ? { ...film.look.room, ...shot.room } : film.look.room)) studio.mirror(studio.room, film.look.light.shine);
  const k = inksOf(shot);
  studio.press.ink = k.ink;
  studio.press.paper = k.ground;
  studio.press.tones = [...new Set([k.ground, k.ink, ...Object.values(film.look.colours), film.look.inks.accent])];
};
const only = (set?: string) => {
  for (const o of studio.root.children) if (o.name.startsWith('set:')) o.visible = o.name === `set:${set}`;
};
const sceneAt = (T: number) => film.scenes.findLast((s) => T >= s.start - 1e-6) ?? film.scenes[0]!;
const viewAt = (s: Scene, t: number): Full => {
  const shot = shots.get(s.id)!,
    own = along(views.get(s.id)!, t, shot.breath),
    i = film.scenes.indexOf(s),
    long = shot.enterSeconds ?? 1.6;
  if (shot.enter !== 'travel' || i === 0 || t >= long) return own;
  const p = film.scenes[i - 1]!;
  if (!views.has(p.id)) return own;
  return between(along(views.get(p.id)!, p.seconds + t, shot.breath), own, ease(t, 0, long));
};
/** With a clock of poses, everything stands still between two of them, also inside one picture. */
const RATE: Record<string, number> = { twelves: 12, eights: 8 };
const posed = (T: number) => {
  const r = RATE[film.look.way.clock];
  if (!r) return T;
  const s = sceneAt(T);
  return s.start + Math.floor((T - s.start) * r + 0.01) / r;
};
/** The moment a line drawn by hand was last drawn anew. It never changes while the shutter is open. */
let held = 0;
const drawnFlat = (s: Scene, t: number) => {
  const shot = shots.get(s.id)!,
    c = page.getContext('2d', { alpha: false })!,
    k = page.height / 1080;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = film.look.inks.ground;
  c.fillRect(0, 0, page.width, page.height);
  c.setTransform(k, 0, 0, k, 0, 0);
  shot.draw!(new Ink(c, film.W, t, held), t, world, kit, s.seconds);
  return page;
};

export interface Ask {
  times: number[];
  width: number;
  samples: number;
  frame?: number;
  quality?: number;
  measure?: boolean;
  /** Only what stands where: the place is not drawn. */
  blind?: boolean;
  words?: boolean;
}
export interface Info {
  t: number;
  scene: string;
  boxes: (Box & { contrast?: number; over?: number; near?: number })[];
  subject?: { x: number; y: number; w: number; h: number; inside: number };
  view?: { yaw: number; pitch: number; wide: number; at: [number, number, number]; set: string };
  prints?: { text: string; high: number; cut?: number }[];
  photos?: { file: string; sharp: number; wide?: number; near?: number; part?: boolean }[];
  hero?: number;
  /** Of a page: the colour behind it, how many of its texts are faded away, and whether it is seen from an angle. */
  ground?: string;
  faint?: [number, number];
  hollow?: boolean;
  lit?: boolean;
  did?: string[];
  /** How a page is built at this second: alone in the middle, filling the picture, or one thing beside words. */
  shape?: string;
  /** What the sentence of the voice lies on. */
  covered?: string;
  /** White boxes on the picture. */
  whites?: number;
  /** Headline, thing, sentence: the plan of a slide. */
  plan?: boolean;
  /** How large the object of the film stands, as a part of the height of the picture. */
  stood?: number;
  /** A headline that lies on the object. */
  laid?: string;
  /** A headline across a thing that stands up. */
  across?: string;
  /** Words that lie half on a thing and half beside it. */
  halved?: string;
  /** The share of the picture that things take. */
  taken?: number;
  /** Nothing is there but the table. */
  bare?: boolean;
  /** Words that lie on something printed. */
  over?: string;
  /** A card or a window of html that floats in front of a real place. */
  pasted?: string;
  /** Words with a painted box behind them, in a real place. */
  boxed?: string;
  frame?: { x: number; y: number; w: number; h: number };
  deep?: boolean;
  triangles: number;
}
type Solid = { back: () => void; mid: THREE.Vector3; w: number; h: number; floor: number; shots: Map<string, HTMLCanvasElement> };
const solids = new Map<THREE.Object3D, Solid>();
function known(thing: THREE.Object3D) {
  if (thing.parent || solids.has(thing)) return;
  const e = extent(thing, 0, 0);
  if (!e.any) return;
  studio.mirror(thing, ALONE.shine);
  // Its size is the one it was built with: what moves out of it must not make the rest smaller.
  solids.set(thing, { back: remember(thing), mid: e.mid.clone(), w: e.w, h: e.h, floor: e.mid.y - e.h / 2, shots: new Map() });
}
/** One thing alone, in the light of a studio, for a page to stand it in. The same pose is taken once. */
function alone(thing: THREE.Object3D, yaw: number, pitch: number, lit: number, sharp: boolean) {
  const s = solids.get(thing);
  if (!s) throw new Error('p.solid: this thing is not known. world.mjs has to give it back, like return { till }, and it must not go through kit.add');
  const side = 1.45 * Math.max(s.w, s.h),
    view: Full = { at: s.mid, wide: side, yaw, pitch, roll: 0, side: 0, lift: 0, blur: 0.12 },
    S = sharp ? 1200 : 640;
  let key = `${S}/${yaw.toFixed(2)}/${pitch.toFixed(2)}/${lit.toFixed(2)}`,
    n = 7;
  thing.traverse((o) => {
    o.updateMatrix();
    for (const v of o.matrix.elements) n = (Math.imul(n, 31) + Math.round(v * 4000)) | 0;
    n = (Math.imul(n, 31) + (o.visible ? 1 : 0)) | 0;
    for (const c of String(o.userData.v ?? '')) n = (Math.imul(n, 31) + c.charCodeAt(0)) | 0;
  });
  key += `/${n}`;
  const project = studio.projector(view, 1080);
  let picture = s.shots.get(key);
  if (!picture) {
    studio.cut(thing, view, s.floor, { ...ALONE, exposure: ALONE.exposure * lit }, sharp ? 30 : 14, S);
    picture = document.createElement('canvas');
    picture.width = picture.height = S;
    const c = picture.getContext('2d')!,
      base =
        Math.max(...[-1, 1].flatMap((x) => [-1, 1].map((z) => project(new THREE.Vector3(s!.mid.x + (x * s!.w) / 2, s!.floor, s!.mid.z + z * 0.01)).y))) *
        (S / 1080);
    // The dark floor of a page is a little wet: the thing is seen in it, upside down and fading.
    c.save();
    c.translate(0, 2 * base);
    c.scale(1, -1);
    c.filter = `blur(${S / 300}px)`;
    c.drawImage(studio.renderer.domElement, 0, 0, S, S);
    c.restore();
    c.globalCompositeOperation = 'destination-in';
    const fade = c.createLinearGradient(0, base, 0, base + S * 0.15);
    fade.addColorStop(0, 'rgba(0,0,0,.3)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = fade;
    c.fillRect(0, 0, S, S);
    c.clearRect(0, 0, S, base);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(studio.renderer.domElement, 0, 0, S, S);
    // Its shadow runs out softly. Cut off at the edge of the picture it was a dark box on the floor.
    c.globalCompositeOperation = 'destination-in';
    for (const [x0, y0, x1, y1] of [
      [0, 0, S, 0],
      [0, 0, 0, S],
    ] as const) {
      const g = c.createLinearGradient(x0, y0, x1, y1);
      for (const [k, a] of [
        [0, 0],
        [0.13, 1],
        [0.87, 1],
        [1, 0],
      ] as const)
        g.addColorStop(k, `rgba(0,0,0,${a})`);
      c.fillStyle = g;
      c.fillRect(0, 0, S, S);
    }
    if (s.shots.size > 6) s.shots.delete(s.shots.keys().next().value!);
    s.shots.set(key, picture);
  }
  return {
    picture,
    side,
    w: s.w,
    h: s.h,
    at: (p: [number, number, number]): [number, number] => {
      const q = project(thing.localToWorld(new THREE.Vector3(...p)));
      return [q.x / 1080, q.y / 1080];
    },
  };
}
/** Where the camera of the place stood in the picture before, and how far it still has to come from there: from scene to scene it travels, and nobody sees a cut. */
let blind = false;
let stands: Full | undefined, shone: Light | undefined, leaves: { from: Full; light?: Light; k: number } | undefined;
/** The whole room of the film behind a page: a real place, real light, a camera that travels. */
function around(path: Path | View, t: number, how: Behind, w: number, h: number) {
  const { look } = film,
    room = { ...(look.room.kind === 'none' ? { kind: 'dark' as const, colour: look.inks.ground } : look.room), ...how.room },
    own = metered(lit(look.light, how.light)),
    light = leaves?.light ? mixed(leaves.light, own, leaves.k) : own;
  shone = light;
  studio.build(room);
  studio.mirror(studio.room, light.shine);
  only(how.set);
  studio.room.position.y = room.kind === 'cove' || room.kind === 'table' ? (deep.get(`set:${how.set ?? ''}`) ?? 0) : 0;
  const keys = (Array.isArray(path) ? path : [[0, path]]) as Path;
  if (!keys.length || keys.some((k) => !Array.isArray(k) || typeof k[0] !== 'number' || !k[1]))
    throw new Error('p.room(t, views): give it one view, or a list like [[0, kit.see(w.desk, { fill: 0.6 })], [4, kit.see(w.bell, { fill: 0.8 })]]');
  const goes = along(
      keys.map(([s, x]) => [s, full(x, film.W / 1080)]),
      t,
      1,
    ),
    v = leaves ? between(leaves.from, goes, leaves.k) : goes,
    n = w > 1200 ? 24 : 12;
  stands = v;
  studio.root.traverseVisible((o) => {
    const bright = ((o as THREE.Mesh).material as THREE.Material | undefined)?.userData?.bright;
    if (bright) bright.value = 1 / light.exposure;
  });
  // To know what stands there, nothing has to be drawn.
  if (!blind) {
    studio.begin(w, h);
    studio.glazed = true;
    studio.expose(v, light, n, w, h);
    studio.glazed = false;
    studio.develop({ ...look.finish, film: true, grain: 0, vignette: 0.6, bloom: 0.3, cut: 2.6 }, light, 0, Math.round(t * 30), w, h);
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d')!.drawImage(studio.renderer.domElement, 0, 0, w, h);
  const to = studio.projector(v, film.W);
  return {
    picture: c,
    at: (p: [number, number, number] | THREE.Object3D): [number, number] => {
      const q = to(Array.isArray(p) ? new THREE.Vector3(...p) : extent(p, 0, 0).mid);
      return [q.x, q.y];
    },
    printed: studio.lettered(v, film.W),
    /** From where it is seen: to tell one scene from the next. */
    view: { yaw: goes.yaw, pitch: goes.pitch, wide: goes.wide, at: goes.at.toArray() as [number, number, number], set: how.set ?? '' },
    /** The pictures of the real program that stand in the place, and how large they are seen. */
    photos: () => {
      const found: { file: string; sharp: number; wide: number; near: number; part?: boolean }[] = [];
      studio.root.traverseVisible((o) => {
        const f = o.userData.photo as { file: string; px: number; w: number; dense: number; part?: boolean } | undefined;
        if (!f) return;
        const l = to(o.localToWorld(new THREE.Vector3(-f.w / 2, 0, 0))),
          r = to(o.localToWorld(new THREE.Vector3(f.w / 2, 0, 0))),
          x = (l.x + r.x) / 2,
          y = (l.y + r.y) / 2,
          long = Math.hypot(r.x - l.x, r.y - l.y);
        if (x > 0 && x < film.W && y > 0 && y < 1080)
          found.push({ file: f.file, sharp: long / f.px, wide: long / film.W, near: (long / f.px) * f.dense, ...(f.part ? { part: true } : {}) });
      });
      return found;
    },
    /** What a thing covers of the picture. */
    box: (o: THREE.Object3D) => {
      o.updateWorldMatrix(true, true);
      const b = new THREE.Box3().setFromObject(o),
        c = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => to(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z))),
        x = Math.min(...c.map((q) => q.x)),
        y = Math.min(...c.map((q) => q.y));
      return { x, y, w: Math.max(...c.map((q) => q.x)) - x, h: Math.max(...c.map((q) => q.y)) - y };
    },
  };
}
/** A page is not drawn here: it is laid out and stands in the window, and the browser is photographed from outside. */
function lay(ask: Ask, words: boolean): { url: ''; dom: { w: number; h: number }; info: Info } {
  blind = !!ask.blind;
  const w = ask.width,
    h = Math.round((w * 1080) / film.W / 2) * 2,
    // A page is glass and light, not paper dolls: it always moves smoothly.
    T = ask.times[0]!,
    s = sceneAt(T),
    t = T - s.start,
    shot = shots.get(s.id)!,
    i = film.scenes.indexOf(s),
    before = film.scenes[i - 1],
    follows = !!before && pages.has(before.id),
    // From page to page the thing they share goes on from where it was. Nobody has to ask for it.
    carried = follows && !ask.measure && (shot.enter ?? 'carry') === 'carry',
    long = shot.enterSeconds ?? (carried ? 0.9 : 0.6),
    // First the old things go, then the new ones come. Laid over each other, two pages are a muddle, and every judge said so.
    half = Math.min(0.24, long / 2),
    changes = follows && !ask.measure && (carried || shot.enter === 'dissolve') && t < half * 2.4;
  studio.renderer.domElement.style.display = 'none';
  const show = (x: Scene, at: number, opacity: number, z: number) => {
    const p = pages.get(x.id)!;
    p.host.style.display = 'block';
    p.host.style.transform = `scale(${w / film.W})`;
    p.host.style.opacity = String(opacity);
    p.host.style.zIndex = String(z);
    p.reset();
    for (const q of solids.values()) q.back();
    restore();
    p.home = (world.place as Behind) ?? {};
    p.behind = (path, second, how) => around(path as Path, second, how, w, h);
    p.take = (thing, yaw, pitch, lit) => {
      const o = thing as THREE.Object3D;
      return alone(o, yaw, pitch, lit, w > 1200);
    };
    // A text of the script that has a place in the html stands there, at its time. The others lie over the page.
    for (const [i, e] of p.homes) {
      const q = x.words?.[i];
      if (!q) throw new Error(`shots/${x.id}.mjs: data-word="${i}", but the scene has ${x.words?.length ?? 0} texts in the script, counted from 0`);
      e.textContent = q.text;
      e.style.opacity = words ? String(ease(at, q.from, q.from + 0.35) * (q.to > x.seconds - 0.3 ? 1 : 1 - ease(at, q.to - 0.3, q.to))) : '0';
    }
    const own = shots.get(x.id)!.page!;
    own.play?.(at, p, world, kit, x.seconds);
    if (world.place && own.place !== false && !p.did.has('room')) {
      const v = typeof own.views === 'function' ? own.views(world, kit) : (own.views ?? p.home.views);
      if (!v)
        throw new Error(`shots/${x.id}.mjs: where is the camera? views: (w, kit) => [[0, kit.see(w.hero, { fill: 0.6 })]], or views in the place of world.mjs`);
      p.room(at, v, own.place);
    }
    p.rest(at);
    if (x.said) p.speak(at, x.said);
    if (leaves && x === s) p.wait(ease(t, half + 0.2, half + 0.5));
    p.calm();
    return p;
  };
  for (const p of pages.values()) p.host.style.display = 'none';
  let from: Rect | undefined, last: HTMLCanvasElement | undefined;
  leaves = undefined;
  // Two scenes in the same place are one take: the words change, the camera goes on to where the next scene looks.
  const placed = (x: Scene) => !!world.place && shots.get(x.id)!.page!.place !== false,
    take = carried && placed(before!) && placed(s),
    way = Math.max(long, 1.5);
  if (carried && t < (take ? way : long)) {
    const old = show(before!, before!.seconds - 0.01, 1, 1);
    from = take ? undefined : old.hero();
    if (take && stands) {
      last = old.place();
      leaves = { from: stands, ...(shone ? { light: shone } : {}), k: ease(t, half + 0.2, way) };
    }
  }
  if (changes && t < half) {
    const go = leaves;
    leaves = undefined;
    show(before!, before!.seconds - 0.01, 1, 3).veil(1 - ease(t, 0, half), take);
    leaves = go;
  } else if (before) pages.get(before.id)?.host.style.setProperty('display', 'none');
  const p = show(s, t, 1, 2);
  if (from) p.carry(from, ease(t, half * 0.8, long));
  leaves = undefined;
  if (changes) p.veil(ease(t, half, half * 2.4), take);
  // What moved or was taken away in between goes softly, before the camera moves.
  if (last && t >= half && t < half + 0.24) p.over(last, 1 - ease(t, half, half + 0.24));
  Object.assign(glass, { width: w, height: h });
  glass.style.display = 'block';
  glass.style.zIndex = '3';
  night.style.zIndex = '4';
  night.style.display = shot.enter === 'black' && t < (shot.enterSeconds ?? 0.8) ? 'block' : 'none';
  night.style.opacity = String(1 - ease(t, 0, shot.enterSeconds ?? 0.8));
  const c = glass.getContext('2d')!;
  c.scale(w / film.W, h / 1080);
  const type = new Type(c, film.look.inks, film.W, (q) => ({ x: q.x, y: q.y, z: 0 }), film.look.way.words, false);
  type.silent = !words;
  written(
    type,
    t,
    (s.words ?? []).filter((_, n) => !p.homes.has(n)),
  );
  shot.words?.(type, t, world, kit, s.seconds);
  const info: Info = { t: T, scene: s.id, boxes: type.boxes, triangles: 0 };
  if (ask.measure) {
    // Marked: these lie on the page and have to be weighed against it.
    for (const b of info.boxes) b.over = 1;
    const r = p.read();
    info.prints = r.texts.map((x) => ({
      text: x.text,
      high: x.size / 1080,
      cut: x.k < 0.6 ? 0 : Math.max(Math.max(0, -x.x, x.x + x.w - film.W) / Math.max(1, x.w), Math.max(0, -x.y, x.y + x.h - 1080) / Math.max(1, x.h)),
    }));
    if (r.photos.length) info.photos = r.photos;
    if (r.hero !== undefined) info.hero = r.hero;
    if (r.ground) info.ground = r.ground;
    info.deep = r.deep;
    if (r.hollow) info.hollow = true;
    if (r.lit) info.lit = true;
    if (r.did.length) info.did = r.did;
    if (r.shape) info.shape = r.shape;
    if (r.covered) info.covered = r.covered;
    if (r.over) info.over = r.over;
    if (r.across) info.across = r.across;
    if (r.halved) info.halved = r.halved;
    if (r.taken !== undefined) info.taken = r.taken;
    if (r.bare) info.bare = true;
    if (r.boxed) info.boxed = r.boxed;
    if (r.pasted) info.pasted = r.pasted;
    if (r.view) info.view = r.view;
    if (r.whites) info.whites = r.whites;
    if (r.plan) info.plan = true;
    if (r.stood) info.stood = r.stood;
    if (r.laid) info.laid = r.laid;
    if (r.frame) info.frame = r.frame;
    // Words that are there and that nobody can read.
    const on = r.texts.filter((x) => !x.meant && x.x + x.w > 0 && x.x < film.W);
    info.faint = [on.filter((x) => x.k < 0.42).length, on.length];
    for (const x of r.texts)
      if (!x.meant && x.size > 23 && x.x >= 0 && x.y >= 0 && x.x + x.w <= film.W && x.y + x.h <= 1080)
        info.boxes.push({ text: x.text, role: x.head ? 'display' : 'page', x: x.x, y: x.y, w: x.w, h: x.h, size: x.size, ink: x.ink, k: x.k });
  }
  return { url: '', dom: { w, h }, info };
}
/** Measures the words on photographs of the window: one without the words of the script, one with them. */
async function weigh(boxes: Info['boxes'], bare: string, full: string) {
  const look = async (url: string) => {
      const b = await createImageBitmap(await (await fetch(url)).blob()),
        c = new OffscreenCanvas(b.width, b.height).getContext('2d')!;
      c.drawImage(b, 0, 0);
      return c.getImageData(0, 0, b.width, b.height);
    },
    [a, z] = await Promise.all([look(bare), look(full)]),
    k = z.width / film.W;
  for (const b of boxes) {
    b.contrast = contrast(z.data, b, z.width, z.height, k);
    // The letters of a page belong to it. Only the words that lie over it can lie on something.
    if (!b.over) continue;
    b.over = crossed(a.data, b, a.width, a.height, k);
    const air = b.size * 0.4;
    b.near = crossed(a.data, { ...b, x: b.x - air, y: b.y - air, w: b.w + air * 2, h: b.h + air * 2 }, a.width, a.height, k);
  }
  return boxes;
}
/** A picture for a link or a feed: a moment of the film, and beside or under it what this is. It stands in the window and is photographed. */
async function poster(p: {
  kind: 'wide' | 'tall';
  w: number;
  h: number;
  whole: boolean;
  at: number[];
  picture: string;
  name: string;
  line: string;
  address: string;
}) {
  const { inks } = film.look,
    d = document.createElement('div'),
    wide = p.kind === 'wide',
    word = (text: string, css: string) => {
      const e = document.createElement('p');
      e.textContent = text;
      e.style.cssText = `margin:0;overflow-wrap:anywhere;${css}`;
      return e;
    },
    img = new Image(),
    text = document.createElement('div'),
    [mw, room] = wide ? [p.w * 0.42, p.w * 0.42 - 100] : [p.w, p.w - 140],
    // A page is shown whole. A room can lose its sides, as long as the thing stays in.
    ph = wide ? p.h : p.whole ? Math.round((p.w * 1080) / film.W) : Math.round(p.h * 0.62);
  d.style.cssText = `position:absolute;left:0;top:0;width:${p.w}px;height:${p.h}px;z-index:9;background:${inks.ground};color:${inks.ink};display:flex;flex-direction:${wide ? 'row' : 'column'};overflow:hidden`;
  img.src = p.picture;
  await img.decode();
  const bw = wide ? p.w - mw : p.w,
    bh = wide ? p.h : Math.min(ph, p.h * 0.7),
    cover = Math.max(bw / img.width, bh / img.height),
    // The thing in the middle of the box, as far as the picture reaches.
    off = (c: number, size: number, box: number) => (size - box < 1 ? 50 : clamp((c * size - box / 2) / (size - box)) * 100);
  // The page keeps its shape. What is left above and below takes the colour of its own edge, so the side is full.
  if (p.whole && wide) {
    const c = new OffscreenCanvas(1, 1).getContext('2d')!;
    c.drawImage(img, img.width * 0.01, img.height * 0.01, 4, 4, 0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    img.style.background = `rgb(${r},${g},${b})`;
  }
  img.style.cssText += `;display:block;order:${wide ? 2 : 1};flex:none;width:${bw}px;height:${bh}px;object-fit:${p.whole && wide ? 'contain' : 'cover'};object-position:${off(p.at[0]!, img.width * cover, bw)}% ${off(p.at[1]!, img.height * cover, bh)}%`;
  text.style.cssText = `order:${wide ? 1 : 2};flex:1;min-width:0;padding:${wide ? '56px 44px 56px 56px' : '0 70px'};display:flex;flex-direction:column;justify-content:center;gap:${wide ? 20 : 28}px`;
  const head = word(p.name, `font:${inks.weights?.head ?? 700} 100px/1 "${inks.fonts.head}";letter-spacing:-.02em;white-space:nowrap;width:max-content`);
  text.append(head, word(p.line, `font:${inks.weights?.body ?? 450} ${wide ? 32 : 46}px/1.3 "${inks.fonts.body}";text-wrap:balance`));
  if (p.address) text.append(word(p.address, `font:400 ${wide ? 19 : 28}px/1.35 "${inks.fonts.code}";color:${inks.quiet}`));
  d.append(img, text);
  for (const e of document.querySelectorAll('[data-poster]')) e.remove();
  d.dataset.poster = '1';
  document.body.append(d);
  await document.fonts.ready;
  // As large as the width allows. A long name goes on two lines rather than small.
  const size = Math.min(wide ? 110 : 190, (100 * room) / head.getBoundingClientRect().width);
  head.style.fontSize = `${Math.max(size, wide ? 52 : 84)}px`;
  if (size < (wide ? 52 : 84)) Object.assign(head.style, { whiteSpace: 'normal', width: 'auto' });
}
/** A moment of a poster film. */
function printing(ask: Ask, p: Posters): { url: string; info: Info } {
  const w = ask.width,
    h = Math.round((w * 1080) / film.W / 2) * 2,
    r = p.shoot(ask.blind ? ask.times.slice(0, 1) : ask.times, w, ask.samples, !!ask.measure, ask.words !== false),
    boxes = r.boxes as Info['boxes'];
  if (paper.width !== w || paper.height !== h) Object.assign(paper, { width: w, height: h });
  const c = paper.getContext('2d', { alpha: false, willReadFrequently: true }) as C2;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.drawImage(r.picture, 0, 0);
  if (ask.measure) {
    const d = c.getImageData(0, 0, w, h).data;
    for (const b of boxes) {
      b.contrast = contrast(d, b, w, h, w / film.W);
      // Every word lies on a plate or a band of its own.
      b.over = b.near = 0;
    }
  }
  return {
    url: paper.toDataURL('image/jpeg', ask.quality ?? 0.95),
    info: {
      t: ask.times[0]!,
      scene: r.scene,
      boxes,
      did: [r.name],
      triangles: studio.renderer.info.render.triangles,
      ...(r.photos.length ? { photos: r.photos } : {}),
    },
  };
}
async function render(ask: Ask): Promise<{ url: string; dom?: { w: number; h: number }; info: Info }> {
  if (posters) return printing(ask, posters);
  if (shots.get(sceneAt(ask.times[0]!).id)!.page) return lay(ask, ask.words !== false);
  studio.renderer.domElement.style.display = '';
  glass.style.display = night.style.display = 'none';
  for (const p of pages.values()) p.host.style.display = 'none';
  const w = ask.width,
    h = Math.round((w * 1080) / film.W / 2) * 2,
    f = film.look.finish;
  if (page.width !== w || page.height !== h) Object.assign(page, { width: w, height: h });
  studio.begin(w, h);
  let light = film.look.light,
    black = 0;
  const times = RATE[film.look.way.clock] ? [posed(ask.times[0]!)] : ask.times;
  const T0 = times[0]!,
    s0 = sceneAt(T0),
    one = (s: Scene, t: number, n: number) => {
      const shot = shots.get(s.id)!;
      if (shot.draw) {
        for (let i = 0; i < n; i++) studio.flatten(drawnFlat(s, t));
        return;
      }
      restore();
      only(shot.set);
      dress(shot);
      light = lit(film.look.light, shot.light);
      shot.play?.(t, world, kit, { light, length: s.seconds });
      studio.expose(viewAt(s, t), light, n, w, h);
    };
  const flat = !!shots.get(s0.id)!.draw,
    each = Math.max(1, Math.round(ask.samples / times.length)),
    boil = film.look.fps % 8 ? film.look.fps / 4 : 8;
  held = Math.floor((T0 - s0.start) * boil + 0.01) / boil;
  for (const T of times) {
    const s = sceneAt(T),
      shot = shots.get(s.id)!,
      t = T - s.start,
      i = film.scenes.indexOf(s),
      long = shot.enterSeconds ?? 0.6;
    const k = shot.enter === 'dissolve' && i > 0 && t < long ? ease(t, 0, long) : 1;
    if (k < 1) {
      const p = film.scenes[i - 1]!,
        total = flat ? 12 : each,
        a = Math.round(total * (1 - k));
      if (a) one(p, p.seconds + t, a);
      if (total - a) one(s, t, total - a);
    } else one(s, t, flat ? 1 : each);
  }
  const shot = shots.get(s0.id)!,
    t0 = T0 - s0.start;
  if (!flat) dress(shot);
  if (shot.enter === 'black') black = 1 - ease(t0, 0, shot.enterSeconds ?? 0.8);
  const seen = flat ? undefined : viewAt(s0, t0);
  studio.develop(
    f,
    light,
    black,
    ask.frame ?? 0,
    w,
    h,
    !flat && film.look.way.size === 'miniature',
    flat,
    seen && { x: 0.5 + seen.side, y: 0.5 + seen.lift, yaw: seen.yaw },
  );
  if (paper.width !== w || paper.height !== h) Object.assign(paper, { width: w, height: h });
  const c = paper.getContext('2d', { alpha: false, willReadFrequently: true }) as C2;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.drawImage(studio.renderer.domElement, 0, 0);
  c.scale(w / film.W, h / 1080);
  const project = flat ? (p: THREE.Vector3) => ({ x: p.x, y: p.y, z: 0 }) : studio.projector(viewAt(s0, t0), film.W),
    type = new Type(c, flat ? film.look.inks : inksOf(shot), film.W, project, film.look.way.words, !flat && !!studio.press.kind);
  const bare = ask.measure ? c.getImageData(0, 0, w, h) : null;
  if (!flat) {
    restore();
    only(shot.set);
    shot.play?.(t0, world, kit, { light: lit(film.look.light, shot.light), length: s0.seconds });
  }
  // What is behind the words is measured with their wash and without them.
  type.silent = true;
  if (bare) {
    written(type, t0, s0.words ?? []);
    shot.words?.(type, t0, world, kit, s0.seconds);
  }
  const behind = bare ? c.getImageData(0, 0, w, h).data : new Uint8ClampedArray();
  if (bare) c.putImageData(bare, 0, 0);
  type.silent = ask.words === false;
  type.boxes = [];
  written(type, t0, s0.words ?? []);
  shot.words?.(type, t0, world, kit, s0.seconds);
  const boxes = type.boxes as Info['boxes'];
  // The words again, on a black picture, tell which pixels are letters; what is behind those is what the eye has to tell them from.
  if (bare) {
    const now = c.getImageData(0, 0, w, h).data,
      k = w / film.W;
    for (const b of boxes) {
      b.contrast = contrast(now, b, w, h, k);
      b.over = crossed(behind, b, w, h, k);
      const air = b.size * 0.4;
      b.near = crossed(behind, { ...b, x: b.x - air, y: b.y - air, w: b.w + air * 2, h: b.h + air * 2 }, w, h, k);
    }
  }
  const prints: { text: string; high: number; cut: number }[] = [],
    photos: { file: string; sharp: number }[] = [];
  if (!flat && ask.measure) {
    const p = new THREE.Vector3(),
      a = new THREE.Vector3(),
      b = new THREE.Vector3();
    studio.root.updateMatrixWorld(true);
    studio.root.traverseVisible((o) => {
      const f = o.userData.photo as { file: string; px: number; w: number } | undefined;
      if (f) {
        const l = project(o.localToWorld(a.set(-f.w / 2, 0, 0))),
          r = project(o.localToWorld(b.set(f.w / 2, 0, 0))),
          m = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2 };
        if (m.x > -film.W && m.x < film.W * 2 && m.y > -1080 && m.y < 2160) photos.push({ file: f.file, sharp: Math.hypot(r.x - l.x, r.y - l.y) / f.px });
      }
      const q = o.userData.print as { text: string; high: number; w: number } | undefined;
      if (!q?.text) return;
      const mid = project(o.getWorldPosition(p));
      if (mid.x < 0 || mid.x > film.W || mid.y < 0 || mid.y > 1080) return;
      // How high the letters are on the picture: a step up on the thing, projected. This also sees tilt.
      const lo = project(o.localToWorld(a.set(0, 0, 0))),
        hi = project(o.localToWorld(b.set(0, q.high, 0)));
      const high = Math.hypot(hi.x - lo.x, hi.y - lo.y) / 1080,
        l = project(o.localToWorld(a.set(-q.w / 2, 0, 0))).x,
        r = project(o.localToWorld(b.set(q.w / 2, 0, 0))).x;
      prints.push({ text: q.text, high, cut: Math.max(0, Math.max(-Math.min(l, r), Math.max(l, r) - film.W) / Math.max(1, Math.abs(r - l))) });
    });
  }
  const v0 = flat ? null : viewAt(s0, t0);
  const area = (things: THREE.Object3D[]) => {
    const v = viewAt(s0, t0);
    let x0 = 9e9,
      y0 = 9e9,
      x1 = -9e9,
      y1 = -9e9;
    for (const o of things) {
      const e = extent(o, v.yaw, v.pitch),
        q = project(e.mid),
        s = film.W / v.wide;
      x0 = Math.min(x0, q.x - (e.w * s) / 2);
      x1 = Math.max(x1, q.x + (e.w * s) / 2);
      y0 = Math.min(y0, q.y - (e.h * s) / 2);
      y1 = Math.max(y1, q.y + (e.h * s) / 2);
    }
    const iw = Math.max(0, Math.min(film.W, x1) - Math.max(0, x0)),
      ih = Math.max(0, Math.min(1080, y1) - Math.max(0, y0));
    return { x: x0 / film.W, y: y0 / 1080, w: (x1 - x0) / film.W, h: (y1 - y0) / 1080, inside: (iw * ih) / Math.max(1, (x1 - x0) * (y1 - y0)) };
  };
  const seenHere = (o: THREE.Object3D) => {
    let up: THREE.Object3D | null = o;
    while (up && up !== studio.root) {
      if (!up.visible) return false;
      up = up.parent;
    }
    return !!up;
  };
  const things = !flat && shot.subject ? [shot.subject(world)].flat().filter((o) => o && seenHere(o)) : [],
    subject = things.length ? area(things) : undefined,
    h0 = flat ? undefined : (world.hero as THREE.Object3D | undefined);
  let hero: number | undefined;
  if (h0?.isObject3D) {
    const q = seenHere(h0) ? area([h0]) : null;
    // What counts is how much of the picture it takes, and that a good part of it is there.
    hero = q && q.inside > 0.15 ? +Math.min(1, Math.max(q.w, q.h) * Math.sqrt(q.inside)).toFixed(3) : 0;
  }
  return {
    url: paper.toDataURL('image/jpeg', ask.quality ?? 0.95),
    info: {
      t: T0,
      scene: s0.id,
      boxes,
      triangles: studio.renderer.info.render.triangles,
      ...(prints.length ? { prints } : {}),
      ...(photos.length ? { photos } : {}),
      ...(hero !== undefined ? { hero } : {}),
      ...(subject ? { subject } : {}),
      ...(v0 ? { view: { yaw: v0.yaw, pitch: v0.pitch, wide: v0.wide, at: v0.at.toArray() as [number, number, number], set: shot.set ?? '' } } : {}),
    },
  };
}
/** Every thing of the world by itself, for a first look at what was built. */
async function thing(
  i: number,
  width: number,
): Promise<{ name: string; parts: number; stuffs: number; blank: boolean; size: number; low: number; url: string } | null> {
  const all = Object.entries(world).flatMap(([k, v]) => {
      const one = Array.isArray(v) ? v[0] : v;
      return (one as THREE.Object3D)?.isObject3D ? [[Array.isArray(v) ? `${k}[0]` : k, one as THREE.Object3D] as const] : [];
    }),
    within = (o: THREE.Object3D) => {
      for (let p = o.parent; p; p = p.parent) if (all.some(([, x]) => x === p)) return true;
      return false;
    },
    // The parts of a thing and second names for it are for the shots. Here every thing is shown once, the hero first.
    list = all
      .sort((x, y) => Number(y[0] === 'hero') - Number(x[0] === 'hero'))
      .filter(([, o], n) => all.findIndex(([, x]) => x === o) === n)
      .filter(([, o]) => !within(o)),
    hit = list[i];
  if (!hit) return null;
  const [name, o] = hit,
    w = width,
    h = Math.round((w * 0.75) / 2) * 2;
  restore();
  const own = new Set<THREE.Object3D>();
  o.traverse((x) => own.add(x));
  for (let p = o.parent; p; p = p.parent) {
    own.add(p);
    p.visible = true;
  }
  // One that stands in no room is taken into this one for the picture.
  const loose = !o.parent;
  if (loose) studio.root.add(o);
  studio.root.traverse((x) => {
    if (!own.has(x)) x.visible = false;
  });
  o.visible = true;
  let parts = 0,
    printed = false;
  const stuff = new Set<string>();
  o.traverse((x) => {
    const m = x as THREE.Mesh;
    if (!m.isMesh) return;
    parts++;
    for (const q of [m.material].flat() as THREE.MeshPhysicalMaterial[]) {
      stuff.add(`${q.color?.getHexString()}${q.metalness}${q.transmission}${q.map ? 'map' : ''}`);
      printed ||= !!q.map || !!(q as unknown as THREE.ShaderMaterial).uniforms;
    }
  });
  const b = new THREE.Box3().setFromObject(o),
    e = extent(o, 28, 18),
    light = structuredClone(film.look.light),
    size = Math.max(e.w, e.h);
  studio.begin(w, h);
  studio.expose(
    full({ at: [e.mid.x, e.mid.y, e.mid.z], wide: Math.max(0.05, Math.max(e.w, e.h / 0.75) / 0.78), yaw: 28, pitch: 18, blur: 0.3 }, 4 / 3),
    light,
    32,
    w,
    h,
  );
  studio.develop(film.look.finish, light, 0, 0, w, h);
  const c = document.createElement('canvas');
  Object.assign(c, { width: w, height: h });
  const g = c.getContext('2d')!;
  g.drawImage(studio.renderer.domElement, 0, 0);
  g.font = `600 ${h * 0.07}px "${film.look.inks.fonts.body}"`;
  g.lineWidth = h * 0.02;
  g.strokeStyle = '#000';
  g.fillStyle = '#fff';
  g.lineJoin = 'round';
  g.strokeText(name, h * 0.05, h * 0.1);
  g.fillText(name, h * 0.05, h * 0.1);
  if (loose) o.removeFromParent();
  restore();
  return {
    name,
    parts,
    stuffs: stuff.size,
    blank: !printed && parts <= 2 && !(o as THREE.InstancedMesh).isInstancedMesh,
    size,
    low: b.min.y,
    url: c.toDataURL('image/jpeg', 0.92),
  };
}
/** The texts of the script. Those that share a place and overlap in time stand under each other. */
function written(type: Type, t: number, list: Text[]) {
  const groups: Text[][] = [];
  for (const w of [...list].sort((a, b) => a.from - b.from)) {
    const g = groups.find((x) => (x[0]!.at ?? 'left') === (w.at ?? 'left') && x.some((y) => w.from < y.to - 0.05));
    if (g) g.push(w);
    else groups.push([w]);
  }
  for (const g of groups)
    type.block(t, {
      at: g[0]!.at ?? 'left',
      from: g[0]!.from,
      to: Math.max(...g.map((x) => x.to)),
      wash: g.find((x) => x.wash)?.wash ?? false,
      lines: g.map((x) => ({ text: x.text, role: x.role ?? 'line', from: x.from, to: x.to, ...(x.ink ? { ink: film.look.colours[x.ink] ?? x.ink } : {}) })),
    });
}
const linear = (v: number) => (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4),
  lum = (r: number, g: number, b: number) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
/** WCAG contrast of the finished pixels: the ink against the tenth of the ground around it that is nearest to the ink. */
function contrast(d: Uint8ClampedArray, b: Box, w: number, h: number, k: number) {
  const [x0, x1, y0, y1] = [
      clamp(b.x * k - 4, 0, w - 1),
      clamp((b.x + b.w) * k + 4, 0, w - 1),
      clamp(b.y * k - 4, 0, h - 1),
      clamp((b.y + b.h) * k + 4, 0, h - 1),
    ].map(Math.round) as [number, number, number, number],
    all: number[] = [],
    step = Math.max(1, Math.round(((x1 - x0) * (y1 - y0)) / 9000));
  let i = 0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      if (i++ % step === 0) {
        const p = (y * w + x) * 4;
        all.push(lum(d[p]!, d[p + 1]!, d[p + 2]!));
      }
  if (all.length < 20) return 1;
  const ink = new THREE.Color(b.ink),
    L = 0.2126 * ink.r + 0.7152 * ink.g + 0.0722 * ink.b,
    far = all.map((v) => (Math.max(v, L) + 0.05) / (Math.min(v, L) + 0.05)).sort((a, q) => a - q);
  return Math.round(far[Math.floor(far.length * 0.55)]! * 100) / 100;
}
/** How much of the place under some words is edges: a line, a border, other letters. */
function crossed(d: Uint8ClampedArray, b: Box, w: number, h: number, k: number) {
  const x0 = Math.max(1, Math.round(b.x * k)),
    x1 = Math.min(w - 2, Math.round((b.x + b.w) * k)),
    y0 = Math.max(1, Math.round((b.y + b.h * 0.1) * k)),
    y1 = Math.min(h - 2, Math.round((b.y + b.h) * k)),
    l = (x: number, y: number) => {
      const p = (y * w + x) * 4;
      return 0.3 * d[p]! + 0.59 * d[p + 1]! + 0.11 * d[p + 2]!;
    };
  let n = 0,
    all = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      all++;
      if (Math.abs(l(x + 1, y) - l(x - 1, y)) > 34 || Math.abs(l(x, y + 1) - l(x, y - 1)) > 34) n++;
    }
  return all ? Math.round((n / all) * 1000) / 1000 : 0;
}
declare global {
  interface Window {
    stage: { load: typeof load; render: typeof render; lay: typeof lay; poster: typeof poster; weigh: typeof weigh; thing: typeof thing; lost: () => boolean };
  }
}
window.stage = { load, render, lay, weigh, poster, thing, lost: () => studio.renderer.getContext().isContextLost() };
