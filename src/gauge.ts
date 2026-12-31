// What can be said about pictures by measuring them. The method and the limits are in docs/craft.md; `npm run gauge` holds them against finished films.
import { spawn } from 'node:child_process';
import { ffmpeg as program } from './tools.ts';
import { fault, quantile, type Fault } from './words.ts';

export const GRID = 320;
// Twenty at once are fast on a large computer and all fail on a full one. Two are nearly as fast.
const waiting: (() => void)[] = [];
let busy = 0;
/** A start that fails because the computer is short of memory for a moment is tried again. */
export const shaky = (e: unknown) =>
  /spawn (UNKNOWN|EAGAIN|ENOMEM|EMFILE|EBUSY)|StartWithCreateProcess|Cannot allocate|get_buffer\(\) failed|received no packets|3221225794|3221225495/i.test(
    String((e as Error)?.message ?? e),
  );
export async function again<T>(work: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++)
    try {
      return await work();
    } catch (e) {
      if (i >= tries || !shaky(e)) throw e;
      await new Promise((r) => setTimeout(r, 700 * i));
    }
}
/** Runs ffmpeg and gives back what it writes. */
export async function ffmpeg(args: string[], input?: Buffer | Buffer[]): Promise<Buffer> {
  if (busy >= 2) await new Promise<void>((go) => waiting.push(go));
  busy++;
  try {
    return await again(() => once(args, input));
  } finally {
    busy--;
    waiting.shift()?.();
  }
}
function once(args: string[], input?: Buffer | Buffer[]): Promise<Buffer> {
  return new Promise((ok, no) => {
    const p = spawn(program(), ['-v', 'error', '-nostdin', '-y', ...args], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }),
      out: Buffer[] = [],
      err: Buffer[] = [];
    p.on('error', no);
    p.stdout.on('data', (b) => out.push(b));
    p.stderr.on('data', (b) => err.push(b));
    p.stdin.on('error', () => {});
    p.on('close', (c) =>
      c ? no(new Error(`ffmpeg: ${Buffer.concat(err).toString().trim().split('\n').slice(-3).join(' ') || `it ended with ${c}`}`)) : ok(Buffer.concat(out)),
    );
    for (const b of input ? (Array.isArray(input) ? input : [input]) : []) p.stdin.write(b);
    p.stdin.end();
  });
}
export interface Frames {
  rgb: Uint8Array;
  w: number;
  h: number;
  n: number;
}
const cut = (rgb: Buffer, h: number): Frames => ({ rgb, w: GRID, h, n: Math.floor(rgb.length / (GRID * h * 3)) });
/** In a drawn picture the lines are the shade. Softened, what is left to measure are its shapes. */
const SOFT = 'scale=640:-2:flags=area,gblur=sigma=2.4,';
export async function fromJpegs(list: Buffer[], ratio: number, drawn = false): Promise<Frames> {
  const h = Math.round(GRID / ratio / 2) * 2;
  return cut(
    await ffmpeg(
      [
        '-f',
        'image2pipe',
        '-c:v',
        'mjpeg',
        '-i',
        '-',
        '-vf',
        `${drawn ? SOFT : ''}scale=${GRID}:${h}:flags=area`,
        '-fps_mode',
        'passthrough',
        '-pix_fmt',
        'rgb24',
        '-f',
        'rawvideo',
        '-',
      ],
      list,
    ),
    h,
  );
}
export async function fromVideo(file: string, ratio: number, fps = 6, drawn = false): Promise<Frames> {
  const h = Math.round(GRID / ratio / 2) * 2;
  return cut(await ffmpeg(['-i', file, '-vf', `fps=${fps},${drawn ? SOFT : ''}scale=${GRID}:${h}:flags=area`, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']), h);
}

export interface One {
  luma: number;
  /** The mean colour. */
  tone: number[];
  busy: number;
  /** Where most of the small detail is. */
  crowd: string;
  flat: number;
  edge: number;
  hues: number[];
  colourful: number;
  low: number;
  high: number;
}
const TILE = 16;
export function each(f: Frames): { one: One[]; change: number[] } {
  const { w, h, n, rgb } = f,
    px = w * h,
    L = new Float32Array(px),
    last = new Float32Array(px),
    one: One[] = [],
    change: number[] = [],
    tw = Math.floor((w - 1) / TILE),
    th = Math.floor((h - 1) / TILE);
  for (let k = 0; k < n; k++) {
    const o = k * px * 3;
    let sum = 0,
      diff = 0,
      hueful = 0;
    const tone = [0, 0, 0],
      hues = new Array<number>(12).fill(0),
      hist = new Uint32Array(256);
    for (let i = 0; i < px; i++) {
      const r = rgb[o + i * 3]! / 255,
        g = rgb[o + i * 3 + 1]! / 255,
        b = rgb[o + i * 3 + 2]! / 255,
        l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      tone[0]! += r / px;
      tone[1]! += g / px;
      tone[2]! += b / px;
      L[i] = l;
      sum += l;
      hist[Math.round(l * 255)]!++;
      if (k) diff += Math.abs(l - last[i]!);
      const mx = Math.max(r, g, b),
        mn = Math.min(r, g, b),
        d = mx - mn;
      if (d > 0.18) {
        hueful++;
        const q = mx === r ? ((((g - b) / d) % 6) + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        hues[Math.min(11, Math.floor(q * 2))]!++;
      }
    }
    if (k) change.push(diff / px);
    last.set(L);
    const tiles = new Float32Array(tw * th);
    let edges = 0;
    for (let y = 0; y < h - 1; y++)
      for (let x = 0; x < w - 1; x++) {
        const i = y * w + x;
        if (Math.abs(L[i + 1]! - L[i]!) + Math.abs(L[i + w]! - L[i]!) > 0.06) {
          edges++;
          const a = Math.floor(x / TILE),
            b = Math.floor(y / TILE);
          if (a < tw && b < th) tiles[b * tw + a]!++;
        }
      }
    let busy = 0,
      flat = 0;
    const nine = new Array<number>(9).fill(0);
    tiles.forEach((t, i) => {
      const s = t / (TILE * TILE);
      if (s > 0.15) {
        busy++;
        nine[Math.floor((Math.floor(i / tw) / th) * 3) * 3 + Math.floor(((i % tw) / tw) * 3)]!++;
      }
      if (s < 0.01) flat++;
    });
    const most = nine.indexOf(Math.max(...nine)),
      crowd = `${['top', 'middle', 'bottom'][Math.floor(most / 3)]} ${['left', 'centre', 'right'][most % 3]}`;
    const at = (q: number) => {
      let c = 0;
      for (let i = 0; i < 256; i++) {
        c += hist[i]!;
        if (c >= q * px) return i / 255;
      }
      return 1;
    };
    one.push({
      luma: sum / px,
      tone,
      busy: busy / tiles.length,
      crowd,
      flat: flat / tiles.length,
      edge: edges / ((w - 1) * (h - 1)),
      hues,
      colourful: hueful / px,
      low: at(0.02),
      high: at(0.98),
    });
  }
  return { one, change };
}
export interface Film {
  busy: number;
  /** Seconds at which there is most to see at once. */
  full?: number[];
  flat: number;
  whip: number;
  /** The second at which the picture changes fastest. */
  whipAt: number;
  span: number;
  hues: number;
  still: number;
  /** When the longest standstill begins. */
  stillAt: number;
  empty: number[];
  luma: number;
}
/** The film as a whole. `fps` is how many pictures a second were looked at. */
export function whole(f: Frames, fps: number): Film {
  const { one, change } = each(f),
    q = (k: keyof One, p = 0.5) =>
      quantile(
        one.map((x) => x[k] as number),
        p,
      ),
    hist = new Array<number>(12).fill(0);
  for (const x of one)
    x.hues.forEach((v, i) => {
      hist[i]! += v;
    });
  const all = hist.reduce((a, b) => a + b, 0) || 1;
  let run = 0,
    best = 0,
    from = 0;
  change.forEach((c, i) => {
    run = c < 0.0008 ? run + 1 : 0;
    if (run > best) {
      best = run;
      from = i - run + 1;
    }
  });
  const empty: number[] = [];
  let e = 0;
  one.forEach((x, i) => {
    e = x.edge < 0.004 ? e + 1 : 0;
    if (e === Math.max(2, Math.ceil(fps * 0.4)) && i > fps && i < one.length - fps) empty.push(+((i - e + 1) / fps).toFixed(1));
  });
  const full: number[] = [];
  for (const [, i] of one.map((x, i) => [x.busy, i] as const).sort((a, b) => b[0] - a[0]))
    if (full.length < 3 && full.every((x) => Math.abs(x - i / fps) > 4)) full.push(+(i / fps).toFixed(1));
  return {
    busy: q('busy'),
    // Where it is fullest, a few places that are not beside each other.
    full,
    flat: q('flat'),
    whip: quantile(change, 0.9) * (fps / 6),
    whipAt: +(change.indexOf(Math.max(...change)) / fps).toFixed(1),
    // Without the fades at both ends.
    span: q('luma', 0.93) - q('luma', 0.07),
    hues: hist.filter((v) => v / all > 0.08).length,
    still: best / fps,
    stillAt: +(from / fps).toFixed(1),
    empty,
    luma: q('luma'),
  };
}
/** A page is made of letters, and letters are small detail: it may have more of it than a thing in a room. */
const most = (page: boolean) => (page ? 0.44 : 0.31);
export function judgeFilm(m: Film, page = false): Fault[] {
  const f: Fault[] = [],
    p = (x: number) => `${Math.round(x * 100)} %`;
  if (m.busy > most(page))
    f.push(
      fault(
        'film',
        `${p(m.busy)} of the usual picture is full of small detail${m.full?.length ? `, most of all at ${m.full.map((s) => `${s} s`).join(', ')}` : ''}`,
        `At most ${p(most(page))}. One thing to look at, larger, and quiet around it`,
      ),
    );
  if (m.flat < 0.36) f.push(fault('film', `Only ${p(m.flat)} of the usual picture is calm`, 'At least 40 %. Take things away, or move closer'));
  if (m.whip > 0.08)
    f.push(
      fault(
        'film',
        `The picture changes too fast: the camera whips, most of all at ${m.whipAt} s`,
        'Longer moves, shorter ways. Let it arrive before the next one starts',
      ),
    );
  if (m.span < 0.12)
    f.push(
      fault(
        'film',
        'The light is the same from beginning to end',
        'Let one scene be darker or lighter, for a reason: dark where something is wrong, light where it is solved',
        m.span < 0.04,
      ),
    );
  if (m.hues > 4) f.push(fault('film', `${m.hues} families of colour`, 'At most 3, and one of them points'));
  if (m.still > 3.2) f.push(fault('film', `Nothing moves for ${m.still.toFixed(1)} s, from ${m.stillAt} s on`, 'Let the camera breathe'));
  if (m.empty.length)
    f.push(fault('film', `There is nothing to see at ${m.empty.map((s) => `${s} s`).join(', ')}`, 'Something has to be there when the scene arrives'));
  return f;
}
/** One still picture. These are the faults a small model does not see for itself. */
export function judgeStill(where: string, x: One, flatInk = false, page = false): Fault[] {
  const f: Fault[] = [],
    p = (v: number) => `${Math.round(v * 100)} %`;
  if (x.edge < 0.004) f.push(fault(where, 'The picture is empty', 'Is the thing in front of the camera, and is it lit?'));
  if (x.busy > (page ? 0.55 : 0.42))
    f.push(
      fault(
        where,
        `${p(x.busy)} of it is full of small detail, most of it ${x.crowd}`,
        `At most ${page ? 55 : 42} % in one picture. Move closer to one thing, or take things away there`,
      ),
    );
  else if (x.busy > most(page) + 0.01)
    f.push(
      fault(
        where,
        `${p(x.busy)} of it is full of small detail, most of it ${x.crowd}`,
        `Allowed here, but the usual picture of the whole film may have ${p(most(page) - 0.01)}, and that is measured on the draft`,
        false,
      ),
    );
  if (x.high - x.low < 0.22 && x.edge >= 0.004)
    f.push(fault(where, 'It is flat: nothing is really dark or really light', 'A stronger key light from the side, less sky, or a darker ground', false));
  if (!flatInk && x.luma > 0.93) f.push(fault(where, 'It is burnt out', 'Less exposure'));
  if (x.luma < 0.025) f.push(fault(where, 'It is nearly black', 'More light on the thing itself'));
  return f;
}

// ---- flashing
/** Seconds at which more than three flashes fall into one second, over a quarter of the picture. After WCAG 2.3.1: a screening, not a certificate. */
export async function flashes(file: string, fps: number): Promise<number[]> {
  const w = 32,
    h = 24,
    raw = await ffmpeg(['-i', file, '-vf', `scale=${w}:${h}:flags=area,format=gray`, '-f', 'rawvideo', '-']),
    n = Math.floor(raw.length / (w * h)),
    lin = Float32Array.from({ length: 256 }, (_, i) => (i <= 10 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4)),
    ref = new Float32Array(w * h),
    dir = new Int8Array(w * h),
    turns: number[] = [],
    out: number[] = [];
  for (let i = 0; i < w * h; i++) ref[i] = lin[raw[i]!]!;
  for (let k = 1; k < n; k++) {
    let up = 0,
      down = 0;
    for (let i = 0; i < w * h; i++) {
      const v = lin[raw[k * w * h + i]!]!,
        d = v - ref[i]!;
      if (Math.abs(d) >= 0.1 && Math.min(v, ref[i]!) < 0.8) {
        const s = d > 0 ? 1 : -1;
        if (s !== dir[i]) {
          if (s > 0) up++;
          else down++;
          dir[i] = s;
        }
        ref[i] = v;
      } else if (dir[i] === 1 ? d > 0 : dir[i] === -1 ? d < 0 : false) ref[i] = v;
    }
    if (Math.max(up, down) > w * h * 0.25) {
      turns.push(k / fps);
      const last = turns.filter((t) => t > k / fps - 1);
      if (last.length > 6) out.push(+(k / fps).toFixed(1));
    }
  }
  return out;
}

// ---- sound
export interface Sound {
  loud: number;
  peak: number;
  range: number;
  centre: number;
  side: number;
}
export async function listen(file: string): Promise<Sound> {
  const log = await new Promise<string>((ok, no) => {
      const p = spawn(program(), ['-hide_banner', '-nostats', '-nostdin', '-i', file, '-vn', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], {
        stdio: ['ignore', 'ignore', 'pipe'],
        windowsHide: true,
      });
      let s = '';
      p.stderr.on('data', (b) => {
        s += b;
      });
      p.on('error', no);
      p.on('close', () => ok(s));
    }),
    g = (k: string) => Number(new RegExp(`${k}:\\s+(-?[\\d.]+)`).exec(log.slice(log.lastIndexOf('Summary')))?.[1] ?? -99);
  const raw = await ffmpeg(['-i', file, '-vn', '-ac', '2', '-ar', '16000', '-f', 'f32le', '-']),
    x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length - (raw.length % 8))),
    N = 1024,
    cen: number[] = [],
    re = new Float64Array(N),
    im = new Float64Array(N);
  let ms = 0,
    ss = 0;
  for (let i = 0; i < x.length; i += 2) {
    ms += (x[i]! + x[i + 1]!) ** 2;
    ss += (x[i]! - x[i + 1]!) ** 2;
  }
  for (let a = 0; a + N * 2 <= x.length; a += N * 4) {
    let e = 0;
    for (let i = 0; i < N; i++) {
      const v = (x[a + i * 2]! + x[a + i * 2 + 1]!) / 2;
      e += v * v;
      re[i] = v * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
      im[i] = 0;
    }
    if (e / N < 1e-7) continue;
    fft(re, im);
    let s = 0,
      t = 0;
    for (let i = 0; i <= N / 2; i++) {
      const m = Math.hypot(re[i]!, im[i]!);
      s += m;
      t += m * i * (16000 / N);
    }
    cen.push(t / (s + 1e-9));
  }
  return { loud: g('I'), peak: g('Peak'), range: g('LRA'), centre: Math.round(quantile(cen)), side: +Math.sqrt(ss / (ms + 1e-9)).toFixed(3) };
}
function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  for (let l = 2; l <= n; l <<= 1) {
    const a = (-2 * Math.PI) / l;
    for (let i = 0; i < n; i += l)
      for (let k = 0; k < l / 2; k++) {
        const c = Math.cos(a * k),
          s = Math.sin(a * k),
          p = i + k,
          q = p + l / 2,
          x = re[q]! * c - im[q]! * s,
          y = re[q]! * s + im[q]! * c;
        re[q] = re[p]! - x;
        im[q] = im[p]! - y;
        re[p]! += x;
        im[p]! += y;
      }
  }
}
export function judgeSound(s: Sound): Fault[] {
  const f: Fault[] = [];
  if (Math.abs(s.loud + 15) > 2) f.push(fault('sound', `${s.loud} LUFS`, 'Between -17 and -13'));
  // The mix is held at -1. Packing it for the film adds a few tenths, which nobody can hear.
  if (s.peak > -0.4) f.push(fault('sound', `The peak is ${s.peak} dB`, 'Under -1'));
  if (s.centre < 380) f.push(fault('sound', 'It is a drone: nearly everything is low', 'An instrument with a higher voice, and noises from the picture'));
  if (s.side < 0.02) f.push(fault('sound', 'It is mono', 'Instruments left and right'));
  return f;
}
