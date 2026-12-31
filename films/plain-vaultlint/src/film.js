// "The missing line" - every picture of the film is drawn here, one frame at a time.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1920, H = 1080, FPS = 30;
export const DURATION = 83;
const T = { intro: 0, gap: 7.2, history: 17.8, scan: 28.4, fix: 43.2, live: 49.6, honest: 62.8, end: 74 };

const C = {
  bg: '#07080c', slab: '#141822', ink: '#e9ecf4', dim: '#6d7488', gold: '#ffbe45', red: '#ff4b32',
  orange: '#ff8a2a', yellow: '#ffd23f', mint: '#52f5bd', violet: '#b7a6ff', blue: '#7cc4ff', green: '#a8e58a',
};
const MONO = "'Cascadia Mono','Cascadia Code',Consolas,monospace";
const HEAD = "'Bahnschrift','Segoe UI',sans-serif";

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const out = (k) => 1 - Math.pow(1 - clamp(k), 3);
const back = (k) => { k = clamp(k); const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const span = (t, a, b) => clamp((t - a) / (b - a));
const fade = (t, a, b, fi = 0.35, fo = 0.35) => Math.min(span(t, a, a + fi), 1 - span(t, b - fo, b));
let seed = 12345;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();

// ---------- code colouring ----------
const KEY = new Set(['contract', 'function', 'public', 'override', 'returns', 'constructor', 'if', 'require', 'internal', 'external', 'view', 'is', 'uint256', 'address', 'bytes', 'bool', 'memory', 'calldata']);
function tokens(line) {
  const res = [];
  const re = /(\/\/.*$)|("[^"]*")|([A-Za-z_]\w*)|(\d+)|(\s+)|(.)/g;
  let m;
  while ((m = re.exec(line))) {
    let col = C.ink;
    if (m[1]) col = C.dim;
    else if (m[2]) col = C.green;
    else if (m[3]) {
      if (KEY.has(m[3])) col = C.violet;
      else if (line[re.lastIndex] === '(') col = C.blue;
    } else if (m[4]) col = C.gold;
    else if (m[6]) col = '#9aa2b8';
    res.push([m[0], col]);
  }
  return res;
}
function drawCode(g, line, x, y, px, tint) {
  g.font = `${px}px ${MONO}`;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  for (const [s, col] of tokens(line)) {
    g.fillStyle = tint || col;
    g.fillText(s, x, y);
    x += g.measureText(s).width;
  }
  return x;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  t.userData.canvas = c;
  return t;
}

// ---------- renderer ----------
const gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
gl.setSize(W, H);
gl.toneMapping = THREE.ACESFilmicToneMapping;
gl.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
scene.background = new THREE.Color(C.bg);
scene.fog = new THREE.Fog(C.bg, 30, 75);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 200);

function makeEnv() {
  const env = new THREE.Scene();
  env.background = new THREE.Color('#1a1712');
  const panel = (w, h, col, k, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
  };
  panel(10, 4, '#fff1d6', 5, [0, 9, 3]);
  panel(3, 9, '#ffd28a', 3, [-9, 2, 2]);
  panel(3, 9, '#9fb8ff', 2, [9, 3, -1]);
  panel(8, 2, '#ffffff', 2.5, [2, 1, 10]);
  panel(12, 3, '#6b4a1c', 1.2, [0, -6, 6]);
  const pm = new THREE.PMREMGenerator(gl);
  return pm.fromScene(env, 0.04).texture;
}
const envMap = makeEnv();

scene.add(new THREE.HemisphereLight('#8d9cc8', '#20150a', 0.55));
const key = new THREE.DirectionalLight('#fff0d8', 1.4);
key.position.set(-6, 12, 10); scene.add(key);
const rim = new THREE.DirectionalLight('#7f9cff', 0.8);
rim.position.set(9, 5, -6); scene.add(rim);

// floor: a mirror dimmed by a dark sheet
const mirror = new Reflector(new THREE.PlaneGeometry(260, 160), { textureWidth: 960, textureHeight: 540, color: 0x777777 });
mirror.rotation.x = -Math.PI / 2; mirror.position.set(30, 0, 0); scene.add(mirror);
const sheet = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), new THREE.MeshBasicMaterial({ color: '#06070b', transparent: true, opacity: 0.84 }));
sheet.rotation.x = -Math.PI / 2; sheet.position.set(30, 0.005, 0); scene.add(sheet);

// ---------- the hero wall: a vault front made of its own lines ----------
const WALL_W = 12, ROW_H = 0.5, PITCH = 0.53;
const ROWS = [
  ['13', 'contract RwaVaultFlawed is ERC4626 {'],
  ['19', '    constructor(IERC20 asset_) ERC20("RWA Vault", "rVLT") ERC4626(asset_) {}'],
  ['22', '    function withdraw(uint256 assets, address receiver, address owner)'],
  ['  ', '        public override returns (uint256 shares) {'],
  ['23', '        shares = previewWithdraw(assets);'],
  null, // the missing line
  ['24', '        _pay(owner, receiver, assets, shares);'],
  ['25', '    }'],
  ['28', '    function redeem(uint256 shares, address receiver, address owner)'],
  ['  ', '        public override returns (uint256 assets) {'],
  ['30', '        assets = previewRedeem(shares);'],
  ['31', '        _burn(owner, shares);'],
  ['32', '        IERC20(asset()).safeTransfer(receiver, assets);'],
  ['33', '    }'],
];
const N = ROWS.length, GAP = 5;
const rowY = (i) => 0.28 + (N - 1 - i) * PITCH;
const WALL_TOP = rowY(0) + ROW_H / 2;

