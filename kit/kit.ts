// What a film is written with. One of these goes to world.mjs and to every shot.
import * as THREE from 'three';
import * as time from './time.ts';
import * as made from './made.ts';
import * as props from './props.ts';
import * as materials from './materials.ts';
import type { Light, Room, Studio } from './studio.ts';
import type { Inks } from './type.ts';
import type { View } from './camera.ts';

export function makeKit(studio: Studio, look: { inks: Inks; colours: Record<string, string>; light: Light; room: Room }, W: number, base: string) {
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
          () => {
            throw new Error(`film/assets/${file} is not there`);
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
    /** A flat picture from film/assets, `w` wide, lit like paper. */
    async photo(file: string, w: number, thick = 0.006) {
      const t = await kit.asset(file),
        i = t.image as HTMLImageElement,
        h = (w * i.height) / i.width,
        g = props.sheet(w, h, null, { thick }),
        m = materials.surface('paper', '#fff', { bump: 0.15 });
      m.map = t;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      f.receiveShadow = true;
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
