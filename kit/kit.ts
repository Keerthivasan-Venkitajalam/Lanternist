// What a film is written with. One of these goes to world.mjs and to every shot.
import * as THREE from 'three';
import * as time from './time.ts';
import * as made from './made.ts';
import * as props from './props.ts';
import * as materials from './materials.ts';
import type { Light, Room, Studio } from './studio.ts';
import type { Inks } from './type.ts';
import type { View } from './camera.ts';

export function makeKit(
  studio: Studio,
  look: { inks: Inks; colours: Record<string, string>; light: Light; room: Room },
  W: number,
  base: string,
  flat = false,
) {
  const real = (things: unknown[], where: string) => {
    const i = things.findIndex((x) => !(x as THREE.Object3D)?.isObject3D);
    if (i >= 0)
      throw new Error(`${where}: number ${i + 1} is not a thing${things[i] instanceof Promise ? ', it is a promise. Write await in front of it' : ''}`);
  };
  const cache = new Map<string, Promise<THREE.Texture>>();
  made.useFont(look.inks.fonts.head);
  const kit = {
    THREE,
    ...time,
    ...props,
    fonts: look.inks.fonts,
    /** Things that are already built: kit.made.scales(), kit.made.stamp({ print: '5 c' }) … */
    made,
    letters: (text: string, size: number, m: THREE.Material, how: Parameters<typeof props.letters>[3] = {}) =>
      props.letters(text, size, m, { font: `"${look.inks.fonts.head}"`, weight: look.inks.weights?.head ?? 700, ...how }),
    listing: (text: string, w: number, how: Parameters<typeof props.listing>[2] = {}) =>
      props.listing(text, w, { font: look.inks.fonts.code, accent: look.inks.accent, ...how }),
    /**
     * A plane whose drawing changes: a number on a drum, a needle on a dial, a lit display. `f.show(value)` draws it anew.
     * With `power` it shines by itself.
     */
    face(
      w: number,
      h: number,
      draw: (c: CanvasRenderingContext2D, W: number, H: number, value: never) => void,
      how: { px?: number; power?: number; kind?: materials.Surface } = {},
    ) {
      const c = document.createElement('canvas');
      c.width = how.px ?? 768;
      c.height = Math.round((c.width * h) / w);
      const t = new THREE.CanvasTexture(c),
        m = materials.surface(how.kind ?? 'card', '#fff', { bump: 0.05 });
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 16;
      m.map = t;
      // What is not drawn is not there.
      m.alphaTest = 0.5;
      if (how.power) Object.assign(m, { emissiveMap: t, emissive: new THREE.Color('#fff'), emissiveIntensity: how.power });
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m) as unknown as THREE.Mesh & { show: (value: unknown) => void };
      f.castShadow = false;
      f.receiveShadow = true;
      f.userData.printed = true;
      f.show = (value) => {
        const key = JSON.stringify(value) ?? '';
        if (f.userData.v === key) return;
        f.userData.v = key;
        const x = c.getContext('2d')!;
        x.save();
        x.clearRect(0, 0, c.width, c.height);
        draw(x, c.width, c.height, value as never);
        x.restore();
        t.needsUpdate = true;
      };
      // A face that shows always the same does not have to be asked.
      if (draw.length < 4) f.show(0);
      return f;
    },
    surface: materials.surface,
    light: materials.light,
    /** The width of the picture when it is 1080 high. */
    W,
    H: 1080,
    /** The colours of the look, by name. */
    colours: look.colours,
    inks: look.inks,
    /** Everything three-dimensional goes in here: kit.add(thing, thing). Returns the first. */
    add<T extends THREE.Object3D>(first: T, ...more: THREE.Object3D[]): T {
      real([first, ...more], 'kit.add');
      studio.root.add(first, ...more);
      return first;
    },
    /** A place of its own. Only shots that name it with `set: 'name'` see what is in it. */
    set(name: string, ...things: THREE.Object3D[]) {
      const g = new THREE.Group();
      g.name = `set:${name}`;
      real(things, `kit.set('${name}')`);
      g.add(...things);
      studio.root.add(g);
      return g;
    },
    /** A small lamp with a place: a bulb, a candle, a screen that lights the table. */
    lamp(at: [number, number, number], colour: string, power = 1, size = 0.05) {
      const l = new THREE.PointLight(colour, power, 0, 2);
      l.position.set(...at);
      l.castShadow = true;
      l.shadow.mapSize.set(512, 512);
      l.shadow.normalBias = 0.004;
      l.shadow.camera.near = Math.max(0.02, size);
      studio.points.push({ light: l, size });
      studio.root.add(l);
      return l;
    },
    /** A picture from film/assets, as a texture for kit.screen, kit.photo or a material. */
    asset(file: string) {
      let p = cache.get(file);
      if (!p) {
        p = new THREE.TextureLoader().loadAsync(`${base}assets/${file}`).then(
          (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 16;
            return t;
          },
          async () => {
            // A picture can also fail because the computer is out of memory. Then it is there, and saying otherwise sends people the wrong way.
            const there = await fetch(`${base}assets/${file}`, { method: 'HEAD' }).then(
              (r) => r.ok,
              () => null,
            );
            throw new Error(
              there === false
                ? `film/assets/${file} is not there`
                : `film/assets/${file} could not be opened. ${there ? 'It is there, but it is no picture a browser can read' : 'This computer is short of memory or disk: close other programs and try again'}`,
            );
          },
        );
        cache.set(file, p);
      }
      return p;
    },
    async image(file: string) {
      return (await kit.asset(file)).image as HTMLImageElement;
    },
    async text(file: string) {
      const r = await fetch(`${base}assets/${file}`);
      if (!r.ok) throw new Error(`film/assets/${file} is not there`);
      return r.text();
    },
    /** The real program on a tablet that lies or stands in the place. Give it one picture from film/assets, or several, and `t.show(1)` in play changes to the second. `w` is the width of the screen. */
    async tablet(files: string | string[], w: number, how: { crop?: [number, number, number, number]; colour?: string } = {}) {
      const screens = await Promise.all([files].flat().map((f) => kit.photo(f, w, { thick: 0.002, paper: false, ...(how.crop ? { crop: how.crop } : {}) }))),
        h = Math.max(...screens.map((s) => (s.children.at(-1) as THREE.Mesh<THREE.PlaneGeometry>).geometry.parameters.height)),
        e = Math.min(0.06, w * 0.045),
        glass = new THREE.Mesh(new THREE.PlaneGeometry(w + e * 1.5, h + e * 1.5), materials.surface('glass', '#ffffff', { see: 0.05 })),
        show = (n: number) => {
          screens.forEach((s, i) => {
            s.visible = i === Math.max(0, Math.min(screens.length - 1, Math.floor(n)));
          });
        };
      for (const s of screens) s.position.z = 0.016;
      glass.position.z = 0.021;
      glass.castShadow = false;
      show(0);
      const body = props.box(w + e * 2, h + e * 2, 0.03, materials.surface('plastic', how.colour ?? '#16181c', { rough: 0.3 }), 0.014);
      // The glass lies over the screen. Without this mark a headline across the program would count as one over an empty table.
      for (const o of [body, glass])
        o.traverse((x) => {
          x.userData.printed = true;
        });
      return Object.assign(props.group(body, ...screens, glass), { show, high: h });
    },
    /** A picture from film/assets, `w` wide, or a part of it: crop is [x, y, width, height] in its own pixels. */
    async photo(file: string, w: number, how: number | { thick?: number; crop?: [number, number, number, number]; paper?: boolean; lit?: number } = {}) {
      const o = typeof how === 'number' ? { thick: how } : how,
        thick = o.thick ?? 0.006,
        all = await kit.asset(file),
        i = all.image as HTMLImageElement,
        [cx, cy, cw, ch] = o.crop ?? [0, 0, i.width, i.height];
      if (cx < 0 || cy < 0 || cw < 8 || ch < 8 || cx + cw > i.width || cy + ch > i.height)
        throw new Error(`photo('${file}'): the crop is outside the picture, which is ${i.width} x ${i.height}`);
      const t = o.crop ? all.clone() : all;
      if (o.crop) {
        t.repeat.set(cw / i.width, ch / i.height);
        t.offset.set(cx / i.width, 1 - (cy + ch) / i.height);
        t.needsUpdate = true;
      }
      const h = (w * ch) / cw,
        g = props.sheet(w, h, null, { thick }),
        // A page or a window looks like itself in any light. With `paper` it is a print that lies in the light of the room.
        // In the real place of a page film it lies on the table like everything else: unlit it looked pasted on.
        lies = o.paper ?? (flat && o.lit === undefined),
        m = lies || o.lit !== undefined ? materials.printed(materials.surface('paper', '#fff', { bump: 0.15 })) : materials.asItIs(t);
      if (m instanceof THREE.MeshStandardMaterial) {
        m.map = m.emissiveMap = t;
        m.emissive.set('#fff');
        m.emissiveIntensity = o.lit ?? (o.paper ? 0.42 : 0.16);
      }
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      f.userData.printed = true;
      // A window of 1440 pixels photographed with three pixels for one is 4320 wide.
      // One part of it alone says in its name how many pixels it has for one: total@7x.png.
      const many = Number(/@(\d+)x\.png$/.exec(file)?.[1] ?? Math.max(1, Math.round(i.width / 1440)));
      f.userData.photo = { file, px: cw, w, dense: many, part: cw * ch < i.width * i.height * 0.6 };
      f.receiveShadow = true;
      f.userData.real = true;
      f.position.z = thick / 2 + 0.0006;
      g.add(f);
      return g;
    },
    /** A view that shows this thing: kit.see(thing, { fill: 0.5, yaw: 30, pitch: 15, side: 0.18 }). */
    see: (at: THREE.Object3D | [number, number, number], how: Omit<View, 'at'> = {}): View => ({ at, ...how }),
  };
  return kit;
}
export type Kit = ReturnType<typeof makeKit>;