function rowTexture(num, text, mode) {
  return canvasTex(2048, 86, (g, w, h) => {
    g.fillStyle = mode === 'fix' ? '#0d2a22' : C.slab; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, 0, w, 3);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, h - 4, w, 4);
    g.font = `34px ${MONO}`; g.fillStyle = mode === 'fix' ? C.mint : '#4a5166'; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillText(mode === 'fix' ? '+' : num, 100, h / 2 + 2);
    drawCode(g, text, 140, h / 2 + 2, 39);
  });
}
const sideMat = new THREE.MeshStandardMaterial({ color: '#1b2030', roughness: 0.55, metalness: 0.5, envMap, envMapIntensity: 0.6 });
function makeRow(num, text, mode) {
  const tex = rowTexture(num, text, mode);
  const face = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const m = new THREE.Mesh(new THREE.BoxGeometry(WALL_W, ROW_H, 0.6), [sideMat, sideMat, sideMat, sideMat, face, sideMat]);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(WALL_W, ROW_H), new THREE.MeshBasicMaterial({ color: C.red, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.z = 0.306; m.add(glow);
  m.userData.glow = glow.material;
  return m;
}
const hero = new THREE.Group(); scene.add(hero);
const rows = ROWS.map((r, i) => {
  if (!r) return null;
  const m = makeRow(r[0], r[1]);
  m.position.set(0, rowY(i), 0); hero.add(m); return m;
});
const brick = makeRow('', '        if (msg.sender != owner) _spendAllowance(owner, msg.sender, shares);', 'fix');
hero.add(brick);
// edges of the empty slot
const lipMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(C.gold).multiplyScalar(2.2), transparent: true });
const lips = [];
for (const dy of [-1, 1]) {
  const l = new THREE.Mesh(new THREE.BoxGeometry(WALL_W, 0.03, 0.04), lipMat);
  l.position.set(0, rowY(GAP) + dy * 0.262, 0.31); hero.add(l); lips.push(l);
}
// glow inside the slot
const inner = new THREE.Mesh(new THREE.PlaneGeometry(WALL_W - 0.1, ROW_H + 0.02), new THREE.MeshBasicMaterial({
  map: canvasTex(1024, 48, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#3a1e02'); gr.addColorStop(0.55, '#c87c12'); gr.addColorStop(1, '#ffd97a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * w, y = 6 + rnd() * h;
      g.fillStyle = ['#a7650c', '#e49a22', '#ffc552', '#8a4f06'][i % 4];
      g.beginPath(); g.ellipse(x, y, 3.2, 2 + rnd() * 3, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,236,170,0.55)'; g.lineWidth = 0.8; g.stroke();
    }
  }),
}));
inner.position.set(0, rowY(GAP), -0.25); hero.add(inner);
// the sides and back of the vault: dark glass with bright edges
const glass = new THREE.MeshStandardMaterial({ color: '#2a3350', transparent: true, opacity: 0.18, metalness: 0.9, roughness: 0.15, envMap, depthWrite: false, side: THREE.DoubleSide });
const DEPTH = 4.2, VH = WALL_TOP + 0.15;
for (const [w, x, z, ry] of [[DEPTH, -WALL_W / 2, -DEPTH / 2 - 0.3, Math.PI / 2], [DEPTH, WALL_W / 2, -DEPTH / 2 - 0.3, Math.PI / 2], [WALL_W, 0, -DEPTH - 0.3, 0]]) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, VH), glass);
  p.position.set(x, VH / 2, z); p.rotation.y = ry; hero.add(p);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(p.geometry), new THREE.LineBasicMaterial({ color: '#5b6890' }));
  e.position.copy(p.position); e.rotation.copy(p.rotation); hero.add(e);
}

// ---------- coins ----------
const coinGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.045, 18);
const coinMat = new THREE.MeshStandardMaterial({ color: '#ffb52e', metalness: 1, roughness: 0.27, envMap, envMapIntensity: 1.25, emissive: '#3a2000', emissiveIntensity: 0.5 });
function instanced(n, parent) {
  const m = new THREE.InstancedMesh(coinGeo, coinMat, n);
  m.frustumCulled = false; m.count = 0; parent.add(m); return m;
}
const dummy = new THREE.Object3D();
function put(mesh, i, x, y, z, rx, ry, rz, s = 1) {
  dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz); dummy.scale.setScalar(s); dummy.updateMatrix();
  mesh.setMatrixAt(i, dummy.matrix);
}

// the hoard: a mound of coins inside the vault, which sinks as it drains
const hoard = new THREE.Group(); hero.add(hoard);
const hoardMesh = instanced(5200, hoard);
{
  let i = 0;
  for (; i < 5200; i++) {
    const x = rr(-5.75, 5.75), z = rr(-DEPTH - 0.1, -0.55);
    const mound = 1.5 * Math.exp(-(x * x) / 14) * Math.exp(-Math.pow(z + 2.3, 2) / 2.2);
    const y = mound - rr(0, 1) * rr(0, 1) * 0.55;
    put(hoardMesh, i, x, y, z, rr(-0.6, 0.6), rr(0, 6), rr(-0.6, 0.6));
  }
  hoardMesh.count = i;
}
const hoardBody = new THREE.Mesh(new THREE.BoxGeometry(11.7, 1, DEPTH - 0.4), new THREE.MeshStandardMaterial({ color: '#7a4c08', metalness: 0.9, roughness: 0.5, envMap, emissive: '#2a1600' }));
hero.add(hoardBody);

// falling and fallen coins
const MAXC = 7000;
const flow = instanced(MAXC, scene);
const coins = [];
const GX = 110, GZ = 60, CELL = 0.2;
const heap = new Float32Array(GX * GZ);
const cell = (x, z) => {
  const i = Math.floor(x / CELL + GX / 2), j = Math.floor(z / CELL);
  return i < 0 || j < 0 || i >= GX || j >= GZ ? -1 : j * GX + i;
};
let landedNow = 0;
function spawnLeak() {
  if (coins.length >= MAXC) return;
  // most of it pours from the middle of the slot
  const x = clamp((rnd() + rnd() + rnd() - 1.5) * 3.6, -5.8, 5.8);
  coins.push({ x, y: rowY(GAP) + rr(-0.16, 0.16), z: 0.28, vx: rr(-0.25, 0.25) + x * 0.05, vy: rr(0.1, 1.0), vz: rr(1.1, 3.2), rx: rr(0, 6), ry: rr(0, 6), rz: rr(0, 6), wx: rr(-9, 9), wz: rr(-9, 9), rest: false, hits: 0 });
}
function spawnRain() {
  if (coins.length >= MAXC) return;
  coins.push({ x: rr(-3.2, 3.2), y: rr(12, 15), z: rr(-3.6, -1.0), vx: 0, vy: rr(-4, -2), vz: 0, rx: rr(0, 6), ry: 0, rz: rr(0, 6), wx: rr(-8, 8), wz: rr(-8, 8), rest: false, hits: 0, rain: true });
}
function stepCoins(dt) {
  for (let k = coins.length - 1; k >= 0; k--) {
    const c = coins[k];
    if (c.rest) continue;
    c.vy -= 12 * dt;
    c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
    c.rx += c.wx * dt; c.rz += c.wz * dt;
    if (c.rain) { if (c.y < hoardTop) coins.splice(k, 1); continue; }
    if (c.z < 0.5 && c.y < WALL_TOP && c.vz < 0) c.vz = Math.abs(c.vz) * 0.5;
    const id = cell(c.x, c.z);
    const floor = (id < 0 ? 0 : heap[id]) + 0.03;
    if (c.y <= floor && c.vy < 0) {
      c.hits++;
      if (c.hits === 1) { c.y = floor; c.vy = -c.vy * 0.28; c.vx += rr(-0.7, 0.7); c.vz = c.vz * 0.55 + rr(-0.3, 0.8); c.wx *= 0.5; landedNow++; continue; }
      // roll down to a lower neighbour before settling
      let best = null, low = floor - 0.13;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = cell(c.x + dx * CELL * 1.5, c.z + dz * CELL * 1.5);
        if (n >= 0 && c.z + dz * CELL * 1.5 > 0.5 && heap[n] + 0.03 < low) { low = heap[n] + 0.03; best = [dx, dz]; }
      }
      if (best && c.hits < 9) { c.y = floor; c.vy = 0.5; c.vx = best[0] * 1.3; c.vz = best[1] * 1.3; continue; }
      c.y = floor - 0.008; c.rest = true; c.rx = rr(-0.35, 0.35); c.rz = rr(-0.35, 0.35);
      if (id >= 0) {
        heap[id] += 0.034;
        for (const n of [id - 1, id + 1, id - GX, id + GX]) if (n >= 0 && n < heap.length) heap[n] += 0.008;
      }
    }
  }
}

