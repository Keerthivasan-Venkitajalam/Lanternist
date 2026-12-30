// The lantern at the top of the page: the slides of the films, thrown on a sheet.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Slide {
  src: string;
  title: string;
  verdict: string;
  href: string;
}
const box = document.querySelector<HTMLElement>('.hall')!,
  slides: Slide[] = JSON.parse(document.querySelector('#slides')!.textContent!),
  label = document.querySelector<HTMLAnchorElement>('.now')!,
  still = matchMedia('(prefers-reduced-motion: reduce)');
const S = 1024,
  glass = document.createElement('canvas');
glass.width = S;
glass.height = 720;
const ink = glass.getContext('2d')!;

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });
// The window of the slide carrier. Each picture keeps its own shape and is shown whole.
const WIN = { x: 44, y: 40, w: 936, h: 640 };
function paint(a: HTMLImageElement | null, b: HTMLImageElement | null, k: number) {
  ink.fillStyle = '#000';
  ink.fillRect(0, 0, S, glass.height);
  ink.save();
  ink.beginPath();
  ink.roundRect(WIN.x, WIN.y, WIN.w, WIN.h, 64);
  ink.clip();
  ink.fillStyle = '#0a0705';
  ink.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  const put = (i: HTMLImageElement | null, dx: number) => {
    if (!i) return;
    const f = Math.min(WIN.w / i.naturalWidth, WIN.h / i.naturalHeight),
      w = i.naturalWidth * f,
      h = i.naturalHeight * f;
    ink.save();
    ink.beginPath();
    ink.roundRect(WIN.x + (WIN.w - w) / 2 + dx, WIN.y + (WIN.h - h) / 2, w, h, 34);
    ink.clip();
    ink.drawImage(i, WIN.x + (WIN.w - w) / 2 + dx, WIN.y + (WIN.h - h) / 2, w, h);
    ink.restore();
  };
  put(a, -k * (WIN.w + 60));
  put(b, (1 - k) * (WIN.w + 60));
  ink.restore();
}

