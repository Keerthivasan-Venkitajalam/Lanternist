// The cinema at the top of the page. The reel runs on a real screen, and what is on it lights the seats, the walls and the air.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const NX = 4,
  NY = 2,
  SCREEN = { w: 9.6, h: 5.4, y: 3.5, z: -9 };
/** Everything in the room is lit by eight patches of the picture, and by nothing else. */
const LIGHT = `
uniform vec3 patchAt[${NX * NY}]; uniform vec3 patchColour[${NX * NY}];
vec3 lit(vec3 p, vec3 n, vec3 v, vec3 albedo, float gloss){
  vec3 sum = vec3(0.);
  for (int i = 0; i < ${NX * NY}; i++) {
    vec3 l = patchAt[i] - p; float d2 = dot(l, l); l /= sqrt(d2);
    float leaves = max(l.z * -1., 0.), f = leaves / (d2 * .022 + .5);
    float wrap = max((dot(n, l) + .12) / 1.12, 0.);
    float s = pow(max(dot(n, normalize(l + v)), 0.), 14.) * gloss;
    sum += patchColour[i] * f * (albedo * wrap + s);
  }
  // Eyes in a dark room get used to a bright picture.
  return sum / (1. + .9 * max(sum.r, max(sum.g, sum.b)));
}`;