// ---------- the history hall: other vaults, other lines ----------
const HALL_Z = -60;
const HIST = [
  { name: 'Summer.fi', year: '2026', loss: '$6.02M', rule: '4626-NAV', code: ['contract BasketVaultFlawed is ERC4626 {', '  uint256 internal _idle;', '', '  function totalAssets()', '      public view override', '      returns (uint256) {', null, '    return _idle +', '      Holdings.valueOf(feed, collateral);', '  }', '}'] },
  { name: 'Harvest Finance', year: '2020', loss: '$33.8M', rule: '4626-SPOT', code: ['contract OpenDoorsFlawed {', '  ICurvePool public pool;', '  uint256 internal _lp;', '', '  function totalAssets()', '      returns (uint256) {', null, '    return pool', '      .calc_withdraw_one_coin(_lp, 0);', '  }', '}'] },
  { name: 'Cream Finance', year: '2021', loss: '$130M', rule: '4626-ORACLE', code: ['contract CollateralOracle {', '  IERC4626 public vault;', '', '  function getPrice()', '      external view', '      returns (uint256) {', null, '    return vault', '      .convertToAssets(1e18);', '  }', '}'] },
  { name: 'Resupply', year: '2025', loss: '$9.6M', rule: '4626-INVERTED', code: ['contract PairFlawed {', '  uint256 public exchangeRate;', '', '  function updateExchangeRate()', '      external {', '', null, '    exchangeRate = PRECISION /', '      oracle.getPrices(collateral);', '  }', '}'] },
  { name: 'Eleven Finance', year: '2021', loss: '$4.5M', rule: '4626-UNBURNED', code: ['contract OpenDoorsFlawed {', '', '  function emergencyExit()', '      external {', '    uint256 mine =', '      balanceOf(msg.sender);', null, '    IERC20(asset())', '      .safeTransfer(msg.sender, mine);', '  }', '}'] },
  { name: 'Meta Pool', year: '2025', loss: '$27M of shares', rule: '4626-UNPAID', code: ['contract StakingFlawed {', '  uint256 internal _staked;', '', '  function _deposit(...)', '      internal override {', '', null, '    _staked += assets;', '    _mint(receiver, shares);', '  }', '}'] },
  { name: 'sBOLD', year: '2026', loss: '$3.43M', rule: '4626-CALLDATA', code: ['contract OpenDoorsFlawed {', '', '  function rebalance(', '      bytes calldata order)', '      external {', '', null, '    (bool ok,) =', '      adapter.call(order);', '  }', '}'] },
  { name: 'YieldCore', year: '2026', loss: '$399K', rule: '4626-AUTH', code: ['contract RwaVaultFlawed {', '', '  function withdraw(', '      uint256 assets,', '      address receiver,', '      address owner) {', null, '    shares = previewWithdraw(assets);', '    _pay(owner, receiver,', '         assets, shares);', '  }'] },
];
const hall = new THREE.Group(); scene.add(hall);
const HW = 7, HH = 6.2, HPITCH = 8.6, hallSlotY = HH - (6.5 / 11) * HH;
const hallCoins = instanced(3600, scene);
HIST.forEach((h, k) => {
  h.x = (k - 1) * HPITCH;
  const tex = canvasTex(1024, 906, (g, w, hh) => {
    g.fillStyle = C.slab; g.fillRect(0, 0, w, hh);
    const rowh = hh / 11;
    h.code.forEach((line, i) => {
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, (i + 1) * rowh - 4, w, 4);
      if (line === null) return;
      drawCode(g, line, 56, (i + 0.5) * rowh, 40);
    });
  });
  const face = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#d8d8d8' });
  const m = new THREE.Mesh(new THREE.BoxGeometry(HW, HH, 0.6), [sideMat, sideMat, sideMat, sideMat, face, sideMat]);
  m.position.set(h.x, HH / 2, HALL_Z); hall.add(m);
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(HW - 0.2, HH / 11 - 0.06), new THREE.MeshBasicMaterial({ map: inner.material.map, color: '#cfcfcf' }));
  slot.position.set(h.x, hallSlotY, HALL_Z + 0.305); hall.add(slot);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(HW, 0.05, 0.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.red).multiplyScalar(2) }));
  lamp.position.set(h.x, HH + 0.06, HALL_Z); hall.add(lamp);
});
function drawHallCoins(t) {
  // a closed-form stream per vault: no state needed
  let n = 0;
  const per = 450;
  HIST.forEach((h, k) => {
    let s = 777 + k * 101;
    const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < per; i++) {
      const life = 3.0, ph = (t + i * life / per) % life;
      const x = (r() + r() + r() - 1.5) * 1.7, vz = 0.7 + r() * 1.7, vy = r() * 0.8, a = r() * 6, b = r() * 6;
      const tl = (vy + Math.sqrt(vy * vy + 2 * 12 * hallSlotY)) / 12;
      let y, z, rx, rz;
      if (ph < tl) { y = hallSlotY + vy * ph - 6 * ph * ph; z = HALL_Z + 0.35 + vz * ph; rx = a + ph * 7; rz = b + ph * 5; }
      else { const u = Math.min(ph - tl, 0.5); y = 0.04 + Math.max(0, 1.5 * u - 6 * u * u) + r() * 0.3 * Math.max(0, 1 - Math.abs(x) / 2); z = HALL_Z + 0.35 + vz * tl + u * vz * 0.5; rx = 0.15; rz = 0.1; }
      put(hallCoins, n++, h.x + x * (1 + ph * 0.15), y, z, rx, a, rz);
    }
  });
  hallCoins.count = n;
  hallCoins.instanceMatrix.needsUpdate = true;
}