function start() {
  const canvas = document.querySelector<HTMLCanvasElement>('.hall canvas')!,
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d0a10');
  scene.fog = new THREE.Fog('#0d0a10', 9, 17);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.13;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);

  const std = (color: string, rough: number, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const brass = std('#c08a3a', 0.26, 1),
    tin = std('#5a1a16', 0.38, 0.35),
    wood = std('#4a2413', 0.5),
    soot = std('#17110f', 0.6, 0.4);
  const add = (
    g: THREE.BufferGeometry,
    m: THREE.Material,
    p: [number, number, number],
    r: [number, number, number] = [0, 0, 0],
    to: THREE.Object3D = scene,
  ) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(...p);
    o.rotation.set(...r);
    o.castShadow = o.receiveShadow = true;
    to.add(o);
    return o;
  };

  // The room.
  add(new THREE.PlaneGeometry(40, 14), std('#3a3341', 0.95), [0, 4, -5.2]).castShadow = false;
  add(new THREE.PlaneGeometry(40, 30), std('#241a17', 0.7), [0, -1.1, 0], [-Math.PI / 2, 0, 0]).castShadow = false;

  // The sheet hangs from a rod and is never quite flat.
  const SHEET = { x: 1.3, y: 1.92, w: 5.3, h: 3.6, z: -4.6 },
    cloth = new THREE.PlaneGeometry(SHEET.w, SHEET.h, 90, 50),
    at = cloth.attributes.position!;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i),
      y = at.getY(i),
      low = (SHEET.h / 2 - y) / SHEET.h;
    at.setZ(i, 0.022 * Math.sin(x * 5.2 + Math.sin(y * 1.3)) * (0.35 + low) + 0.05 * low * Math.sin(x * 1.4));
  }
  cloth.computeVertexNormals();
  const map = new THREE.CanvasTexture(glass);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const lit = new THREE.MeshStandardMaterial({ color: '#5d574e', roughness: 0.95, emissive: '#fff4e4', emissiveMap: map, emissiveIntensity: 0.95 });
  lit.toneMapped = false;
  lit.fog = false;
  add(cloth, lit, [SHEET.x, SHEET.y, SHEET.z]);
  add(new THREE.CylinderGeometry(0.035, 0.035, SHEET.w + 0.5, 16), brass, [SHEET.x, SHEET.y + SHEET.h / 2 + 0.02, SHEET.z], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.075, 20, 14), brass, [SHEET.x + s * (SHEET.w / 2 + 0.25), SHEET.y + SHEET.h / 2 + 0.02, SHEET.z]);

  // The lantern, on its box. It looks along -z.
  const lantern = new THREE.Group();
  lantern.position.set(1.2, -0.42, 0.9);
  lantern.rotation.y = 0.05;
  lantern.scale.setScalar(0.86);
  scene.add(lantern);
  const part = (g: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => add(g, m, p, r, lantern),
    X = Math.PI / 2;
  part(new THREE.BoxGeometry(1.15, 0.1, 1.7), wood, [0, -0.42, -0.05]);
  part(new THREE.BoxGeometry(1.02, 0.06, 1.56), brass, [0, -0.35, -0.05]);
  part(new THREE.BoxGeometry(0.72, 0.8, 0.8), tin, [0, 0.06, 0.32]);
  for (const x of [-0.35, 0.35]) for (const z of [-0.06, 0.7]) part(new THREE.CylinderGeometry(0.028, 0.028, 0.82, 12), brass, [x, 0.06, z]);
  part(new THREE.BoxGeometry(0.8, 0.05, 0.88), brass, [0, 0.48, 0.32]);
  part(new THREE.CylinderGeometry(0.19, 0.24, 0.16, 32), tin, [0, 0.58, 0.32]);
  part(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 32), soot, [0, 0.82, 0.32]);
  part(new THREE.CylinderGeometry(0.24, 0.17, 0.08, 32), soot, [0, 1.06, 0.32]);
  part(new THREE.ConeGeometry(0.25, 0.14, 32), soot, [0, 1.19, 0.32]);
  part(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 28), brass, [0, 0.1, 0.735], [X, 0, 0]);
  part(new THREE.CylinderGeometry(0.07, 0.07, 0.035, 28), new THREE.MeshBasicMaterial({ color: '#ff9a3c' }), [0, 0.1, 0.742], [X, 0, 0]);
  part(new THREE.CylinderGeometry(0.27, 0.27, 0.14, 40), brass, [0, 0.08, -0.14], [X, 0, 0]);
  part(new THREE.BoxGeometry(0.66, 0.6, 0.03), brass, [0, 0.08, -0.24]);
  part(new THREE.BoxGeometry(0.66, 0.6, 0.03), brass, [0, 0.08, -0.34]);
  const carrier = new THREE.Group();
  carrier.position.set(0, 0.08, -0.29);
  lantern.add(carrier);
  add(new THREE.BoxGeometry(1.7, 0.42, 0.04), wood, [0, 0, 0], [0, 0, 0], carrier);
  const pane = new THREE.MeshBasicMaterial({ map, color: '#e8dcc8' });
  for (const x of [-0.56, 0, 0.56]) add(new THREE.PlaneGeometry(0.42, 0.32), pane, [x, 0, 0.023], [0, 0, 0], carrier).castShadow = false;
  part(new THREE.CylinderGeometry(0.2, 0.25, 0.22, 40), brass, [0, 0.08, -0.45], [X, 0, 0]);
  part(new THREE.CylinderGeometry(0.155, 0.155, 0.34, 40), brass, [0, 0.08, -0.7], [X, 0, 0]);
  part(new THREE.TorusGeometry(0.165, 0.022, 14, 48), brass, [0, 0.08, -0.87]);
  part(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 16), brass, [0.2, 0.08, -0.68], [0, 0, X]);
  part(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 20), brass, [0.28, 0.08, -0.68], [0, 0, X]);
  // Its table.
  add(new THREE.BoxGeometry(2.6, 0.09, 2.2), wood, [1.2, -0.87, 0.85]);

  const from = new THREE.Vector3(1.24, -0.35, 0.12),
    to = new THREE.Vector3(SHEET.x, SHEET.y, SHEET.z);
  const glow = new THREE.PointLight('#ffb877', 16, 7, 2);
  glow.position.set(-0.5, 1.2, 2.6);
  scene.add(glow);
  const back = new THREE.PointLight('#ffe7c4', 7, 9, 2);
  back.position.set(SHEET.x, SHEET.y - 0.6, SHEET.z + 2.2);
  scene.add(back);

  // The beam in the dusty air: four walls from the lens to the edges of the picture.
  const w = SHEET.w * (WIN.w / S / 2),
    h = SHEET.h * (WIN.h / glass.height / 2),
    P = [
      [-w, h],
      [w, h],
      [w, -h],
      [-w, -h],
    ].map(([x, y]) => new THREE.Vector3(to.x + x!, to.y + y!, to.z)),
    air = new THREE.BufferGeometry(),
    v: number[] = [],
    d: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [P[i]!, P[(i + 1) % 4]!];
    v.push(...from.toArray(), ...a.toArray(), ...b.toArray());
    d.push(0, 1, 1);
  }
  air.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  air.setAttribute('d', new THREE.Float32BufferAttribute(d, 1));
  const haze = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { power: { value: 1 } },
    vertexShader: 'attribute float d; varying float k; void main(){ k=d; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying float k; uniform float power; void main(){ gl_FragColor=vec4(vec3(1.,.86,.66)*power*(.20*pow(1.-k,2.6)+.012),1.); }',
  });
  scene.add(new THREE.Mesh(air, haze));

  function size() {
    const W = canvas.clientWidth,
      H = canvas.clientHeight,
      tall = W / H < 1.15;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // Wide: the sheet stands right of the words. Tall: it fills the picture and the words come below.
    camera.fov = tall ? (2 * Math.atan(Math.min(0.6, 0.262 / (W / H))) * 180) / Math.PI : 34;
    camera.position.set(tall ? 1.4 : -0.55, tall ? 1.3 : 1.25, tall ? 7.4 : 6.9);
    camera.lookAt(tall ? 1.32 : -0.35, tall ? 1.05 : 1.02, -2);
    camera.updateProjectionMatrix();
    dirty = true;
  }

  let n = 0,
    old: HTMLImageElement | null = null,
    now: HTMLImageElement | null = null,
    began = 0,
    next = 0,
    busy = false,
    paused = still.matches,
    seen = true,
    dirty = true;
  const pausing = document.querySelector<HTMLButtonElement>('.hall .pause')!,
    ease = (x: number) => 1 - (1 - x) ** 4;
  function say() {
    const s = slides[n]!;
    label.href = s.href;
    label.replaceChildren(Object.assign(document.createElement('b'), { textContent: s.title }), ` ${s.verdict}`);
  }
  async function turn() {
    if (busy) return;
    busy = true;
    const at = (n + 1) % slides.length;
    const i = await load(slides[at]!.src).catch(() => null);
    n = at;
    old = now;
    now = i;
    began = performance.now();
    next = began + 4600;
    say();
    dirty = true;
    busy = false;
  }
  const button = () => {
    pausing.textContent = paused ? 'Run the lantern' : 'Stop the lantern';
  };
  pausing.onclick = () => {
    paused = !paused;
    next = 0;
    button();
  };
  document.querySelector<HTMLButtonElement>('.hall .next')!.onclick = () => void turn();
  button();
  new IntersectionObserver(([e]) => {
    seen = e!.isIntersecting;
  }).observe(canvas);
  new ResizeObserver(size).observe(canvas);
  function frame(t: number) {
    requestAnimationFrame(frame);
    if (!seen || document.hidden) return;
    const k = began ? Math.min(1, (t - began) / 520) : 1,
      moving = k < 1;
    if (!paused && t > next && next) void turn();
    if (!paused && !next) next = t + 2500;
    if (!moving && !dirty && paused) return;
    const e = still.matches ? 1 : ease(Math.max(0, k));
    if (moving || dirty) {
      paint(old, now, e);
      map.needsUpdate = true;
      carrier.position.x = moving && !still.matches ? 0.56 * (1 - e) : 0;
    }
    const f = paused ? 1 : 1 + 0.018 * Math.sin(t / 90) * Math.sin(t / 370);
    lit.emissiveIntensity = 0.95 * f;
    back.intensity = 7 * f;
    haze.uniforms.power!.value = f;
    dirty = moving;
    renderer.render(scene, camera);
  }
  size();
  load(slides[0]!.src).then((i) => {
    now = i;
    dirty = true;
    say();
    box.classList.add('lit');
    requestAnimationFrame(frame);
  });
}
try {
  start();
} catch {
  box.classList.add('plain');
}