export function cinema(canvas: HTMLCanvasElement, film: HTMLVideoElement, how: { still: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  scene.background = new THREE.Color('#050305');
  const at: THREE.Vector3[] = [],
    colour: THREE.Color[] = [];
  for (let y = 0; y < NY; y++)
    for (let x = 0; x < NX; x++) {
      at.push(new THREE.Vector3(((x + 0.5) / NX - 0.5) * SCREEN.w, SCREEN.y + (0.5 - (y + 0.5) / NY) * SCREEN.h, SCREEN.z + 0.1));
      colour.push(new THREE.Color(0, 0, 0));
    }
  const shared = { patchAt: { value: at }, patchColour: { value: colour } },
    paint = (albedo: string, gloss: number, more = '') =>
      new THREE.ShaderMaterial({
        uniforms: { ...shared, albedo: { value: new THREE.Color(albedo) }, gloss: { value: gloss } },
        vertexShader: `varying vec3 P; varying vec3 N; varying vec3 L; void main(){ vec4 p = vec4(position, 1.); vec3 n = normal; L = position;
          #ifdef USE_INSTANCING
          p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
          #endif
          p = modelMatrix * p; P = p.xyz; N = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * p; }`,
        fragmentShader: `varying vec3 P; varying vec3 N; varying vec3 L; uniform vec3 albedo; uniform float gloss; ${LIGHT}
          void main(){ vec3 n = normalize(N), v = normalize(cameraPosition - P), a = albedo; float open = 1.; ${more}
          gl_FragColor = vec4(lit(P, n, v, a, gloss) * open + a * .006, 1.); 
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          }`,
      });

  // The picture. It is a little curved, as a large screen is.
  const map = new THREE.VideoTexture(film);
  map.colorSpace = THREE.SRGBColorSpace;
  const cloth = new THREE.PlaneGeometry(SCREEN.w, SCREEN.h, 48, 1),
    pos = cloth.attributes.position!,
    bend = (x: number) => 0.7 * (x / (SCREEN.w / 2)) ** 2;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, bend(pos.getX(i)));
  const picture = new THREE.Mesh(cloth, new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  picture.position.set(0, SCREEN.y, SCREEN.z);
  scene.add(picture);
  const edge = cloth.clone();
  edge.scale(1.035, 1.05, 1);
  const frame = new THREE.Mesh(edge, new THREE.MeshBasicMaterial({ color: '#020102' }));
  frame.position.set(0, SCREEN.y, SCREEN.z - 0.06);
  scene.add(frame);

  // The room: folded curtain beside the screen, panelled walls, a stepped floor.
  const curtain = new THREE.PlaneGeometry(26, 12, 520, 1),
    fold = curtain.attributes.position!;
  for (let i = 0; i < fold.count; i++) {
    const x = fold.getX(i);
    fold.setZ(i, 0.16 * Math.sin(x * 7.4) + 0.07 * Math.sin(x * 17.1 + 1));
  }
  curtain.computeVertexNormals();
  // The screen stands in front of the curtain, so the curtain gets the light that comes back from the room.
  const velvet = paint('#8c1420', 0);
  velvet.fragmentShader = `varying vec3 P; varying vec3 N; varying vec3 L; uniform vec3 albedo; uniform float gloss; ${LIGHT}
    void main(){ vec3 n = normalize(N), s = vec3(0.); float d = max(abs(P.x) - ${(SCREEN.w / 2).toFixed(2)}, 0.), e = max(abs(P.y - ${SCREEN.y}) - ${(SCREEN.h / 2).toFixed(2)}, 0.);
    int side = P.x < 0. ? 0 : ${NX - 1}; s = mix(patchColour[side], patchColour[side + ${NX}], 1. - smoothstep(${SCREEN.y - 1.6}, ${SCREEN.y + 1.6}, P.y));
    float fall = exp(-(d + e) * .34); gl_FragColor = vec4(albedo * s * fall * (.3 + 1.5 * max(dot(n, normalize(vec3(P.x > 0. ? -.8 : .8, .1, .5))), 0.)), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`;
  const behind = new THREE.Mesh(curtain, velvet);
  behind.position.set(0, 4.4, SCREEN.z - 0.5);
  scene.add(behind);
  const wall = new THREE.PlaneGeometry(30, 12);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(
      wall,
      paint(
        '#5a4038',
        0.12,
        'float u = fract(L.x / 1.7); n = normalize(n + vec3(0., 0., .9 * (smoothstep(.0, .06, u) - smoothstep(.0, .14, u)) * 1.)); a *= .35 + .65 * smoothstep(.0, .05, u) * smoothstep(1., .95, u);',
      ),
    );
    w.position.set(s * 8.6, 4.4, 1);
    w.rotation.y = (-s * Math.PI) / 2;
    scene.add(w);
  }
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(18, 30), paint('#2a2024', 0));
  roof.rotation.x = Math.PI / 2;
  roof.position.set(0, 8.6, 1);
  scene.add(roof);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 30), paint('#2c1416', 0.03));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.6, 1);
  scene.add(floor);

  // Rows of seats, seen from behind. An aisle in the middle leads to the screen.
  const back = new RoundedBoxGeometry(0.72, 1.0, 0.2, 5, 0.1),
    arm = new RoundedBoxGeometry(0.09, 0.1, 0.55, 3, 0.04),
    ROWS = 8,
    SIDE = 9,
    seats = new THREE.InstancedMesh(back, paint('#a3202b', 0.22, 'open = smoothstep(-.55, .5, L.y);'), ROWS * SIDE * 2),
    arms = new THREE.InstancedMesh(arm, paint('#30211c', 0.5), ROWS * SIDE * 2),
    m = new THREE.Matrix4(),
    turn = new THREE.Matrix4();
  let n = 0;
  for (let r = 0; r < ROWS; r++)
    for (const s of [-1, 1])
      for (let i = 0; i < SIDE; i++) {
        const x = s * (0.95 + i * 0.84),
          z = -4.6 + r * 1.3 - 0.018 * x * x,
          y = -0.1 + r * 0.17;
        turn.makeRotationY(-x * 0.03);
        m.makeRotationX(-0.13).premultiply(turn).setPosition(x, y, z);
        seats.setMatrixAt(n, m);
        m.copy(turn).setPosition(x + s * 0.42, y + 0.02, z - 0.28);
        arms.setMatrixAt(n++, m);
      }
  scene.add(seats, arms);

  // The light on its way: the picture itself, thin, on glass after glass from the lens to the screen. And the dust in it.
  const small = document.createElement('canvas');
  small.width = 48;
  small.height = 27;
  const ink = small.getContext('2d', { willReadFrequently: true })!,
    haze = new THREE.CanvasTexture(small);
  haze.colorSpace = THREE.SRGBColorSpace;
  haze.minFilter = haze.magFilter = THREE.LinearFilter;
  const lens = new THREE.Vector3(0, 7.4, 13),
    LAYERS = 22,
    air = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: { map: { value: haze }, power: { value: 0.05 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader:
          'varying vec2 U; varying float Z; void main(){ U = uv; vec4 p = instanceMatrix * vec4(position, 1.); Z = p.z; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: `uniform sampler2D map; uniform float power; varying vec2 U; varying float Z; void main(){ vec2 e = smoothstep(vec2(0.), vec2(.16), U) * smoothstep(vec2(1.), vec2(.84), U); gl_FragColor = vec4(texture2D(map, U).rgb * power * e.x * e.y * smoothstep(${SCREEN.z.toFixed(1)}, -3., Z), 1.); }`,
      }),
      LAYERS,
    ),
    centre = new THREE.Vector3(0, SCREEN.y, SCREEN.z);
  for (let i = 0; i < LAYERS; i++) {
    const k = 0.02 + (0.72 * i) / LAYERS,
      p = centre.clone().lerp(lens, k);
    air.setMatrixAt(i, m.makeScale(SCREEN.w * (1 - k), SCREEN.h * (1 - k), 1).setPosition(p));
  }
  air.renderOrder = 3;
  scene.add(air);
  const COUNT = 420,
    dust = new THREE.BufferGeometry(),
    grain = new Float32Array(COUNT * 3),
    seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const k = 0.05 + 0.6 * ((i * 0.618) % 1),
      p = centre.clone().lerp(lens, k);
    grain.set([p.x + (((i * 0.7548) % 1) - 0.5) * SCREEN.w * (1 - k), p.y + (((i * 0.5698) % 1) - 0.5) * SCREEN.h * (1 - k), p.z], i * 3);
    seed[i] = (i * 0.371) % 1;
  }
  dust.setAttribute('position', new THREE.BufferAttribute(grain, 3));
  dust.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const motes = new THREE.Points(
    dust,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, time: { value: 0 }, size: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute float seed; uniform float time; uniform float size; uniform vec3 patchColour[${NX * NY}]; varying vec3 C; void main(){ vec3 p = position + .22 * vec3(sin(time * .21 + seed * 40.), sin(time * .16 + seed * 70.) - .3, cos(time * .13 + seed * 90.));
        C = (patchColour[1] + patchColour[6]) * .5 * (.3 + .7 * sin(time * .7 + seed * 60.) * sin(time * .7 + seed * 60.)); vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = min(size * (.5 + seed) / -q.z, 7.); }`,
      fragmentShader: 'varying vec3 C; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(C * .5 * smoothstep(.5, .0, d), 1.); }',
    }),
  );
  scene.add(motes);

  const state = { scroll: 0, x: 0, y: 0, seen: true };
  let sx = 0,
    sy = 0,
    ratio = Math.min(devicePixelRatio, 1.6),
    tall = false,
    dist = 0;
  const size = () => {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    tall = W / H < 1;
    camera.fov = tall ? 52 : 40;
    // Far enough back that the whole screen is in the picture, with air around it.
    const half = Math.tan((camera.fov * Math.PI) / 360);
    dist = Math.max((SCREEN.w * (tall ? 1.06 : 1.3)) / (2 * half * camera.aspect), (SCREEN.h * 1.86) / (2 * half));
    camera.updateProjectionMatrix();
    (motes.material as THREE.ShaderMaterial).uniforms.size!.value = H * 0.022 * ratio;
    draw(performance.now());
  };
  const look = () => {
    if (film.readyState < 2) return;
    ink.drawImage(film, 0, 0, small.width, small.height);
    const d = ink.getImageData(0, 0, small.width, small.height).data,
      cw = small.width / NX,
      ch = small.height / NY;
    for (let y = 0; y < NY; y++)
      for (let x = 0; x < NX; x++) {
        let r = 0,
          g = 0,
          b = 0,
          c = 0;
        for (let j = Math.floor(y * ch); j < (y + 1) * ch - 0.5; j += 2)
          for (let i = Math.floor(x * cw); i < (x + 1) * cw; i += 2) {
            const o = (j * small.width + i) * 4;
            r += d[o]! ** 2.2;
            g += d[o + 1]! ** 2.2;
            b += d[o + 2]! ** 2.2;
            c++;
          }
        const f = 3.4 / (c * 255 ** 2.2),
          to = colour[y * NX + x]!;
        // Eyes and rooms are slow. The light follows the picture a moment later.
        to.r += (r * f - to.r) * 0.35;
        to.g += (g * f - to.g) * 0.35;
        to.b += (b * f - to.b) * 0.35;
      }
    haze.needsUpdate = true;
  };
  const smooth = (x: number) => x * x * (3 - 2 * x);
  function draw(now: number) {
    const k = smooth(Math.max(0, Math.min(1, state.scroll))),
      near = SCREEN.h / (2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, (camera.aspect * 9) / 16) / 1.13,
      close = tall ? dist * 0.8 : near,
      d = dist + (close - dist) * k;
    sx += (state.x - sx) * 0.05;
    sy += (state.y - sy) * 0.05;
    const low = tall ? 3.1 : 1.78;
    camera.position.set(sx * 0.5 * (1 - k), 2.75 + (SCREEN.y - 2.75) * k + sy * 0.18 * (1 - k), SCREEN.z + d);
    camera.lookAt(sx * 0.12 * (1 - k), SCREEN.y - low * (1 - k), SCREEN.z);
    (motes.material as THREE.ShaderMaterial).uniforms.time!.value = how.still ? 0 : now / 1000;
    renderer.render(scene, camera);
  }
  let frames = 0,
    slow = 0,
    last = 0;
  function loop(now: number) {
    requestAnimationFrame(loop);
    if (!state.seen || document.hidden) return;
    const took = now - last;
    last = now;
    // A weak graphics card gets fewer dots instead of fewer pictures.
    if (took < 400 && frames++ < 240) {
      slow += took > 34 ? 1 : 0;
      if (frames % 60 === 0) {
        if (slow > 30 && ratio > 0.6) {
          ratio *= 0.7;
          size();
        }
        slow = 0;
      }
    }
    if (how.still) for (let i = 0; i < 6; i++) look();
    else if (frames % 2 === 0 || frames > 240) look();
    draw(now);
  }
  new ResizeObserver(size).observe(canvas);
  size();
  if (how.still)
    film.addEventListener('seeked', () => {
      for (let i = 0; i < 12; i++) look();
      map.needsUpdate = true;
      draw(0);
    });
  requestAnimationFrame(loop);
  return state;
}