// ---------- the mural: the whole fixture file, and what the tool finds in it ----------
const MZ = -130;
const MW = 19.2, MH = 9.6, COLS = 5, PER = 79;
const mural = new THREE.Group(); scene.add(mural);
let findings = [];
const marks = [];
const SEV = { critical: C.red, high: C.orange, medium: C.yellow };
function linePos(n) {
  const col = Math.floor((n - 1) / PER), r = (n - 1) % PER;
  const cw = MW / COLS;
  return { x: -MW / 2 + col * cw + cw / 2, y: 0.7 + MH - (r + 0.5) * (MH / PER), cw, col };
}
function buildMural(source, found) {
  findings = found;
  const lines = source.split(/\r?\n/);
  const tex = canvasTex(4096, 2048, (g, w, h) => {
    g.fillStyle = '#0b0e16'; g.fillRect(0, 0, w, h);
    const cw = w / COLS, lh = h / PER;
    lines.forEach((line, i) => {
      const col = Math.floor(i / PER), r = i % PER;
      if (col >= COLS) return;
      drawCode(g, line.replace(/\/\/.*$/, '').slice(0, 92), col * cw + 24, (r + 0.5) * lh, 15.5);
    });
    g.fillStyle = 'rgba(120,140,190,0.18)';
    for (let c = 1; c < COLS; c++) g.fillRect(c * cw, 0, 2, h);
  });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#b9bccc' }));
  p.position.set(0, 0.7 + MH / 2, MZ); mural.add(p);
  for (const f of found) {
    const { x, y, cw } = linePos(f.line);
    const mat = new THREE.MeshBasicMaterial({ color: C.mint, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.14, 0.15), mat);
    q.position.set(x, y, MZ + 0.02); mural.add(q);
    marks.push({ f, mat, q, x, y, cw });
  }
}
const beam = new THREE.Mesh(new THREE.PlaneGeometry(MW + 1.4, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.mint).multiplyScalar(3), transparent: true }));
mural.add(beam);
const beamTail = new THREE.Mesh(new THREE.PlaneGeometry(MW + 1.4, 1.6), new THREE.MeshBasicMaterial({
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  map: canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(82,245,189,0)'); gr.addColorStop(1, 'rgba(82,245,189,0.28)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
}));
mural.add(beamTail);
const SCAN_A = 29.7, SCAN_B = 34.6;
const scanY = (t) => lerp(0.7 + MH + 0.4, 0.4, span(t, SCAN_A, SCAN_B));
const foundAt = (y) => SCAN_A + (SCAN_B - SCAN_A) * (0.7 + MH + 0.4 - y) / (MH + 0.7);
const SEVT = { critical: 35.4, high: 36.94, medium: 38.02 };

// ---------- camera ----------
function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const k = ease((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
      return keys[i].slice(1).map((v, j) => lerp(keys[i - 1][j + 1], v, k));
    }
  }
  return keys[keys.length - 1].slice(1);
}
// t, pos, look
const hx = (k) => HIST[k].x;
const CAM = {
  intro: [[0, -9, 1.3, 10, -2, 2.2, 0], [3.4, -5.5, 3.2, 17, 0, 4.0, 0], [7.2, 3.4, 8.2, 19.5, 0, 3.7, -0.8]],
  gap: [[7.2, 2.2, 6.4, 15.5, 0, 4.2, 0], [9.6, -2.0, 5.6, 13.0, -0.5, 4.6, 0], [13.4, -1.0, 5.3, 12.2, -0.4, 4.4, 0], [15.6, 8.6, 6.6, 15.5, 0.2, 3.0, 1.0], [17.8, 10.5, 5.6, 14.5, 0, 2.8, 1.2]],
  fix: [[43.2, 6.5, 5.8, 15.5, 0, 3.6, 0.8], [45.4, 1.4, 5.4, 13.6, 0, 4.4, 0], [46.6, 0.7, 5.3, 13.3, 0, 4.4, 0], [49.6, -3, 5.5, 16.5, 0, 3.8, 0]],
  live: [[49.6, -9, 6.5, 17, 0, 3.6, -0.5], [62.8, 9, 7.5, 17.5, 0, 3.4, -0.5]],
  honest: [[62.8, 9, 7.5, 18, 0, 3.4, -0.5], [74, 3, 9.5, 23, 0, 3.4, -0.5]],
  end: [[74, 0, 3.0, 15, 0, 5.0, 0], [77.5, 0, 4.6, 21.5, 0, 3.0, 0], [83, 0, 4.9, 22.8, 0, 3.0, 0]],
};
let shake = 0;
function placeCamera(t) {
  let k;
  if (t < T.gap) k = keyed(CAM.intro, t);
  else if (t < T.history) k = keyed(CAM.gap, t);
  else if (t < T.scan) {
    const z = HALL_Z;
    k = keyed([
      [17.8, hx(0) - 7, 5.0, z + 17, hx(0) - 1, 3.6, z],
      [19.7, hx(0) - 0.8, 3.8, z + 13.5, hx(0), 3.6, z],
      [21.2, hx(0) + 0.4, 3.8, z + 13, hx(0), 3.6, z],
      [22.2, hx(1) - 0.4, 3.8, z + 13, hx(1), 3.6, z],
      [23.3, hx(1) + 0.4, 3.8, z + 12.8, hx(1), 3.6, z],
      [24.2, hx(2) - 0.3, 3.8, z + 12.6, hx(2), 3.6, z],
      [25.6, hx(2) + 0.3, 3.8, z + 12, hx(2), 3.6, z],
      [27.3, hx(3) + 4.3, 11, z + 40, hx(3) + 4.3, 2.4, z],
      [28.4, hx(3) + 4.3, 11.4, z + 42, hx(3) + 4.3, 2.4, z],
    ], t);
  } else if (t < T.fix) {
    k = keyed([
      [28.4, -8, 3.0, MZ + 10, -3, 6, MZ],
      [30.6, -3.5, 6.0, MZ + 19, -0.5, 6.1, MZ],
      [34.8, 0, 6.0, MZ + 21.6, 0, 6.05, MZ],
      [40.4, 0.4, 6.0, MZ + 21.2, 0, 6.05, MZ],
      [43.2, 1.6, 6.2, MZ + 22, 0, 6.0, MZ],
    ], t);
  } else if (t < T.live) k = keyed(CAM.fix, t);
  else if (t < T.honest) k = keyed(CAM.live, t);
  else if (t < T.end) k = keyed(CAM.honest, t);
  else k = keyed(CAM.end, t);
  camera.position.set(k[0], k[1], k[2]);
  if (shake > 0.001) camera.position.add(new THREE.Vector3(Math.sin(t * 91) * shake, Math.cos(t * 77) * shake, 0));
  camera.lookAt(k[3], k[4], k[5]);
  camera.updateMatrixWorld();
}

