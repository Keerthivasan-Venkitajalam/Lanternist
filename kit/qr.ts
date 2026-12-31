// A QR code of a short address, as rows of true and false. Bytes, error correction M, versions 1 to 10 (213 letters).
const EC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
  // How the data is cut: [blocks, data in each, blocks one longer].
  CUT: [number, number, number][] = [
    [1, 16, 0],
    [1, 28, 0],
    [1, 44, 0],
    [2, 32, 0],
    [2, 43, 0],
    [4, 27, 0],
    [4, 31, 0],
    [2, 38, 2],
    [3, 36, 2],
    [4, 43, 1],
  ],
  ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const EXP: number[] = [],
  LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x = x & 128 ? (x << 1) ^ 285 : x << 1;
}
const times = (a: number, b: number) => (a && b ? EXP[(LOG[a]! + LOG[b]!) % 255]! : 0);
const rest = (data: number[], n: number) => {
  let g = [1];
  for (let i = 0; i < n; i++) g = [...g, 0].map((v, k) => v ^ times(k ? g[k - 1]! : 0, EXP[i]!));
  const r = [...data, ...new Array<number>(n).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const f = r[i]!;
    if (f) for (let k = 0; k < g.length; k++) r[i + k]! ^= times(g[k]!, f);
  }
  return r.slice(data.length);
};
export function qr(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)],
    v = CUT.findIndex(([b, d, l], i) => bytes.length <= b * d + l * (d + 1) - (i < 9 ? 2 : 3)) + 1;
  if (!v) throw new Error(`"${text.slice(0, 40)}…" is too long for a code: at most 213 letters`);
  const [blocks, size, longer] = CUT[v - 1]!,
    all = blocks * size + longer * (size + 1),
    bits: number[] = [],
    put = (x: number, n: number) => {
      for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1);
    };
  put(4, 4);
  put(bytes.length, v < 10 ? 8 : 16);
  for (const b of bytes) put(b, 8);
  for (let i = 0; i < 4 && bits.length < all * 8; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(Number.parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let i = 0; data.length < all; i++) data.push(i % 2 ? 17 : 236);
  const parts: number[][] = [];
  for (let i = 0, at = 0; i < blocks + longer; i++) {
    const n = size + (i >= blocks ? 1 : 0);
    parts.push(data.slice(at, at + n));
    at += n;
  }
  const ecs = parts.map((p) => rest(p, EC[v - 1]!)),
    out: number[] = [];
  for (let i = 0; i <= size; i++) for (const p of parts) if (i < p.length) out.push(p[i]!);
  for (let i = 0; i < EC[v - 1]!; i++) for (const e of ecs) out.push(e[i]!);
  const n = 17 + 4 * v,
    m: (boolean | null)[][] = Array.from({ length: n }, () => new Array(n).fill(null)),
    set = (x: number, y: number, k: boolean) => {
      if (x >= 0 && y >= 0 && x < n && y < n) m[y]![x] = k;
    };
  for (const [cx, cy] of [
    [3, 3],
    [n - 4, 3],
    [3, n - 4],
  ] as const)
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        const d = Math.max(Math.abs(x), Math.abs(y));
        set(cx + x, cy + y, d !== 2 && d !== 4);
      }
  for (const y of ALIGN[v - 1]!)
    for (const x of ALIGN[v - 1]!)
      if (m[y]![x] === null) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) set(x + i, y + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  for (let i = 8; i < n - 8; i++) {
    if (m[6]![i] === null) m[6]![i] = i % 2 === 0;
    if (m[i]![6] === null) m[i]![6] = i % 2 === 0;
  }
  // Where the format stands. It is written at the end, once the mask is known.
  const format = (mask: number, q: (boolean | null)[][]) => {
    let r = mask << 10;
    for (let i = 14; i >= 10; i--) if ((r >> i) & 1) r ^= 0x537 << (i - 10);
    const f = ((mask << 10) | r) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const b = !!((f >> i) & 1);
      if (i < 6) q[i]![8] = b;
      else if (i < 8) q[i + 1]![8] = b;
      else q[n - 15 + i]![8] = b;
      if (i < 8) q[8]![n - 1 - i] = b;
      else if (i < 9) q[8]![7] = b;
      else q[8]![14 - i] = b;
    }
    q[n - 8]![8] = true;
  };
  format(0, m);
  if (v > 6) {
    let r = v << 12;
    for (let i = 17; i >= 12; i--) if ((r >> i) & 1) r ^= 0x1f25 << (i - 12);
    const f = (v << 12) | r;
    for (let i = 0; i < 18; i++) {
      const b = !!((f >> i) & 1),
        x = Math.floor(i / 3),
        y = (i % 3) + n - 11;
      m[x]![y] = b;
      m[y]![x] = b;
    }
  }
  const free = m.map((r) => r.map((x) => x === null));
  let i = 0;
  for (let x = n - 1, up = true; x > 0; x -= 2, up = !up) {
    if (x === 6) x--;
    for (let k = 0; k < n; k++)
      for (const c of [x, x - 1]) {
        const y = up ? n - 1 - k : k;
        if (!free[y]![c]) continue;
        m[y]![c] = !!(((out[i >> 3] ?? 0) >> (7 - (i & 7))) & 1);
        i++;
      }
  }
  const MASK = [
    (x: number, y: number) => (x + y) % 2,
    (_: number, y: number) => y % 2,
    (x: number) => x % 3,
    (x: number, y: number) => (x + y) % 3,
    (x: number, y: number) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2,
    (x: number, y: number) => ((x * y) % 2) + ((x * y) % 3),
    (x: number, y: number) => (((x * y) % 2) + ((x * y) % 3)) % 2,
    (x: number, y: number) => (((x + y) % 2) + ((x * y) % 3)) % 2,
  ];
  let best: boolean[][] = [],
    least = Number.POSITIVE_INFINITY;
  MASK.forEach((f, k) => {
    const q = m.map((r, y) => r.map((b, x) => (free[y]![x] && !f(x, y) ? !b : !!b)));
    format(k, q);
    const s = penalty(q);
    if (s < least) [best, least] = [q, s];
  });
  return best;
}
function penalty(q: boolean[][]) {
  const n = q.length;
  let s = 0,
    dark = 0;
  for (const turn of [false, true])
    for (let y = 0; y < n; y++) {
      const row = Array.from({ length: n }, (_, x) => (turn ? q[x]![y]! : q[y]![x]!));
      for (let x = 0, run = 1; x < n; x++, run++) {
        if (x === n - 1 || row[x] !== row[x + 1]) {
          if (run > 4) s += run - 2;
          run = 0;
        }
      }
      const line = row.map(Number).join('');
      for (const p of ['10111010000', '00001011101']) for (let i = line.indexOf(p); i >= 0; i = line.indexOf(p, i + 1)) s += 40;
    }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (q[y]![x]) dark++;
      if (x && y && q[y]![x] === q[y - 1]![x] && q[y]![x] === q[y]![x - 1] && q[y]![x] === q[y - 1]![x - 1]) s += 3;
    }
  return s + Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
}