// The boxes of slides. Without this script they can still be pushed by hand.
for (const tray of document.querySelectorAll<HTMLElement>('.tray')) {
  const row = tray.querySelector<HTMLElement>('ol')!,
    [prev, next] = tray.querySelectorAll<HTMLButtonElement>('.push button') as unknown as [HTMLButtonElement, HTMLButtonElement],
    all = [...row.children] as HTMLElement[],
    where = () =>
      all.reduce(
        (a, li, i) => (Math.abs(li.offsetLeft - row.offsetLeft - row.scrollLeft) < Math.abs(all[a]!.offsetLeft - row.offsetLeft - row.scrollLeft) ? i : a),
        0,
      ),
    go = (i: number) =>
      row.scrollTo({ left: all[Math.max(0, Math.min(all.length - 1, i))]!.offsetLeft - row.offsetLeft, behavior: still.matches ? 'auto' : 'smooth' }),
    mark = () => {
      prev.disabled = row.scrollLeft < 4;
      next.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 4;
    };
  tray.classList.add('works');
  prev.onclick = () => go(where() - 1);
  next.onclick = () => go(where() + 1);
  row.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    go(where() + (e.key === 'ArrowRight' ? 1 : -1));
  });
  row.addEventListener('scroll', mark, { passive: true });
  new ResizeObserver(mark).observe(row);
}
// One film at a time.
document.addEventListener(
  'play',
  (e) => {
    for (const v of document.querySelectorAll('video')) if (v !== e.target) v.pause();
  },
  true,
);
for (const b of document.querySelectorAll<HTMLButtonElement>('button[data-copy]'))
  b.onclick = async () => {
    await navigator.clipboard.writeText(b.parentElement!.querySelector('code')!.textContent!);
    b.textContent = 'Copied';
    setTimeout(() => {
      b.textContent = 'Copy';
    }, 1500);
  };