// ---------- world state ----------
const BRICK_HIT = 46.3;
let hoardTop = 7.6;
let simFrame = 0, leakAcc = 0, rainAcc = 0;
const events = [];
function leakRate(t) {
  if (t < 9.9) return 0;
  if (t < 14.2) return 110 * span(t, 9.9, 10.6);
  if (t < 17.8) return lerp(110, 420, span(t, 14.2, 15.2));
  if (t < 43.2) return 0;
  if (t < BRICK_HIT) return 230;
  return 0;
}
function simulate(f) {
  const t = f / FPS;
  landedNow = 0;
  const rate = leakRate(t);
  leakAcc += rate / FPS;
  while (leakAcc >= 1) { spawnLeak(); leakAcc--; }
  const rain = t < 6.6 ? 190 * span(t, 0.8, 2.2) : 0;
  rainAcc += rain / FPS;
  while (rainAcc >= 1) { spawnRain(); rainAcc--; }
  for (let s = 0; s < 2; s++) stepCoins(1 / FPS / 2);
  events[f] = [Math.round(rate), landedNow, Math.round(rain)];
}
function reset() { coins.length = 0; heap.fill(0); seed = 99; simFrame = 0; leakAcc = 0; rainAcc = 0; }

// the balance: it fills with deposits, drains through the gap
function balance(t) {
  const full = 2400000;
  if (t < 9.9) return full * ease(span(t, 0.8, 6.8));
  if (t < 17.8) return full - full * 0.62 * Math.pow(span(t, 9.9, 17.6), 1.6);
  if (t < BRICK_HIT) return lerp(912000, 640000, span(t, 43.2, BRICK_HIT));
  return 640000;
}

function world(t) {
  // which set is on stage
  const inHall = t >= T.history && t < T.scan, inMural = t >= T.scan && t < T.fix;
  hero.visible = flow.visible = !inHall && !inMural;
  hall.visible = hallCoins.visible = inHall;
  mural.visible = inMural;

  // the level of the hoard
  const frac = balance(t) / 2400000;
  hoardTop = 1.0 + 5.9 * frac + (t > 74 ? 0 : 0);
  hoard.position.y = hoardTop - 0.55;
  hoardBody.scale.y = Math.max(0.1, hoardTop - 0.9); hoardBody.position.set(0, hoardBody.scale.y / 2, -DEPTH / 2 - 0.45);

  // rows assemble from the bottom up
  rows.forEach((m, i) => {
    if (!m) return;
    const a = 0.25 + (N - 1 - i) * 0.17;
    const k = out(span(t, a, a + 0.9));
    const side = i % 2 ? 1 : -1;
    m.position.set((1 - k) * side * 9, rowY(i) + (1 - k) * 2.5, (1 - k) * 3);
    m.rotation.y = (1 - k) * side * 0.5;
    m.visible = k > 0;
    // the flagged function lights up
    let g = 0;
    if (i === 2 || i === 3) g = 0.22 * fade(t, 9.0, 17.8, 0.6, 0.3) * (0.8 + 0.2 * Math.sin(t * 6)) + (t > 43.2 && t < BRICK_HIT ? 0.2 : 0);
    let col = C.red;
    if (t >= BRICK_HIT && t < 62.8) { g = 0.11 * (1 - span(t, BRICK_HIT + i * 0.03, BRICK_HIT + 0.8 + i * 0.03)); col = C.mint; }
    m.userData.glow.color.set(col); m.userData.glow.opacity = g;
  });
  // the slot shows only once the wall stands; the brick closes it
  const gapOpen = t < BRICK_HIT;
  lips.forEach((l) => (l.visible = gapOpen && t > 3.2));
  inner.visible = gapOpen && t > 2.6;
  lipMat.opacity = t < 8.2 ? 0.15 : lerp(0.15, 1, span(t, 8.2, 8.8)) * (0.75 + 0.25 * Math.sin(t * 7));
  brick.visible = t >= 44.6;
  if (brick.visible) {
    const k = span(t, 44.6, BRICK_HIT);
    const e = k < 0.75 ? out(k / 0.75) : 1;
    const slam = k < 0.75 ? 0 : Math.pow((k - 0.75) / 0.25, 3);
    brick.position.set(0, rowY(GAP) + (1 - e) * -2.4, lerp(lerp(6, 1.1, e), 0, slam));
    brick.rotation.x = (1 - e) * -0.9;
    brick.userData.glow.color.set(C.mint);
    brick.userData.glow.opacity = t < BRICK_HIT ? 0.12 : 0.5 * (1 - span(t, BRICK_HIT, BRICK_HIT + 1.1)) + 0.05;
  }
  shake = t > BRICK_HIT && t < BRICK_HIT + 0.6 ? 0.09 * (1 - (t - BRICK_HIT) / 0.6) : 0;

  // coins
  let n = 0;
  for (const c of coins) put(flow, n++, c.x, c.y, c.z, c.rx, c.ry, c.rz, c.rain ? 1.1 : 1);
  flow.count = n; flow.instanceMatrix.needsUpdate = true;

  if (inHall) drawHallCoins(t);
  if (inMural) {
    const y = scanY(t);
    beam.position.set(0, y, MZ + 0.08); beamTail.position.set(0, y + 0.8, MZ + 0.05);
    beam.visible = beamTail.visible = t >= SCAN_A && t < SCAN_B;
    for (const m of marks) {
      const at = foundAt(m.y);
      let col = C.mint, a = t >= at ? 0.22 + 0.6 * (1 - span(t, at, at + 0.7)) : 0;
      const st = SEVT[m.f.severity];
      if (t >= st) { col = SEV[m.f.severity]; a = 0.34 + 0.55 * (1 - span(t, st, st + 0.8)); }
      if (m.f.line === 22 && t >= 39.3) a = 0.55 + 0.25 * Math.sin((t - 39.3) * 6);
      m.mat.color.set(col); m.mat.opacity = a;
      m.q.scale.y = 1 + 1.6 * (1 - span(t, at, at + 0.4)) * (t >= at ? 1 : 0);
    }
  }
}

// ---------- the 2D layer ----------
const film = document.getElementById('film');
const g = film.getContext('2d');

function text(s, x, y, px, col, o = {}) {
  g.save();
  g.globalAlpha *= o.a ?? 1;
  g.font = `${o.w || 400} ${px}px ${o.mono ? MONO : HEAD}`;
  if (o.stretch) g.fontStretch = o.stretch;
  g.letterSpacing = `${o.ls || 0}px`;
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  if (o.shadow !== false) { g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = px * 0.35; }
  g.fillStyle = col; g.fillText(s, x, y);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}
