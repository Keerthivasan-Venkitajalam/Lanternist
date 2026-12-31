// Things to build with. One unit is one metre on a table the size of a room: think of a cup as 0.1 and of a door as 2.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BOARDS, boards, asItIs, canvas, surface, printed } from './materials.ts';

type V3 = [number, number, number];
type Mat = THREE.Material | THREE.Material[];
const set = <T extends THREE.Object3D>(o: T, at?: V3, turn?: V3): T => {
  if (at) o.position.set(...at);
  if (turn) o.rotation.set(...(turn.map((d) => (d * Math.PI) / 180) as V3));
  return o;
};
const mesh = (g: THREE.BufferGeometry, m: Mat) => {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = !(m instanceof THREE.MeshBasicMaterial);
  return o;
};
/** Moves something and turns it, in degrees. */
export const place = set;
/** Several things that move as one. */
export const group = (...parts: THREE.Object3D[]) => {
  const g = new THREE.Group(),
    taken = parts.findIndex((p) => p?.parent && !(p.parent as THREE.Scene).isScene);
  if (taken >= 0)
    throw new Error(`group: number ${taken + 1} already belongs to another group. A thing can be in one place only: use .clone() for a second one`);
  if (parts.length) g.add(...parts);
  return g;
};
/** A box with soft edges. Its origin is its middle. */
export const box = (w: number, h: number, d: number, m: Mat, round = 0.02) => {
  const r = Math.min(round, w / 2.05, h / 2.05, d / 2.05);
  const g = r > 0.0004 ? new RoundedBoxGeometry(w, h, d, 4, r) : new THREE.BoxGeometry(w, h, d),
    wood = m as THREE.MeshPhysicalMaterial;
  if (Math.max(w, d) < 1.6 || !wood.userData?.wood) return mesh(g, m);
  // A table top: boards in their real size, along its longer side.
  const p = g.attributes.position!,
    q = g.attributes.normal!,
    uv = g.attributes.uv!;
  for (let i = 0; i < p.count; i++) {
    const flat = Math.abs(q.getY(i)) > 0.5,
      a = flat || Math.abs(q.getZ(i)) > 0.5 ? p.getX(i) : p.getZ(i),
      b = flat ? p.getZ(i) : p.getY(i);
    uv.setXY(i, (w >= d ? a : b) / BOARDS, (w >= d ? b : a) / BOARDS);
  }
  return mesh(g, boards(wood));
};
/** A round bar, standing up. */
export const rod = (radius: number, height: number, m: Mat, top = radius) => mesh(new THREE.CylinderGeometry(top, radius, height, 72), m);
export const ball = (radius: number, m: Mat) => mesh(new THREE.SphereGeometry(radius, 64, 40), m);
export const ring = (radius: number, thick: number, m: Mat) => mesh(new THREE.TorusGeometry(radius, thick, 24, 128), m);
/** Turned on a lathe, like a vase, a lamp or a bell: points [distance from the middle, height] from bottom to top. */
export const turned = (outline: [number, number][], m: Mat) => {
  const c = new THREE.SplineCurve(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const o = mesh(new THREE.LatheGeometry(c.getPoints(outline.length * 10), 96), m);
  if (!Array.isArray(m)) m.side = THREE.DoubleSide;
  return o;
};
/** A flat shape cut out and given a thickness: points [x, y] around its edge. `soft` rounds it into a curve. */
export const cutout = (points: [number, number][], thick: number, m: Mat, soft = false, bevel = 0.004) => {
  const s = new THREE.Shape();
  const p = points.map(([x, y]) => new THREE.Vector2(x, y));
  if (soft) s.setFromPoints(new THREE.SplineCurve([...p, p[0]!]).getPoints(p.length * 12));
  else s.setFromPoints(p);
  return solid([s], thick, m, bevel);
};
const solid = (shapes: THREE.Shape[], thick: number, m: Mat, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(shapes, {
    depth: Math.max(0.0005, thick - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 24,
  });
  g.translate(0, 0, -thick / 2 + bevel);
  return mesh(g, m);
};
/** A toothed wheel. */
export const gear = (radius: number, teeth: number, thick: number, m: Mat, hole = 0.18) => {
  const s = new THREE.Shape(),
    deep = (radius * 2.6) / teeth;
  for (let i = 0; i < teeth; i++)
    for (const [a, r] of [
      [0, radius - deep],
      [0.22, radius - deep],
      [0.34, radius],
      [0.62, radius],
      [0.76, radius - deep],
    ] as const) {
      const w = ((i + a) / teeth) * Math.PI * 2,
        x = Math.cos(w) * r,
        y = Math.sin(w) * r;
      if (i || a) s.lineTo(x, y);
      else s.moveTo(x, y);
    }
  s.closePath();
  s.holes.push(new THREE.Path().absarc(0, 0, radius * hole, 0, Math.PI * 2, true));
  for (let i = 0; i < 5; i++) {
    const w = (i / 5) * Math.PI * 2;
    s.holes.push(new THREE.Path().absarc(Math.cos(w) * radius * 0.52, Math.sin(w) * radius * 0.52, radius * 0.15, 0, Math.PI * 2, true));
  }
  return solid([s], thick, m, Math.min(0.006, thick / 5));
};
/** A cable or a pipe through these points. */
export const cable = (points: V3[], radius: number, m: Mat, smooth = true) => {
  const p = points.map((q) => new THREE.Vector3(...q));
  const c = smooth ? new THREE.CatmullRomCurve3(p, false, 'centripetal') : new THREE.CurvePath<THREE.Vector3>();
  if (!smooth) for (let i = 1; i < p.length; i++) (c as THREE.CurvePath<THREE.Vector3>).add(new THREE.LineCurve3(p[i - 1]!, p[i]!));
  return mesh(new THREE.TubeGeometry(c as THREE.Curve<THREE.Vector3>, Math.max(48, points.length * 20), radius, 16), m);
};
/** A line of light that grows along these points. Set `line.grow` from 0 to 1. */
export function thread(points: V3[], radius: number, colour: string, power = 1.6) {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { grow: { value: 1 }, op: { value: 1 }, tint: { value: new THREE.Color(colour).multiplyScalar(power) } },
    vertexShader:
      'varying float a;varying vec3 n;void main(){a=uv.x;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform float grow,op;uniform vec3 tint;varying float a;varying vec3 n;void main(){if(a>grow)discard;float tip=smoothstep(grow-.04,grow,a)*step(grow,.999);gl_FragColor=vec4(tint*(.45+.55*max(0.,n.z)+tip*2.),op);}',
  });
  const o = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        points.map((q) => new THREE.Vector3(...q)),
        false,
        'centripetal',
      ),
      160,
      radius,
      8,
    ),
    m,
  ) as unknown as THREE.Mesh & { grow: number; fade: number };
  Object.defineProperties(o, {
    grow: {
      get: () => m.uniforms.grow!.value,
      set: (v) => {
        m.uniforms.grow!.value = v;
        o.visible = v > 0.0005 && m.uniforms.op!.value > 0.002;
      },
    },
    fade: {
      get: () => m.uniforms.op!.value,
      set: (v) => {
        m.uniforms.op!.value = v;
        o.visible = v > 0.002 && m.uniforms.grow!.value > 0.0005;
      },
    },
  });
  return o;
}
/** A logo or any drawing, from SVG text, as one solid piece `size` high. Its own colours are kept unless you give a material. */
export function logo(svg: string, size: number, thick: number, m?: Mat) {
  const data = new SVGLoader().parse(svg),
    g = new THREE.Group();
  let i = 0;
  for (const path of data.paths) {
    const style = (path.userData as { style?: { fill?: string } })?.style ?? {};
    if (style.fill === 'none') continue;
    const colour = !style.fill || style.fill === 'currentColor' ? '#111' : `#${path.color.getHexString()}`;
    const o = solid(SVGLoader.createShapes(path), 1, m ?? surface('plastic', colour), 0);
    o.scale.z = 1;
    o.position.z = i++ * 0.02;
    g.add(o);
  }
  const b = new THREE.Box3().setFromObject(g),
    s = b.getSize(new THREE.Vector3()),
    mid = b.getCenter(new THREE.Vector3()),
    k = size / s.y;
  for (const o of g.children) o.position.sub(new THREE.Vector3(mid.x, mid.y, 0));
  g.scale.set(k, -k, thick);
  for (const o of g.children) ((o as THREE.Mesh).material as THREE.Material).side = THREE.DoubleSide;
  return group(g);
}
/** Puts the same thing in many places at once. `many.set(i, at, turn, size)` moves one of them. */
export function many(one: THREE.Mesh, count: number) {
  const o = new THREE.InstancedMesh(one.geometry, one.material, count) as THREE.InstancedMesh & {
    set(i: number, at: V3, turn?: V3, size?: number | V3, colour?: string): void;
  };
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  const d = new THREE.Object3D(),
    c = new THREE.Color();
  if (one.material instanceof THREE.Material) for (let i = 0; i < count; i++) o.setColorAt(i, c.set('#fff'));
  o.set = (i, at, turn = [0, 0, 0], size = 1, colour) => {
    set(d, at, turn);
    if (typeof size === 'number') d.scale.setScalar(Math.max(1e-5, size));
    else d.scale.set(...size);
    d.updateMatrix();
    o.setMatrixAt(i, d.matrix);
    o.instanceMatrix.needsUpdate = true;
    if (colour) {
      o.setColorAt(i, c.set(colour));
      o.instanceColor!.needsUpdate = true;
    }
  };
  for (let i = 0; i < count; i++) o.set(i, [0, -999, 0]);
  return o;
}
export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
/** A picture drawn by `draw(c, w, h)` on a canvas `px` wide. Use it for labels, screens, tickets, posters. */
export function picture(w: number, h: number, draw: Draw, px = 1024) {
  const [c, x] = canvas(px, Math.round((px * h) / w));
  draw(x, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}
/** A printed sheet: paper, a card, a ticket, a poster. It faces the camera. `curl` bends it. */
export function sheet(
  w: number,
  h: number,
  draw: Draw | null,
  how: { kind?: 'paper' | 'card' | 'plastic' | 'cloth'; colour?: string; thick?: number; px?: number; curl?: number; clear?: boolean } = {},
) {
  const thick = how.thick ?? 0.004,
    side = surface(how.kind ?? 'paper', how.colour),
    g = new RoundedBoxGeometry(w, h, thick, 2, thick / 2.1),
    o = group();
  void g;
  const body = mesh(new THREE.BoxGeometry(w, h, thick, how.curl ? 48 : 1, 1, 1), side),
    bend = (q: THREE.BufferGeometry) => {
      if (!how.curl) return;
      const p = q.attributes.position!;
      for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + how.curl! * w * ((p.getX(i) / w) ** 2 * 4 - 0.33));
      q.computeVertexNormals();
    };
  bend(body.geometry);
  o.add(body);
  if (draw) {
    const front = printed(surface(how.kind ?? 'paper', '#fff'));
    front.map = picture(
      w,
      h,
      (c, a, b) => {
        c.fillStyle = how.colour ?? `#${side.color.getHexString()}`;
        if (!how.clear) c.fillRect(0, 0, a, b);
        draw(c, a, b);
      },
      how.px,
    );
    if (how.clear) front.transparent = true;
    const f = mesh(new THREE.PlaneGeometry(w, h, how.curl ? 48 : 1, 1), front);
    bend(f.geometry);
    f.position.z = thick / 2 + 0.0006;
    f.castShadow = false;
    f.userData.printed = true;
    o.add(f);
    (o as THREE.Group & { front?: THREE.Mesh }).front = f;
  }
  return o as THREE.Group & { front?: THREE.Mesh };
}
/** A lit screen that shows a picture (a texture from kit.asset, or a drawing), with a body around it. */
export function screen(w: number, h: number, show: THREE.Texture | Draw, how: { frame?: Mat; edge?: number; power?: number; px?: number } = {}) {
  if (how.frame && !(how.frame as unknown as THREE.Material).isMaterial)
    throw new Error('screen(…, { frame }): frame is a surface, for example surface("wood"). Leave it out for a dark one');
  const t = show instanceof THREE.Texture ? show : picture(w, h, show, how.px ?? 1600),
    e = how.edge ?? 0.02,
    g = group(box(w + e * 2, h + e * 2, 0.03, how.frame ?? surface('iron', '#15171a'), 0.012));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), asItIs(t, how.power ?? 1));
  f.position.z = 0.0165;
  if (show instanceof THREE.Texture) f.userData.real = true;
  g.add(f);
  return g;
}
/** Real text from the project: code, a log, the output of a command. `mark` lights up lines (the first is 1). `upto` in `play` is not possible here: build several, or cover it. */
export function listing(
  text: string,
  w: number,
  how: { ink?: string; ground?: string; mark?: number[]; accent?: string; rows?: number; as?: 'sheet' | 'screen'; font?: string } = {},
) {
  const lines = text
      .replace(/\t/g, '  ')
      .split('\n')
      .slice(0, how.rows ?? 16),
    long = Math.max(24, ...lines.map((l) => l.length)),
    px = 2048,
    size = (px * 0.88) / (long * 0.6),
    lead = size * 1.5,
    high = Math.ceil(lines.length * lead + px * 0.12),
    h = (w * high) / px,
    ink = how.ink ?? '#1c1c1a',
    ground = how.ground ?? '#f2efe6',
    draw: Draw = (c, W, H) => {
      c.fillStyle = ground;
      c.fillRect(0, 0, W, H);
      c.font = `500 ${size}px "${how.font ?? 'Code'}"`;
      c.textBaseline = 'middle';
      lines.forEach((l, i) => {
        const y = px * 0.06 + (i + 0.5) * lead;
        if (how.mark?.includes(i + 1)) {
          c.globalAlpha = 0.28;
          c.fillStyle = how.accent ?? '#ffcf4a';
          c.fillRect(0, y - lead / 2, W, lead);
          c.globalAlpha = 1;
        }
        c.fillStyle = ink;
        c.fillText(l, px * 0.06, y);
      });
    };
  const o = how.as === 'screen' ? screen(w, h, draw, { px }) : sheet(w, h, draw, { colour: ground, px });
  o.userData.print = {
    text: (lines.find((l) => l.trim().length > 3) ?? '').trim().slice(0, 40),
    high: (size * w) / px,
    w: (w * (px * 0.06 + Math.max(...lines.map((l) => l.length)) * size * 0.6)) / px,
  };
  return o;
}
/** Letters as solid things that stand in the light. `size` is the height of a capital. */
export function letters(text: string, size: number, m: Mat, how: { font?: string; weight?: number; thick?: number } = {}) {
  // Drawn large, traced along the edge, and cut out. That works with every font on the page.
  const px = 160,
    [c, x] = canvas(8, 8),
    font = `${how.weight ?? 700} ${px}px ${how.font ?? 'Head'}`;
  x.font = font;
  const wide = Math.ceil(x.measureText(text).width) + 40,
    high = Math.round(px * 1.5);
  c.width = wide;
  c.height = high;
  const y = c.getContext('2d', { willReadFrequently: true })!;
  y.font = font;
  y.fillText(text, 20, px * 1.08);
  const d = y.getImageData(0, 0, wide, high).data,
    cap = y.measureText('H').actualBoundingBoxAscent,
    k = size / cap,
    shapes = trace(d, wide, high).map((loop) => loop.map(([a, b]) => new THREE.Vector2((a - wide / 2) * k, (px * 1.08 - b) * k)));
  const outer = shapes.filter((s) => THREE.ShapeUtils.area(s) < 0),
    holes = shapes.filter((s) => THREE.ShapeUtils.area(s) >= 0),
    out = outer.map((s) => new THREE.Shape(s));
  for (const q of holes) {
    const home = out
      .filter((_, i) => inside(q[0]!, outer[i]!))
      .sort((a, b) => Math.abs(THREE.ShapeUtils.area(a.getPoints())) - Math.abs(THREE.ShapeUtils.area(b.getPoints())))[0];
    home?.holes.push(new THREE.Path(q));
  }
  return solid(out, how.thick ?? size * 0.22, m, Math.min(0.02 * size, 0.004));
}
const inside = (p: THREE.Vector2, s: THREE.Vector2[]) => {
  let r = false;
  for (let i = 0, j = s.length - 1; i < s.length; j = i++) {
    const a = s[i]!,
      b = s[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) r = !r;
  }
  return r;
};
/** Marching squares over the alpha of a picture: every edge as a closed loop, with the crossing point worked out. */
function trace(d: Uint8ClampedArray, w: number, h: number): [number, number][][] {
  const a = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]! / 255),
    next = new Map<string, [number, number, string]>(),
    id = (x: number, y: number) => `${x.toFixed(3)},${y.toFixed(3)}`,
    cut = (p: number, q: number) => (0.5 - p) / (q - p);
  for (let y = -1; y < h; y++)
    for (let x = -1; x < w; x++) {
      const tl = a(x, y),
        tr = a(x + 1, y),
        br = a(x + 1, y + 1),
        bl = a(x, y + 1),
        n = (tl > 0.5 ? 8 : 0) | (tr > 0.5 ? 4 : 0) | (br > 0.5 ? 2 : 0) | (bl > 0.5 ? 1 : 0);
      if (n === 0 || n === 15) continue;
      const T: [number, number] = [x + cut(tl, tr), y],
        R: [number, number] = [x + 1, y + cut(tr, br)],
        B: [number, number] = [x + cut(bl, br), y + 1],
        L: [number, number] = [x, y + cut(tl, bl)];
      const go = (p: [number, number], q: [number, number]) => next.set(id(...p), [q[0], q[1], id(...q)]);
      // The filled side is always on the left of the way, so that outer edges and holes turn in opposite directions.
      const ways: Record<number, [[number, number], [number, number]][]> = {
        1: [[L, B]],
        2: [[B, R]],
        3: [[L, R]],
        4: [[R, T]],
        5: [
          [L, T],
          [R, B],
        ],
        6: [[B, T]],
        7: [[L, T]],
        8: [[T, L]],
        9: [[T, B]],
        10: [
          [T, R],
          [B, L],
        ],
        11: [[T, R]],
        12: [[R, L]],
        13: [[R, B]],
        14: [[B, L]],
      };
      for (const [p, q] of ways[n]!) go(p, q);
    }
  const loops: [number, number][][] = [];
  while (next.size) {
    const start = next.keys().next().value as string,
      loop: [number, number][] = [];
    let at = start;
    for (;;) {
      const n = next.get(at);
      if (!n) break;
      next.delete(at);
      loop.push([n[0], n[1]]);
      at = n[2];
      if (at === start) break;
    }
    if (loop.length > 8) loops.push(slim(loop, 0.18));
  }
  return loops;
}
/** Leaves out points that lie on a straight line between their neighbours. */
function slim(p: [number, number][], far: number): [number, number][] {
  const keep = new Uint8Array(p.length),
    half = p.length >> 1;
  keep[0] = keep[half] = 1;
  const go = (a: number, b: number) => {
    let best = 0,
      at = -1;
    const [x0, y0] = p[a]!,
      [x1, y1] = p[b % p.length]!,
      l = Math.hypot(x1 - x0, y1 - y0) || 1;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = p[i]!,
        e = Math.abs((x - x0) * (y1 - y0) - (y - y0) * (x1 - x0)) / l;
      if (e > best) {
        best = e;
        at = i;
      }
    }
    if (best > far) {
      keep[at] = 1;
      go(a, at);
      go(at, b);
    }
  };
  go(0, half);
  go(half, p.length);
  return p.filter((_, i) => keep[i]);
}