function rect(x, y, w, h, col, r = 0, a = 1, stroke) {
  g.save(); g.globalAlpha *= a; g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = col; g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); }
  g.restore();
}
function caption(t, a, b, small, big, col = C.ink, x = 110, y = 930) {
  const k = fade(t, a, b);
  if (k <= 0) return;
  g.save(); g.globalAlpha = k;
  const dy = (1 - out(span(t, a, a + 0.6))) * 24;
  if (small) text(small, x + 3, y - 74 + dy, 27, C.gold, { ls: 5 });
  text(big, x, y + dy, 68, col, { w: 600 });
  g.restore();
}
function scrim(a, y0 = 760) {
  if (a <= 0) return;
  const gr = g.createLinearGradient(0, y0, 0, H);
  gr.addColorStop(0, 'rgba(4,5,9,0)'); gr.addColorStop(0.55, `rgba(4,5,9,${0.82 * a})`); gr.addColorStop(1, `rgba(4,5,9,${0.92 * a})`);
  g.fillStyle = gr; g.fillRect(0, y0, W, H - y0);
}
const project = (x, y, z) => {
  const v = new THREE.Vector3(x, y, z).project(camera);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, ok: v.z < 1 };
};
function mark(x, y, s, closed = 1) {
  // three lines; the middle one slides home
  const u = s / 10;
  rect(x, y, 10 * u, 2.4 * u, C.ink, 0.5 * u);
  rect(x + (1 - closed) * 7 * u, y + 3.5 * u, 10 * u, 2.4 * u, C.mint, 0.5 * u);
  rect(x, y + 7 * u, 10 * u, 2.4 * u, C.ink, 0.5 * u);
}
function typed(s, t, a, cps = 40) { return s.slice(0, Math.max(0, Math.floor((t - a) * cps))); }
function panel(x, y, w, h, a, title) {
  g.save(); g.globalAlpha *= a;
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 60; g.shadowOffsetY = 20;
  rect(x, y, w, h, 'rgba(12,15,24,0.94)', 16);
  g.shadowColor = 'transparent';
  rect(x, y, w, h, 'rgba(0,0,0,0)', 16, 1, 'rgba(140,160,220,0.28)');
  if (title) text(title, x + 28, y + 38, 20, C.dim, { mono: true, shadow: false });
  g.restore();
}

function corner(a) {
  const gr = g.createRadialGradient(1720, 100, 40, 1720, 100, 520);
  gr.addColorStop(0, `rgba(4,5,9,${0.93 * a})`); gr.addColorStop(0.55, `rgba(4,5,9,${0.75 * a})`); gr.addColorStop(1, 'rgba(4,5,9,0)');
  g.fillStyle = gr; g.fillRect(1100, 0, 820, 640);
}

function overlay(t) {
  // vignette
  const v = g.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1150);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);

  if (t < T.history) {
    scrim(fade(t, 0.8, 17.8, 0.8, 0.2), 730);
    caption(t, 1.2, 4.2, null, 'A vault is made of code.');
    caption(t, 4.3, 7.2, null, 'Line after line, holding other people’s money.');
    caption(t, 8.0, 10.9, 'RwaVaultFlawed.withdraw · LINE 22', 'This one is missing a line.');
    caption(t, 11.0, 14.1, 'IT BURNS THE OWNER’S SHARES', 'It never asks who is calling.');
    caption(t, 14.3, 17.7, null, 'So anyone can walk out with anyone’s deposit.');
    // the balance, top right
    const a = fade(t, 1.4, 17.8, 0.6, 0.2);
    if (a > 0) {
      const draining = t > 9.9;
      corner(a);
      g.save(); g.globalAlpha = a;
      text(draining ? 'VAULT BALANCE · DRAINING' : 'VAULT BALANCE · ILLUSTRATION', 1810, 92, 23, draining ? C.red : C.dim, { align: 'right', ls: 4 });
      text('$' + Math.round(balance(t)).toLocaleString('en-US'), 1810, 166, 74, draining ? C.red : C.gold, { align: 'right', mono: true });
      g.restore();
    }
    // the empty slot, named on the wall
    const s = fade(t, 8.3, 10.3, 0.3, 0.35);
    if (s > 0) { const p = project(1.6, rowY(GAP), 0.4); rect(p.x - 16, p.y - 25, 300, 50, 'rgba(10,8,4,0.92)', 8, s); text('← nothing here', p.x, p.y + 1, 30, C.gold, { a: s, mono: true, base: 'middle' }); }
  }

  if (t >= T.history && t < T.scan) {
    scrim(1, 640);
    const times = [20.0, 22.0, 24.0];
    // the big numbers, one vault at a time
    [0, 1, 2].forEach((k) => {
      const h = HIST[k], a = fade(t, times[k], k < 2 ? times[k + 1] : 26.3, 0.18, 0.18);
      if (a <= 0) return;
      const s = 1 + 0.12 * (1 - out(span(t, times[k], times[k] + 0.4)));
      g.save(); g.globalAlpha = a; g.translate(960, 990); g.scale(s, s);
      text(h.loss, 0, 0, 170, C.gold, { align: 'center', w: 700 });
      g.restore();
      text(`${h.name.toUpperCase()}  ·  ${h.year}  ·  ${h.rule}`, 960, 92, 34, C.ink, { align: 'center', ls: 5, a });
    });
    caption(t, 18.2, 19.9, null, 'It keeps happening.');
    const a = fade(t, 26.4, 28.4, 0.5, 0.15);
    if (a > 0) {
      HIST.forEach((h, k) => {
        const p = project(h.x, HH + 0.5, HALL_Z);
        if (p.x < 60 || p.x > 1860) return;
        const lift = k % 2 ? 92 : 0;
        const aa = a * span(t, 26.4 + k * 0.08, 26.8 + k * 0.08);
        rect(p.x - 1, p.y - 14 - lift, 2, lift + 14, C.red, 0, aa);
        text(h.loss.replace(' of shares', ' shares'), p.x, p.y - 58 - lift, 44, C.gold, { align: 'center', w: 700, a: aa });
        text(h.name, p.x, p.y - 24 - lift, 24, C.ink, { align: 'center', a: aa });
      });
      text('Each came down to a few lines.', 960, 985, 68, C.ink, { align: 'center', w: 600, a });
    }
  }

  if (t >= T.scan && t < T.fix) {
    scrim(1, 820);
    const top = g.createLinearGradient(0, 0, 0, 190);
    top.addColorStop(0, 'rgba(4,5,9,0.98)'); top.addColorStop(0.65, 'rgba(4,5,9,0.9)'); top.addColorStop(1, 'rgba(4,5,9,0)');
    g.fillStyle = top; g.fillRect(0, 0, W, 190);
    mark(110, 52, 40, out(span(t, 28.8, 29.6)));
    text('vaultlint', 168, 84, 40, C.ink, { w: 600, a: span(t, 28.8, 29.4) });
    const cmd = '$ vaultlint audit fixtures/HackedPatterns.sol';
    text(typed(cmd, t, 28.7), 1810, 82, 27, C.mint, { mono: true, align: 'right' });
    caption(t, 29.0, 32.4, 'THE REAL COMPILER, THE TYPED SYNTAX TREE', 'It reads the Solidity behind a vault…', C.ink, 110, 985);
    caption(t, 32.5, 35.2, null, '…and reports the line that drains it.', C.ink, 110, 985);
    // the counts, as they are spoken
    const tally = [['critical', 5, C.red, 35.4], ['high', 4, C.orange, 36.94], ['medium', 3, C.yellow, 38.02]];
    const gone = 1 - span(t, 39.2, 39.6);
    tally.forEach(([name, n, col, at], i) => {
      const a = span(t, at, at + 0.2) * gone;
      if (a <= 0) return;
      const x = 360 + i * 600, s = 1 + 0.2 * (1 - out(span(t, at, at + 0.4)));
      g.save(); g.translate(x, 1000); g.scale(s, s); g.globalAlpha = a;
      text(String(n), -20, 0, 150, col, { align: 'right', w: 700 });
      text(name.toUpperCase(), 6, -6, 46, C.ink, { ls: 6 });
      g.restore();
    });
    // line numbers beside each mark
    for (const m of marks) {
      const st = SEVT[m.f.severity];
      if (t < st || t > 39.4) continue;
      const near = marks.some((o) => o !== m && o.x === m.x && Math.abs(o.f.line - m.f.line) < 7 && o.f.line < m.f.line);
      const p = project(m.x + m.cw / 2 - 0.12, m.y - (near ? 0.11 : 0), MZ);
      const a = span(t, st, st + 0.25) * (1 - span(t, 39.0, 39.4));
      rect(p.x - 122, p.y - 15, 122, 30, SEV[m.f.severity], 5, a);
      text(`line ${m.f.line}`, p.x - 61, p.y + 1, 21, '#10121a', { align: 'center', base: 'middle', mono: true, a, w: 700, shadow: false });
    }
    // one finding, in full
    const a = fade(t, 39.5, 43.2, 0.3, 0.2);
    if (a > 0) {
      const p = project(marks[0].x + marks[0].cw / 2 - 0.1, marks[0].y, MZ);
      const x = 420, y = 640 + (1 - out(span(t, 39.5, 40.0))) * 40;
      g.save(); g.globalAlpha = a * 0.9; g.strokeStyle = C.red; g.lineWidth = 2;
      g.beginPath(); g.moveTo(p.x - 40, p.y); g.lineTo(x + 40, y); g.stroke(); g.restore();
      panel(x, y, 1390, 310, a);
      g.save(); g.globalAlpha = a;
      rect(x + 32, y + 30, 176, 46, C.red, 8);
      text('CRITICAL', x + 120, y + 54, 26, '#14080a', { align: 'center', base: 'middle', w: 700, shadow: false, ls: 2 });
      text('4626-AUTH', x + 232, y + 65, 34, C.ink, { mono: true });
      text(typed('fixtures/HackedPatterns.sol:22  RwaVaultFlawed.withdraw', t, 40.1, 75), x + 34, y + 140, 30, C.mint, { mono: true });
      ['withdraw() takes the shares of "owner" without checking that msg.sender is', 'owner or has an allowance from them. Anyone can withdraw anyone’s deposit', 'to themselves.'].forEach((s, i) => {
        text(typed(s, t, 40.7 + i * 0.75, 100), x + 34, y + 195 + i * 44, 28, C.ink, { mono: true });
      });
      g.restore();
    }
  }

  if (t >= T.fix && t < T.live) {
    scrim(1, 800);
    caption(t, 44.3, 46.4, null, 'Ask who is calling…', C.ink, 110, 970);
    caption(t, 46.45, 49.6, 'ONE LINE', '…and the hole closes.', C.mint, 110, 970);
    const a = fade(t, 43.4, 49.6, 0.3, 0.2);
    corner(a);
    text('VAULT BALANCE · ILLUSTRATION', 1810, 92, 23, t < BRICK_HIT ? C.red : C.mint, { align: 'right', ls: 4, a });
    text('$' + Math.round(balance(t)).toLocaleString('en-US'), 1810, 166, 74, t < BRICK_HIT ? C.red : C.mint, { align: 'right', mono: true, a });
    const b = fade(t, 47.2, 49.6, 0.3, 0.2);
    if (b > 0) {
      panel(1190, 880, 620, 124, b);
      text(typed('$ vaultlint audit Fixed.sol', t, 47.3, 50), 1220, 930, 28, C.ink, { mono: true, a: b });
      text('No findings.', 1220, 976, 28, C.mint, { mono: true, a: b * span(t, 48.0, 48.2) });
    }
  }

  if (t >= T.live && t < T.honest) {
    rect(0, 0, W, H, '#05060a', 0, 0.5 * fade(t, 49.6, 62.8, 0.5, 0.01));
    // first half: where it runs
    const a = fade(t, 49.8, 54.2, 0.4, 0.3);
    if (a > 0) {
      text('POINT IT AT YOUR REPOSITORY', 960, 250, 74, C.ink, { align: 'center', w: 700, ls: 2, a });
      text('or at a vault that is already live', 960, 320, 42, C.gold, { align: 'center', a: a * span(t, 51.9, 52.3) });
      const chips = [['Command line', 'vaultlint audit'], ['GitHub Action', 'on every pull request'], ['SARIF', 'code scanning'], ['Editor', 'language server'], ['Foundry', 'invariant tests'], ['Deployed', '--address 0x…']];
      chips.forEach(([h, s], i) => {
        const k = back(span(t, 50.3 + i * 0.22, 50.8 + i * 0.22));
        if (k <= 0) return;
        const x = 330 + (i % 3) * 430, y = 430 + Math.floor(i / 3) * 170 + (1 - k) * 40;
        panel(x, y, 400, 140, a * clamp(k));
        text(h, x + 32, y + 62, 40, C.ink, { w: 600, a: a * clamp(k) });
        text(s, x + 32, y + 106, 24, i === 5 ? C.gold : C.mint, { mono: true, a: a * clamp(k) });
      });
    }
    // second half: the settings of a live vault
    const b = fade(t, 54.3, 62.8, 0.4, 0.25);
    if (b > 0) {
      const y = 190 + (1 - out(span(t, 54.3, 54.9))) * 40;
      text('YEARN yUSDT · ONE BLOCK BEFORE IT WAS ROBBED', 130, y - 34, 34, C.gold, { ls: 4, a: b });
      panel(110, y, 1700, 640, b, 'output shortened · read from the chain at block 17036774, 2023-04-13');
      g.save(); g.globalAlpha = b;
      const x = 150;
      text(typed('$ vaultlint audit --address 0x83f798e925BcD4017Eb265844FDDAbb448f1707D \\', t, 54.7, 70), x, y + 110, 30, C.ink, { mono: true });
      text(typed('      --block 17036774', t, 55.8, 60), x, y + 155, 30, C.ink, { mono: true });
      text(typed('Settings, read at block 17036774 (2023-04-13 05:51 UTC)', t, 57.6, 80), x, y + 240, 30, C.dim, { mono: true });
      if (t > 59.1) {
        const k = span(t, 59.1, 59.3);
        rect(x, y + 278, 110, 46, C.red, 8, k);
        text('RISK', x + 55, y + 302, 28, '#14080a', { align: 'center', base: 'middle', w: 700, mono: true, shadow: false, a: k });
        text(typed('The vault is for USDT and lets 0xf013…f65f take it', t, 59.1, 70), x + 140, y + 312, 32, C.ink, { mono: true });
        text(typed('(IERC20(token).safeApprove(fulcrum, uint(-1))),', t, 59.8, 70), x + 140, y + 362, 32, C.blue, { mono: true });
        text(typed('but that market is for USDC.', t, 60.5, 45), x + 140, y + 414, 38, C.gold, { mono: true, w: 700 });
        text(typed('token():            0xdac17f958d2ee523a2206206994597c13d831ec7', t, 60.8, 160), x + 140, y + 500, 25, C.dim, { mono: true });
        text(typed('loanTokenAddress(): 0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', t, 61.1, 160), x + 140, y + 540, 25, C.dim, { mono: true });
      }
      g.restore();
      [['1', 'published source, from Sourcify', 55.0], ['2', 'compiled with the deployed compiler', 55.8], ['3', 'settings read from the chain', 57.7]].forEach(([n, what, at], i) => {
        const k = b * span(t, at, at + 0.3), sx = 150 + i * 540;
        rect(sx, y + 574, 38, 38, C.mint, 19, k);
        text(n, sx + 19, y + 594, 24, '#0b1412', { align: 'center', base: 'middle', w: 700, a: k, shadow: false });
        text(what, sx + 52, y + 601, 25, C.ink, { a: k });
      });
    }
  }

  if (t >= T.honest && t < T.end) {
    rect(0, 0, W, H, '#05060a', 0, 0.88 * fade(t, 62.8, 74.3, 0.3, 0.6));
    const a = fade(t, 63.3, 74, 0.3, 0.4);
    text('It is not an audit.', 960, 190 , 86, C.ink, { align: 'center', w: 700, a });
    const squares = (x, y, cols, total, lit, at, col, step) => {
      for (let i = 0; i < total; i++) {
        const cx = x + (i % cols) * 66, cy = y + Math.floor(i / cols) * 66;
        const k = back(span(t, at + i * 0.012, at + 0.35 + i * 0.012));
        const on = i < lit && t > at + 0.8 + i * step;
        const s = 50 * k;
        rect(cx + 25 - s / 2, cy + 25 - s / 2, s, s, on ? col : 'rgba(255,255,255,0.05)', 9, a, on ? col : 'rgba(160,175,220,0.35)');
        if (k > 0.9) { rect(cx + 12, cy + 23, 26, 5, on ? '#10131b' : 'rgba(160,175,220,0.3)', 2, a); }
      }
    };
    const l = a * span(t, 64.9, 65.3);
    if (l > 0) {
      text('2 of 19', 500, 420, 150, C.orange, { align: 'center', w: 700, a: l });
      text('hacks its rules had never seen', 500, 485, 34, C.ink, { align: 'center', a: l });
      squares(176, 540, 10, 19, 2, 65.0, C.orange, 0.35);
    }
    const r = a * span(t, 69.2, 69.6);
    if (r > 0) {
      text('22 of 28', 1420, 420, 150, C.mint, { align: 'center', w: 700, a: r });
      text('robbed vaults whose mistake it would now catch', 1420, 485, 34, C.ink, { align: 'center', a: r });
      text('after learning from them', 1420, 530, 28, C.gold, { align: 'center', a: r });
      squares(1192, 570, 7, 28, 22, 69.3, C.mint, 0.07);
    }
    text('Heuristic static analysis: treat findings as review prompts, not proofs.  Numbers: docs/BACKTEST.md', 960, 1000, 26, C.dim, { align: 'center', a: a * span(t, 66, 66.5) });
  }

  if (t >= T.end) {
    const gr = g.createLinearGradient(0, 0, 0, 640);
    gr.addColorStop(0, 'rgba(5,6,10,0.95)'); gr.addColorStop(0.7, 'rgba(5,6,10,0.75)'); gr.addColorStop(1, 'rgba(5,6,10,0)');
    g.globalAlpha = span(t, 74.6, 75.6); g.fillStyle = gr; g.fillRect(0, 0, W, 640); g.globalAlpha = 1;
    const a = span(t, 75.0, 75.5);
    if (a > 0) {
      g.font = `700 170px ${HEAD}`;
      const w = g.measureText('vaultlint').width, x = 960 - (w + 170) / 2;
      g.save(); g.globalAlpha = a; mark(x, 135, 130, back(span(t, 75.1, 75.9))); g.restore();
      text('vaultlint', x + 170, 262, 170, C.ink, { w: 700, a });
    }
    const b = span(t, 77.0, 77.4);
    g.font = `600 64px ${HEAD}`;
    const first = 'Find the line, ', rest = 'before someone else does.';
    const tx = 960 - (g.measureText(first).width + g.measureText(rest).width) / 2, fw = g.measureText(first).width;
    text(first, tx, 385, 64, C.gold, { a: b, w: 600 });
    text(rest, tx + fw, 385, 64, C.ink, { a: span(t, 78.3, 78.7), w: 600 });
    const c = span(t, 79.8, 80.3);
    if (c > 0) {
      rect(555, 935, 810, 76, 'rgba(10,13,20,0.93)', 12, c, 'rgba(82,245,189,0.5)');
      text('npx --package vaultlint-fhe vaultlint', 960, 985, 32, C.mint, { mono: true, align: 'center', a: c });
      text('open source · MIT · ERC-4626 · ERC-7540 · Zama fhEVM', 960, 1050, 24, C.dim, { align: 'center', a: c, ls: 2 });
    }
  }

  // dips between scenes
  for (const cut of [T.history, T.scan, T.fix]) {
    const k = 1 - clamp(Math.abs(t - cut) / 0.22);
    if (k > 0) { g.globalAlpha = k; g.fillStyle = C.bg; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }
  const black = Math.max(1 - span(t, 0, 0.7), span(t, DURATION - 0.8, DURATION - 0.05));
  if (black > 0) { g.globalAlpha = black; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}

// ---------- frames ----------
const composer = new EffectComposer(gl, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.4, 0.96);
composer.addPass(bloom);
composer.addPass(new OutputPass());

export async function setup(source, found) {
  await document.fonts.ready;
  buildMural(source, found);
  reset();
}

export function renderFrame(f) {
  if (f < simFrame) reset();
  const t = f / FPS;
  // bring the coins up to this moment; the hoard level follows the film's time
  while (simFrame <= f) {
    const s = simFrame / FPS;
    hoardTop = 1.0 + 5.9 * balance(s) / 2400000;
    simulate(simFrame);
    simFrame++;
  }
  world(t);
  placeCamera(t);
  composer.render();
  g.drawImage(gl.domElement, 0, 0);
  overlay(t);
}
export const getEvents = () => events;
window.film = { setup, renderFrame, getEvents, DURATION, FPS };
