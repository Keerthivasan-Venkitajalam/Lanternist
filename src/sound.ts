// Music and noises, worked out from the same timeline as the picture. No samples: every sound is a formula.
import type { Cue, Film } from './film.ts';
import { wayOf } from './way.ts';

const RATE = 48000,
  TAU = Math.PI * 2;
export const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
type Wave = (t: number) => number;
export class Mix {
  readonly n: number;
  readonly dry: [Float32Array, Float32Array];
  readonly wet: Float32Array;
  private seed = 7;
  constructor(readonly seconds: number) {
    this.n = Math.round((seconds + 0.5) * RATE);
    this.dry = [new Float32Array(this.n), new Float32Array(this.n)];
    this.wet = new Float32Array(this.n);
  }
  noise = () => {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 1073741823.5 - 1;
  };
  /** Adds one sound: `wave(t)` for `long` seconds, between left (-1) and right (1), with a share for the room. */
  put(at: number, long: number, loud: number, wave: Wave, pan = 0, room = 0.25) {
    const a = Math.round(at * RATE),
      n = Math.min(Math.round(long * RATE), this.n - a),
      l = Math.cos(((pan + 1) * Math.PI) / 4) * loud,
      r = Math.sin(((pan + 1) * Math.PI) / 4) * loud;
    if (a < 0) return;
    for (let i = 0; i < n; i++) {
      const v = wave(i / RATE) * Math.min(1, i / 48, (n - i) / 480);
      this.dry[0][a + i]! += v * l;
      this.dry[1][a + i]! += v * r;
      this.wet[a + i]! += v * loud * room;
    }
  }
  /** The room everything is in: eight echoes that feed each other. Then a level, and a soft limit. */
  finish(): Buffer {
    const { n, dry, wet } = this,
      D = [1427, 1777, 2131, 2503, 2969, 3301, 3697, 4099].map((k) => new Float32Array(k)),
      at = D.map(() => 0),
      low = D.map(() => 0),
      L = new Float32Array(n),
      R = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      const o: number[] = [];
      for (let k = 0; k < 8; k++) {
        const v = D[k]![at[k]!]!;
        o.push(v);
        sum += v;
      }
      sum *= 0.25;
      for (let k = 0; k < 8; k++) {
        low[k]! += 0.42 * (o[k]! - sum - low[k]!);
        D[k]![at[k]!] = wet[i]! * 0.5 + low[k]! * 0.86;
        at[k] = (at[k]! + 1) % D[k]!.length;
      }
      L[i] = dry[0][i]! + (o[0]! - o[2]! + o[4]! - o[6]!) * 0.42;
      R[i] = dry[1][i]! + (o[1]! - o[3]! + o[5]! - o[7]!) * 0.42;
    }
    let peak = 1e-9;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]!), Math.abs(R[i]!));
    const g = 1.5 / peak,
      x = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const e = Math.min(1, (n - i) / (0.8 * RATE));
      x[i * 2] = Math.tanh(L[i]! * g) * 0.9 * e;
      x[i * 2 + 1] = Math.tanh(R[i]! * g) * 0.9 * e;
    }
    return wav(x, 2);
  }
}
export function wav(x: Float32Array, channels: number, rate = RATE): Buffer {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + x.length * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(channels, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * channels * 2, 28);
  b.writeUInt16LE(channels * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i]!)) * 32767), 44 + i * 2);
  return b;
}

// ---- instruments: (mix, second, midi note, seconds, loudness, left or right)
type Play = (m: Mix, at: number, note: number, long: number, loud: number, pan: number) => void;
const partials =
  (list: [number, number, number][], strike = 0): Play =>
  (m, at, note, long, loud, pan) => {
    const f = hz(note);
    m.put(
      at,
      Math.max(long, 0.5) + 1.4,
      loud,
      (t) => {
        let v = 0;
        for (const [k, a, d] of list) v += a * Math.sin(TAU * f * k * t) * Math.exp(-t * d);
        return v + (strike ? strike * m.noise() * Math.exp(-t * 180) : 0);
      },
      pan,
      0.45,
    );
  };
export const INSTRUMENTS: Record<string, { play: Play; range: [number, number]; says: string }> = {
  glass: {
    range: [72, 96],
    says: 'clear, exact, cold',
    play: (m, at, n, _l, v, p) => {
      const f = hz(n),
        e = Math.max(1.6, 5 - n / 24);
      m.put(
        at,
        2.6,
        v * 1.1,
        (t) =>
          Math.exp(-t * e) * Math.sin(TAU * f * t + 1.1 * Math.exp(-t * 9) * Math.sin(TAU * f * 4 * t)) +
          0.22 * Math.exp(-t * 14) * Math.sin(TAU * f * 6.2 * t),
        p,
        0.55,
      );
    },
  },
  felt: {
    range: [48, 79],
    says: 'soft piano, human, thoughtful',
    play: (m, at, n, l, v, p) => {
      const f = hz(n);
      m.put(
        at,
        Math.max(1.2, l + 0.8),
        v * 1.3,
        (t) => {
          let s = 0;
          for (let k = 1; k < 7; k++) s += (Math.sin(TAU * f * k * Math.sqrt(1 + 0.0004 * k * k) * t) * Math.exp(-t * (1.5 + k * 1.3))) / k ** 1.7;
          return s * (1 - Math.exp(-t * 260));
        },
        p,
        0.35,
      );
    },
  },
  pluck: {
    range: [43, 76],
    says: 'plucked string, curious, on its way',
    play: (m, at, n, _l, v, p) => {
      const len = Math.round(RATE / hz(n)),
        q = new Float32Array(len);
      let y = 0;
      for (let i = 0; i < len; i++) {
        y += 0.35 * (m.noise() - y);
        q[i] = y;
      }
      let i = 0;
      m.put(
        at,
        1.4,
        v * 2.6,
        () => {
          const j = (i + 1) % len,
            s = q[i]!;
          q[i] = 0.995 * (0.55 * q[i]! + 0.45 * q[j]!);
          i = j;
          return s * 2;
        },
        p,
        0.25,
      );
    },
  },
  reed: {
    range: [50, 74],
    says: 'low reed, dry, a little stubborn',
    play: (m, at, n, l, v, p) => {
      const f = hz(n);
      let ph = 0;
      m.put(
        at,
        l + 0.12,
        v * 0.8,
        (t) => {
          ph += (TAU * f * (1 + 0.004 * Math.sin(TAU * 5.2 * t) * Math.min(1, t * 2))) / RATE;
          return Math.min(1, t * 14) * Math.min(1, (l + 0.1 - t) * 12) * (Math.sin(ph) + 0.42 * Math.sin(3 * ph) + 0.16 * Math.sin(5 * ph) + 0.03 * m.noise());
        },
        p,
        0.4,
      );
    },
  },
  marimba: {
    range: [48, 84],
    says: 'wooden bars, busy, friendly',
    play: partials(
      [
        [1, 1, 5],
        [3.93, 0.35, 14],
        [9.2, 0.12, 30],
      ],
      0.25,
    ),
  },
  musicbox: {
    range: [72, 98],
    says: 'small, wound up, a memory',
    play: partials(
      [
        [1, 0.8, 3],
        [2.98, 0.3, 6],
        [5.9, 0.16, 12],
        [8.8, 0.07, 18],
      ],
      0.1,
    ),
  },
  rhodes: {
    range: [45, 76],
    says: '1970s electric piano, relaxed',
    play: (m, at, n, l, v, p) => {
      const f = hz(n);
      m.put(
        at,
        Math.max(1, l + 0.6),
        v * 1.1,
        (t) =>
          Math.exp(-t * 1.7) * (1 + 0.12 * Math.sin(TAU * 5.1 * t)) * Math.sin(TAU * f * t + (1.4 * Math.exp(-t * 4) + 0.2) * Math.sin(TAU * f * t)) +
          0.13 * Math.exp(-t * 20) * Math.sin(TAU * f * 14 * t),
        p,
        0.3,
      );
    },
  },
  flute: {
    range: [65, 89],
    says: 'breathy, open air',
    play: (m, at, n, l, v, p) => {
      const f = hz(n);
      let ph = 0,
        br = 0;
      m.put(
        at,
        l + 0.15,
        v * 0.9,
        (t) => {
          ph += (TAU * f * (1 + 0.005 * Math.sin(TAU * 5 * t) * Math.min(1, t * 1.6))) / RATE;
          br += 0.2 * (m.noise() - br);
          return Math.min(1, t * 11) * Math.min(1, (l + 0.12 - t) * 9) * (Math.sin(ph) + 0.18 * Math.sin(2 * ph) + 0.05 * Math.sin(3 * ph) + 0.22 * br);
        },
        p,
        0.5,
      );
    },
  },
  strings: {
    range: [48, 76],
    says: 'slow bowed chord, wide, serious',
    play: (m, at, n, l, v, p) => {
      for (const d of [-0.08, 0, 0.09]) {
        const f = hz(n + d);
        m.put(
          at,
          l + 0.7,
          v * 0.4,
          (t) => {
            const e = Math.min(1, t / 0.5) * Math.min(1, (l + 0.7 - t) / 0.6);
            let s = 0;
            for (let k = 1; k < 8; k++) s += Math.sin(TAU * f * k * t + k * d * 40) / k ** 1.5;
            return s * e;
          },
          p + d * 6,
          0.55,
        );
      }
    },
  },
  organ: {
    range: [48, 79],
    says: 'small pipe organ, a hall, a ceremony',
    play: (m, at, n, l, v, p) => {
      const f = hz(n);
      m.put(
        at,
        l + 0.1,
        v * 0.55,
        (t) =>
          Math.min(1, t * 30) *
          Math.min(1, (l + 0.08 - t) * 20) *
          (Math.sin(TAU * f * t) +
            0.6 * Math.sin(TAU * 2 * f * t) +
            0.35 * Math.sin(TAU * 3 * f * t) +
            0.2 * Math.sin(TAU * 4 * f * t) +
            (t < 0.03 ? 0.3 * m.noise() : 0)),
        p,
        0.6,
      );
    },
  },
  bells: {
    range: [60, 84],
    says: 'tubular bells, distance, a town',
    play: partials(
      [
        [0.5, 0.35, 0.8],
        [1, 0.8, 1.2],
        [1.19, 0.4, 1.6],
        [1.56, 0.3, 2.2],
        [2, 0.35, 2.6],
        [2.66, 0.18, 4],
      ],
      0.05,
    ),
  },
  kalimba: {
    range: [60, 88],
    says: 'thumb piano, small hands at work',
    play: partials(
      [
        [1, 1, 4.5],
        [5.4, 0.18, 16],
        [6.8, 0.1, 24],
      ],
      0.18,
    ),
  },
  square: {
    range: [48, 84],
    says: 'old game machine, honest and cheap',
    play: (m, at, n, l, v, p) => {
      const f = hz(n);
      m.put(
        at,
        l + 0.05,
        v * 0.42,
        (t) => {
          let s = 0;
          for (let k = 1; k < 10; k += 2) s += Math.sin(TAU * f * k * t) / k;
          return s * Math.exp(-t * 2.2) * Math.min(1, (l + 0.05 - t) * 40);
        },
        p,
        0.15,
      );
    },
  },
};
const pad = (m: Mix, at: number, notes: number[], long: number, loud: number) => {
  for (const [i, n] of notes.entries())
    for (const d of [-0.07, 0.07]) {
      const f = hz(n + d);
      m.put(
        at,
        long + 0.8,
        loud,
        (t) =>
          Math.min(1, t / 0.9) *
          Math.min(1, (long + 0.8 - t) / 0.8) *
          (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t + 0.6 * Math.sin(t * 1.3)) + 0.1 * Math.sin(TAU * 3 * f * t)),
        d * 9 * (i % 2 ? 1 : -1),
        0.5,
      );
    }
};
const bass = (m: Mix, at: number, n: number, long: number, loud: number) => {
  const f = hz(n);
  m.put(
    at,
    long,
    loud,
    (t) => Math.min(1, t * 30) * Math.exp(-t * 0.9) * (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * 2 * f * t) + 0.1 * Math.sin(TAU * 3 * f * t)),
    0,
    0.08,
  );
};

// ---- noises: things that happen in the picture
type Noise = (m: Mix, at: number, c: Required<Pick<Cue, 'loud' | 'pan'>> & { pitch: number; long: number }) => void;
const hit =
  (ring: [number, number, number][], dust: number, dull: number, long = 0.5): Noise =>
  (m, at, c) => {
    // Nobody hits a thing twice in the same way. Force also wakes the bright part of the ring.
    const own = ring.map(
        ([f, a, d]) =>
          [f * (1 + 0.015 * m.noise()), a * 10 ** (m.noise() / 10) * (f > 1500 ? 0.55 + 0.45 * Math.min(1.4, c.loud) : 1), d * (1 + 0.15 * m.noise())] as const,
      ),
      grit = dust * (0.85 + 0.15 * m.noise());
    m.put(
      at,
      long,
      0.2 * c.loud,
      (t) => {
        let v = grit * m.noise() * Math.exp(-t * dull);
        for (const [f, a, d] of own) v += a * Math.sin(TAU * f * c.pitch * t) * Math.exp(-t * d);
        return v;
      },
      c.pan,
      0.4,
    );
  };
const air =
  (g0: number, g1: number, loud: number): Noise =>
  (m, at, c) => {
    let x = 0,
      y = 0;
    m.put(
      at,
      c.long,
      loud * c.loud,
      (t) => {
        const k = t / c.long;
        x += (g0 + (g1 - g0) * k) * c.pitch * (m.noise() - x);
        y += 0.03 * (x - y);
        return (x - y) * Math.sin(Math.PI * k) ** 1.5 * 1.9;
      },
      c.pan,
      0.4,
    );
  };
export const NOISES: Record<string, { make: Noise; long: number; says: string }> = {
  clack: {
    long: 0.2,
    says: 'a hard thing meets another',
    make: hit(
      [
        [900, 1, 75],
        [2440, 0.4, 110],
      ],
      0.6,
      260,
    ),
  },
  tick: { long: 0.05, says: 'a clock, a counter, a small step', make: hit([[2100, 0.6, 260]], 0.9, 420, 0.05) },
  thud: {
    long: 0.6,
    says: 'something heavy is put down',
    make: hit(
      [
        [72, 1.4, 14],
        [140, 0.5, 26],
      ],
      0.35,
      90,
    ),
  },
  boom: {
    long: 1.6,
    says: 'a very large thing, or a big moment',
    make: (m, at, c) => m.put(at, 1.6, 0.32 * c.loud, (t) => Math.exp(-t * 3.4) * Math.sin(TAU * 48 * c.pitch * t * (1 + 0.5 * Math.exp(-t * 18))), c.pan, 0.5),
  },
  wood: {
    long: 0.3,
    says: 'a wooden knock, a drawer that shuts',
    make: hit(
      [
        [310, 1, 40],
        [780, 0.5, 60],
        [1290, 0.25, 90],
      ],
      0.4,
      190,
    ),
  },
  metal: {
    long: 1.4,
    says: 'a plate, a tool, a gate',
    make: hit(
      [
        [523, 0.4, 5],
        [1187, 0.5, 6],
        [1911, 0.35, 8],
        [2933, 0.2, 11],
        [4310, 0.12, 15],
      ],
      0.5,
      200,
      1.4,
    ),
  },
  coin: {
    long: 1,
    says: 'a coin, a key, a small bright thing',
    make: hit(
      [
        [3120, 0.5, 7],
        [4870, 0.4, 9],
        [7350, 0.2, 13],
      ],
      0.2,
      300,
      1,
    ),
  },
  paper: {
    long: 0.35,
    says: 'a sheet slides or is laid down',
    make: (m, at, c) => {
      let y = 0;
      m.put(
        at,
        c.long,
        0.26 * c.loud,
        (t) => {
          const k = t / c.long,
            v = m.noise();
          y += 0.5 * (v - y);
          return (v - y) * Math.sin(Math.PI * k ** 0.6) ** 2 * (0.6 + 0.4 * Math.sin(t * 190));
        },
        c.pan,
        0.2,
      );
    },
  },
  stamp: {
    long: 0.4,
    says: 'a rubber stamp',
    make: hit(
      [
        [95, 1.3, 24],
        [210, 0.6, 40],
      ],
      0.9,
      150,
    ),
  },
  page: {
    long: 0.5,
    says: 'a page is turned',
    make: (m, at, c) => {
      NOISES.paper!.make(m, at, { ...c, long: 0.28 });
      NOISES.paper!.make(m, at + 0.2, { ...c, long: 0.2, loud: c.loud * 0.7 });
    },
  },
  switch: {
    long: 0.15,
    says: 'a lamp switch',
    make: (m, at, c) => {
      hit(
        [
          [1500, 0.8, 90],
          [3100, 0.4, 130],
        ],
        0.7,
        320,
      )(m, at, c);
      hit([[1100, 0.5, 110]], 0.5, 340)(m, at + 0.05, c);
    },
  },
  key: {
    long: 0.1,
    says: 'one key of a keyboard',
    make: hit(
      [
        [420, 0.7, 90],
        [1650, 0.3, 160],
      ],
      0.8,
      300,
      0.12,
    ),
  },
  drop: {
    long: 0.3,
    says: 'a drop of water, a bubble',
    make: (m, at, c) => m.put(at, 0.25, 0.2 * c.loud, (t) => Math.exp(-t * 20) * Math.sin(TAU * 620 * c.pitch * t * (1 + t * 5)), c.pan, 0.6),
  },
  whoosh: { long: 1.2, says: 'something large passes, the camera travels', make: air(0.05, 0.4, 0.09) },
  wind: { long: 4, says: 'open air, a tall place', make: air(0.03, 0.08, 0.14) },
  motor: {
    long: 1.5,
    says: 'a machine runs',
    make: (m, at, c) => {
      let p = 0;
      m.put(
        at,
        c.long,
        0.05 * c.loud,
        (t) => {
          const k = t / c.long;
          p += (c.pitch * (90 + 50 * Math.sin(Math.PI * k))) / RATE;
          return Math.sin(Math.PI * k) ** 0.5 * (Math.sin(TAU * p) + 0.5 * Math.sin(TAU * p * 3) + 0.25 * Math.sin(TAU * p * 7.02) + 0.12 * m.noise());
        },
        c.pan,
        0.4,
      );
    },
  },
  hum: {
    long: 3,
    says: 'a tube, a fridge, a current',
    make: (m, at, c) =>
      m.put(
        at,
        c.long,
        0.04 * c.loud,
        (t) => Math.min(1, t * 2, (c.long - t) * 2) * (Math.sin(TAU * 100 * c.pitch * t) + 0.6 * Math.sin(TAU * 200 * c.pitch * t) + 0.25 * m.noise()),
        c.pan,
        0.2,
      ),
  },
  spark: {
    long: 0.4,
    says: 'a short circuit, a match',
    make: (m, at, c) =>
      m.put(
        at,
        c.long,
        0.2 * c.loud,
        (t) => (Math.abs(m.noise()) > 0.985 - 0.03 * Math.exp(-t * 6) ? m.noise() * 2 : 0.05 * m.noise()) * Math.exp(-t * 5),
        c.pan,
        0.3,
      ),
  },
  scratch: {
    long: 0.4,
    says: 'a pencil on paper',
    make: (m, at, c) => {
      let y = 0;
      m.put(
        at,
        c.long,
        0.22 * c.loud,
        (t) => {
          const v = m.noise();
          y += 0.35 * (v - y);
          return (v - y) * (0.4 + 0.6 * Math.abs(Math.sin(t * 23))) * Math.min(1, t * 30, (c.long - t) * 20);
        },
        c.pan,
        0.1,
      );
    },
  },
  chime: {
    long: 2,
    says: 'it worked, it is found; always in tune with the music',
    make: (m, at, c) => INSTRUMENTS.glass!.play(m, at, 69 + 12 * Math.log2(c.pitch), 1, 0.09 * c.loud, c.pan),
  },
  bell: {
    long: 4,
    says: 'a large bell, an hour that strikes',
    make: hit(
      [
        [196, 1, 0.9],
        [98, 0.7, 0.7],
        [233, 0.35, 1.6],
        [392, 0.5, 1.8],
        [541, 0.25, 3],
        [1058, 0.12, 6],
      ],
      0.12,
      160,
      4,
    ),
  },
  ring: {
    long: 1.8,
    says: 'a wheel or a glass that is struck and is good',
    make: hit(
      [
        [440, 1, 2.4],
        [1214, 0.6, 4],
        [2376, 0.35, 7],
        [3929, 0.2, 12],
      ],
      0.35,
      180,
      1.8,
    ),
  },
  whistle: {
    long: 1.1,
    says: 'a steam whistle, two calls',
    make: (m, at, c) => {
      for (const [from, long] of [
        [0, 0.4],
        [0.55, 0.9],
      ] as const)
        for (const n of [76, 79, 83, 86]) {
          let p = 0;
          m.put(
            at + from,
            long,
            0.022 * c.loud,
            (t) => {
              p += (TAU * hz(n) * c.pitch * (1 + 0.012 * Math.min(1, t * 6) - 0.12 * Math.max(0, t - long + 0.25))) / RATE;
              return Math.min(1, t * 14) * Math.min(1, (long - t) * 9) * (Math.sin(p) + 0.12 * m.noise());
            },
            c.pan,
            0.7,
          );
        }
    },
  },
  horn: {
    long: 1.8,
    says: 'the horn of a ship, low and long',
    make: (m, at, c) => {
      for (const [f, a] of [
        [98, 1],
        [123.5, 0.6],
        [196, 0.35],
      ] as const)
        m.put(
          at,
          1.8,
          0.075 * a * c.loud,
          (t) => {
            const k = Math.min(1, t * 5) * Math.min(1, (1.8 - t) * 3);
            let v = 0;
            for (let h = 1; h < 7; h++) v += Math.sin(TAU * f * h * c.pitch * t) / h ** (1.9 - 0.5 * k);
            return v * k;
          },
          c.pan,
          0.7,
        );
    },
  },
  chuff: {
    long: 0.3,
    says: 'one stroke of a steam engine',
    make: (m, at, c) => {
      let x = 0;
      m.put(
        at,
        0.28,
        0.1 * c.loud,
        (t) => {
          x += 0.22 * c.pitch * (m.noise() - x);
          return x * 3 * Math.exp(-t * 13) * Math.min(1, t * 60);
        },
        c.pan,
        0.35,
      );
    },
  },
  waves: {
    long: 4,
    says: 'the sea against a wall',
    make: (m, at, c) => {
      let x = 0,
        y = 0;
      m.put(
        at,
        c.long,
        0.1 * c.loud,
        (t) => {
          const k = t / c.long;
          x += (0.04 + 0.08 * Math.sin(Math.PI * ((t * 0.45) % 1)) ** 2) * (m.noise() - x);
          y += 0.01 * (x - y);
          return (x - y) * 3 * Math.min(1, k * 5, (1 - k) * 4) * (0.35 + 0.65 * Math.sin(Math.PI * ((t * 0.45) % 1)) ** 2);
        },
        c.pan,
        0.35,
      );
    },
  },
  burst: {
    long: 1.8,
    says: 'a firework opens in the sky',
    make: (m, at, c) => {
      m.put(
        at,
        0.5,
        0.24 * c.loud,
        (t) => Math.exp(-t * 11) * Math.sin(TAU * 52 * t * (1 + 0.6 * Math.exp(-t * 30))) + 0.25 * m.noise() * Math.exp(-t * 60),
        c.pan,
        0.6,
      );
      let x = 0;
      m.put(
        at + 0.05,
        1.6,
        0.08 * c.loud,
        (t) => {
          x += 0.6 * (m.noise() - x);
          return (m.noise() > 0.965 ? 1.7 : 0.12) * x * Math.exp(-t * 2.6);
        },
        c.pan,
        0.8,
      );
    },
  },
  wrong: {
    long: 0.5,
    says: 'it did not work; a low dull note',
    make: hit(
      [
        [116, 1, 8],
        [123, 0.9, 8],
        [233, 0.3, 12],
      ],
      0.1,
      100,
      0.7,
    ),
  },
};

// ---- the composer
const STEPS: Record<string, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
};
export const MODES = Object.keys(STEPS);
export const ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export interface Part {
  play: string[];
  energy: 0 | 1 | 2 | 3;
  chords?: number[];
  /** Only for the music "theme": it plays half a tone beside the others. */
  off?: boolean;
}
export interface Score {
  chords: number[];
  scenes: Record<string, Part>;
}
/** Tunes of eight half bars for the music "theme": the step of the chord, and [beat, step of the scale, length in beats]. A long note is short-long, as in a dance. */
const S = 2 / 3;
export const THEMES: [number, [number, number, number][]][][] = [
  [
    [
      1,
      [
        [0, 0, S],
        [S, 2, 1 - S],
        [1, 4, 1],
      ],
    ],
    [
      1,
      [
        [0, 7, S],
        [S, 4, 1 - S],
        [1, 2, 1],
      ],
    ],
    [
      4,
      [
        [0, 3, S],
        [S, 5, 1 - S],
        [1, 7, 1],
      ],
    ],
    [
      4,
      [
        [0, 8, S],
        [S, 7, 1 - S],
        [1, 5, 1],
      ],
    ],
    [
      1,
      [
        [0, 4, 1],
        [1, 2, S],
        [1 + S, 1, 1 - S],
      ],
    ],
    [
      6,
      [
        [0, 0, S],
        [S, 2, 1 - S],
        [1, 5, 1],
      ],
    ],
    [
      5,
      [
        [0, 4, S],
        [S, 3, 1 - S],
        [1, 1, 1],
      ],
    ],
    [1, [[0, 0, 1.8]]],
  ],
  [
    [
      1,
      [
        [0, 4, 1],
        [1, 4, S],
        [1 + S, 5, 1 - S],
      ],
    ],
    [
      6,
      [
        [0, 7, 1],
        [1, 5, 1],
      ],
    ],
    [
      4,
      [
        [0, 5, S],
        [S, 3, 1 - S],
        [1, 0, 1],
      ],
    ],
    [5, [[0, 1, 1.8]]],
    [
      1,
      [
        [0, 2, 1],
        [1, 2, S],
        [1 + S, 3, 1 - S],
      ],
    ],
    [
      6,
      [
        [0, 5, 1],
        [1, 4, 1],
      ],
    ],
    [
      2,
      [
        [0, 3, S],
        [S, 1, 1 - S],
        [1, 3, 1],
      ],
    ],
    [
      5,
      [
        [0, 4, 1],
        [1, 1, 0.8],
      ],
    ],
  ],
  [
    [
      1,
      [
        [0, 7, 1.5],
        [1.5, 6, 0.5],
      ],
    ],
    [
      3,
      [
        [0, 4, 1],
        [1, 6, 1],
      ],
    ],
    [
      6,
      [
        [0, 5, 1.5],
        [1.5, 4, 0.5],
      ],
    ],
    [4, [[0, 3, 1.8]]],
    [
      2,
      [
        [0, 1, 0.5],
        [0.5, 3, 0.5],
        [1, 5, 1],
      ],
    ],
    [
      5,
      [
        [0, 4, 1.5],
        [1.5, 3, 0.5],
      ],
    ],
    [
      1,
      [
        [0, 2, 0.5],
        [0.5, 4, 0.5],
        [1, 7, 1],
      ],
    ],
    [
      5,
      [
        [0, 6, 1],
        [1, 4, 0.8],
      ],
    ],
  ],
  [
    [
      1,
      [
        [0, 0, 0.5],
        [0.5, 0, 0.5],
        [1, 2, 0.5],
        [1.5, 4, 0.5],
      ],
    ],
    [
      1,
      [
        [0, 4, 1],
        [1, 2, 1],
      ],
    ],
    [
      4,
      [
        [0, 3, 0.5],
        [0.5, 3, 0.5],
        [1, 5, 0.5],
        [1.5, 7, 0.5],
      ],
    ],
    [
      1,
      [
        [0, 7, 1],
        [1, 4, 1],
      ],
    ],
    [
      6,
      [
        [0, 9, 0.5],
        [0.5, 7, 0.5],
        [1, 5, 1],
      ],
    ],
    [
      4,
      [
        [0, 7, 0.5],
        [0.5, 5, 0.5],
        [1, 3, 1],
      ],
    ],
    [
      5,
      [
        [0, 4, 0.5],
        [0.5, 3, 0.5],
        [1, 1, 1],
      ],
    ],
    [1, [[0, 0, 1.8]]],
  ],
  [
    [
      1,
      [
        [0, 2, S],
        [S, 4, 1 - S],
        [1, 7, S],
        [1 + S, 6, 1 - S],
      ],
    ],
    [
      6,
      [
        [0, 5, 1],
        [1, 2, 1],
      ],
    ],
    [
      2,
      [
        [0, 3, S],
        [S, 5, 1 - S],
        [1, 8, S],
        [1 + S, 7, 1 - S],
      ],
    ],
    [
      5,
      [
        [0, 6, 1],
        [1, 4, 1],
      ],
    ],
    [
      3,
      [
        [0, 4, S],
        [S, 6, 1 - S],
        [1, 9, 1],
      ],
    ],
    [
      6,
      [
        [0, 7, S],
        [S, 5, 1 - S],
        [1, 2, 1],
      ],
    ],
    [
      4,
      [
        [0, 3, S],
        [S, 5, 1 - S],
        [1, 3, 1],
      ],
    ],
    [
      5,
      [
        [0, 4, 1],
        [1, 1, 0.8],
      ],
    ],
  ],
];
const themeOf = (title: string) => {
  let seed = 0;
  for (const c of title) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  return THEMES[(Math.imul(seed, 2654435761) >>> 9) % THEMES.length]!;
};
/** Which half bar of the tune is heard: from the beginning of the scene on, and the last one always leads out of it. */
const halfOf = (i: number, n: number) => (i === n - 1 && n > 2 ? 7 : i % 8);
/** Which chord (its notes) is heard at a second. */
export function harmony(film: Film, score: Score) {
  const look = film.look,
    script = film.script,
    beat = 60 / script.bpm,
    root = ROOTS.indexOf(look.key.root),
    scale = STEPS[look.key.mode] ?? STEPS.minor!,
    degree = (d: number, base = 48) => base + root - (root > 6 ? 12 : 0) + 12 * Math.floor(d / 7) + scale[((d % 7) + 7) % 7]!;
  const scenes = film.scenes(script),
    theme = wayOf(look.way).music === 'theme' ? themeOf(script.title) : null;
  return {
    beat,
    degree,
    at: (t: number) => {
      const s = scenes.findLast((x) => t >= x.start - 1e-6) ?? scenes[0]!,
        list = score.scenes[s.id]?.chords ?? score.chords,
        bar = Math.floor((t - s.start + 1e-6) / (beat * 4)),
        d = (theme ? theme[halfOf(Math.floor((t - s.start + 1e-6) / (beat * 2)), Math.round(s.beats / 2))]![0] : (list[bar % list.length] ?? 1)) - 1;
      return { d, bar, scene: s, notes: [0, 2, 4, 7].map((k) => degree(d + k)) };
    },
  };
}
/** One tune for the whole film. Every scene gives it to another instrument, and at the end all of them play it. */
function themed(m: Mix, film: Film, score: Score, scenes: ReturnType<Film['scenes']>, h: ReturnType<typeof harmony>) {
  const theme = themeOf(film.script.title),
    { beat, degree } = h,
    chop = (t: number, notes: number[], loud: number) => {
      for (const [i, n] of notes.entries()) {
        const f = hz(n);
        m.put(
          t + i * 0.004,
          0.22,
          loud,
          (x) => Math.exp(-x * 17) * (Math.sin(TAU * f * x) + 0.45 * Math.sin(TAU * 2 * f * x) + 0.2 * Math.sin(TAU * 3 * f * x)),
          -0.25 + i * 0.2,
          0.2,
        );
      }
    },
    brush = (t: number, loud: number, long: number) => {
      let y = 0;
      m.put(
        t,
        long,
        loud,
        (x) => {
          const v = m.noise();
          y += 0.35 * (v - y);
          return (v - y) * Math.exp((-x * 3.2) / long) * Math.min(1, x * 90);
        },
        0.25,
        0.15,
      );
    },
    near = (n: number, a: number, b: number) => {
      while (n < a) n += 12;
      while (n > b) n -= 12;
      return n;
    };
  scenes.forEach((s, k) => {
    const part = score.scenes[s.id] ?? { play: [], energy: 1 as const },
      e = part.energy,
      n = Math.max(1, Math.round(s.beats / 2)),
      end = k === scenes.length - 1;
    if (!e) return;
    // The last picture stays; the music comes to rest under it instead of going on.
    const stop = end ? Math.max(1, n - 3) : n;
    for (let i = 0; i < stop; i++) {
      const t = s.start + i * beat * 2,
        [c, notes] = theme[halfOf(i, end ? stop : n)]!,
        root = near(degree(c - 1, 36), 31, 43),
        // The voices of the chord stay close together, whatever the chord is.
        chord = [0, 2, 4].map((q) => near(degree(c - 1 + q, 48), 55, 66));
      bass(m, t, root, beat * 0.9, 0.1 + 0.02 * e);
      if (e > 1 || i % 2) bass(m, t + beat, near(degree(c + 3, 36), 31, 45), beat * 0.8, 0.07 + 0.02 * e);
      if (e > 1) {
        chop(t, chord, 0.018 * e * 0.5);
        chop(t + beat, chord, 0.019 * e);
      }
      if (e > 1) brush(t + beat, 0.012 * e, 0.12);
      if (e > 2) {
        brush(t, 0.014, 0.28);
        brush(t + beat * (1 + S), 0.016, 0.07);
      }
      part.play.forEach((name, j) => {
        const ins = INSTRUMENTS[name];
        if (!ins) return;
        const pan = part.play.length === 1 ? 0.08 : -0.5 + j / (part.play.length - 1),
          loud = 0.1 / part.play.length ** 0.6;
        for (const [b, d, long] of notes) {
          // The first plays the tune, the second a third below, the third an octave higher and only the long notes.
          if (j === 2 && long < 0.9) continue;
          const note = near(degree(j === 1 ? d - 2 : d, 60), Math.max(ins.range[0], j === 2 ? 72 : 57), Math.min(ins.range[1], 88)) + (part.off ? 1 : 0);
          ins.play(m, t + b * beat + 0.004 + 0.004 * m.noise() + j * 0.006, note, long * beat * 0.94, loud * (j ? 0.7 : 1) * (b ? 0.85 : 1), pan);
        }
      });
    }
    if (end) {
      const t = s.start + stop * beat * 2,
        rest = s.start + s.seconds - t,
        last = [0, 2, 4, 7].map((q) => near(degree(q, 60), 57, 84));
      bass(m, t, near(degree(0, 36), 31, 43), Math.min(3, rest), 0.2);
      pad(m, t, last.slice(0, 3), rest, 0.016);
      last.forEach((q, i) => {
        const I = INSTRUMENTS[part.play[i % Math.max(1, part.play.length)] ?? 'felt']!;
        I.play(m, t + i * 0.07, near(q, ...I.range), Math.min(2.6, rest), 0.05, -0.3 + i * 0.2);
      });
    }
  });
}
/** Writes the music and every noise of the film. `only: 'cues'` leaves the music out. */
export function compose(film: Film, only?: 'cues' | 'music'): Buffer {
  const script = film.script,
    scenes = film.scenes(script),
    long = film.length(script),
    m = new Mix(long),
    score = film.read<Score>('score.json'),
    h = harmony(film, score),
    { beat, degree } = h;
  let seed = 0;
  for (const c of script.title) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const pick = (i: number, n: number) => (Math.imul(seed ^ (i * 2654435761), 1597334677) >>> 8) % n;
  // One short tune, made from the title. Every instrument plays it in its own way, so the film has a theme.
  const tune = [0, 1 + pick(1, 2), 2 + pick(2, 3), [1, 2, 4][pick(3, 3)]!],
    rhythm = [
      [0, 1.5, 2, 3],
      [0, 1, 1.5, 3],
      [0, 0.5, 2, 2.5],
      [0, 1, 2, 3.5],
    ][pick(4, 4)]!;
  const form = wayOf(film.look.way).music;
  // A chord goes to the next one by the shortest way, instead of jumping there in one piece.
  let hands: number[] = [];
  const near = (notes: number[]) => {
    hands = notes.map((n, i) => {
      const aim = hands[i] ?? 62 + i * 4;
      return n + 12 * Math.round((aim - n) / 12);
    });
    return hands;
  };
  const drift = new Map<string, number>();
  /** People are a few thousandths early or late, and stay so for a while. */
  const human = (name: string, i: number) => {
    const v = 0.85 * (drift.get(name) ?? 0) + 0.0028 * m.noise();
    drift.set(name, v);
    return v + 0.006 + (i ? 0.007 : 0);
  };
  if (only !== 'cues' && form === 'theme') themed(m, film, score, scenes, h);
  let step = 0;
  if (only !== 'cues' && form !== 'theme')
    for (const s of scenes) {
      const part = score.scenes[s.id] ?? { play: [], energy: 1 as const },
        bars = Math.max(1, Math.ceil(s.beats / 4 - 1e-6)),
        e = part.energy;
      if (!e) continue;
      if (form === 'drone') {
        const low = [degree(0, 36), degree(4, 36), ...(e > 1 ? [degree(0, 48)] : [])];
        pad(m, s.start, low, s.seconds, 0.02 + 0.004 * e);
      }
      for (let b = 0; b < bars; b++) {
        const t = s.start + b * beat * 4,
          left = s.start + s.seconds - t,
          c = h.at(t + 1e-4),
          len = Math.min(4 * beat, left),
          // Four bars are one breath: it rises to the third and comes down.
          swell = [0.72, 0.88, 1.08, 0.78][b % 4]!;
        if (form === 'song') pad(m, t, near(c.notes.slice(0, 3)), len, 0.011 + 0.004 * e);
        if (e > 1 && form !== 'drone' && form !== 'machine') bass(m, t, c.notes[0]! - 12, len * 0.95, 0.09 + 0.02 * e);
        if (e > 2 && (form === 'song' || form === 'answer')) bass(m, t + beat * 2.5, c.notes[0]! - 12, beat, 0.08);
        part.play.forEach((name, i) => {
          const ins = INSTRUMENTS[name]!,
            loud = (0.075 / Math.sqrt(part.play.length)) * (0.8 + 0.12 * e) * swell,
            pan = part.play.length === 1 ? 0.1 : -0.45 + (0.9 * i) / (part.play.length - 1),
            inRange = (n: number) => {
              while (n < ins.range[0]) n += 12;
              while (n > ins.range[1]) n -= 12;
              return n;
            };
          const put = (when: number, d: number, dur: number, k = 1) => {
            if (when >= 0 && when < len - 0.05) ins.play(m, t + when + human(name, i), inRange(degree(c.d + d, 60)), Math.min(dur, len - when), loud * k, pan);
          };
          const theme = (shift: number, turn: (d: number, j: number) => number, k = 1, slow = 1) => {
            for (const [j, q] of rhythm.entries())
              put((q * slow + shift) * beat, turn(tune[j]!, j), beat * slow * ((rhythm[j + 1] ?? 4) - q) * 0.9, k * (j ? 0.75 : 1));
          };
          const phrase = (b + i) % 4;
          if (form === 'pulse') {
            // The same note, on and on. It gets denser, and what happens above it changes.
            if (i === 0) for (let j = 0; j < (e > 2 ? 16 : 8); j++) put(j * beat * (e > 2 ? 0.25 : 0.5), 0, beat * 0.3, j % 4 ? 0.5 : 0.85);
            else if (b % 2 === (i - 1) % 2) put(beat * (i % 2 ? 0 : 1), [4, 2, 6, 1][(b + i) % 4]!, beat * 3.4, 0.9);
          } else if (form === 'canon') {
            if (b >= i || bars < 2) theme(i * 2, (d, j) => (b % 4 === 3 ? tune[3 - j]! : d) + (i > 1 ? 2 : 0), i ? 0.8 : 1);
          } else if (form === 'answer') {
            const mine = part.play.length === 1 ? 0 : b % part.play.length;
            if (mine === i) theme(0, (d, j) => (i % 2 ? 4 - tune[3 - j]! + 2 : b % 4 === 2 ? d + 2 : d));
            else if (e > 2) put(beat * 3, 0, beat, 0.35);
          } else if (form === 'machine') {
            const long = [5, 7, 3, 4][i % 4]!,
              at = [0, 4, 2, 7, 4, 1, 5];
            for (let j = 0; j < 8; j++) {
              const q = (step + b * 8 + j) % long;
              if (q === 0 || q === 2 || (e > 1 && q === 3) || (e > 2 && q === 5)) put(j * beat * 0.5, at[q]!, beat * 0.4, q ? 0.6 : 1);
            }
          } else if (form === 'drone') {
            if ((b + i * 2) % (e > 1 ? 2 : 4) === 0) theme(0, (d) => d + (b % 8 === 4 ? 1 : 0), 1, 1.8);
          } else if (i === 0) {
            if (phrase < 3 || e > 1) theme(0, (d, j) => (phrase === 1 ? d + 1 : phrase === 3 ? tune[3 - j]! : d));
          } else if (i === 1) {
            for (let j = 0; j < (e > 2 ? 8 : 4); j++)
              put(j * beat * (e > 2 ? 0.5 : 1) + (e > 2 ? 0 : beat * 0.5), [0, 2, 4, 2, 7, 4, 2, 4][j]!, beat * 0.45, 0.55);
          } else {
            put(0, 4, beat * 1.9, 0.6);
            put(beat * 2, tune[2]!, beat * 1.9, 0.5);
          }
        });
        if (e > 2 && form !== 'drone' && form !== 'canon')
          for (let j = 0; j < 8; j++)
            if (j * beat * 0.5 < len) m.put(t + j * beat * 0.5, 0.06, j % 2 ? 0.012 : 0.022, (x) => m.noise() * Math.exp(-x * 90), 0.3, 0.1);
      }
      step += bars * 8;
    }
  {
    const end = scenes.at(-1)!,
      last = long - Math.min(3.2, end.seconds * 0.4),
      own = score.scenes[end.id];
    if (only !== 'cues' && form !== 'theme' && own?.energy !== 0) {
      const lead = INSTRUMENTS[own?.play[0] ?? 'felt']!,
        say = (at: number, d: number, dur: number, loud: number, pan = 0) => {
          let n = degree(d, 60);
          while (n < lead.range[0]) n += 12;
          while (n > lead.range[1]) n -= 12;
          lead.play(m, at, n, dur, loud, pan);
        };
      // Each way of playing has its own way to stop.
      if (form === 'song') {
        pad(m, last, near([0, 2, 4].map((k) => degree(k, 60))), long - last, 0.016);
        bass(m, last, degree(0, 36), long - last, 0.14);
        for (const [i, d] of tune.entries()) say(last + i * beat * 0.5, d + 7, 2, 0.05, -0.3 + i * 0.2);
      } else if (form === 'pulse') for (let i = 0, t = last; i < 5 && t < long - 0.2; t += beat * 0.5 * 1.35 ** i++) say(t, 0, 1.2, 0.07 * 0.85 ** i);
      else if (form === 'canon') for (const [i, d] of tune.entries()) say(last + i * beat * 0.75, d, 2, 0.06);
      else if (form === 'answer') {
        say(last, 1, 2.4, 0.06, -0.3);
        say(last + beat, 4, 2.4, 0.06, 0.3);
      } else if (form === 'machine') for (const d of [0, 4, 7]) say(last, d, 0.6, 0.05, (d - 4) / 8);
      else say(last, 7, long - last, 0.05);
    }
  }
  if (only !== 'music')
    for (const s of scenes)
      for (const c of s.cues ?? []) {
        const n = NOISES[c.sound];
        if (!n) continue;
        for (let i = 0; i < (c.times ?? 1); i++) {
          const at = s.start + c.at + i * (c.every ?? 0.2);
          let pitch = c.pitch ?? 1;
          if (c.sound === 'chime') {
            const notes = h.at(at).notes;
            pitch = hz(notes[(Math.max(0, Math.round((c.pitch ?? 1) - 1)) + i) % 4]! + 24 + 12 * Math.floor(i / 4)) / 440;
          } else if ((c.times ?? 1) > 1) pitch *= 1 + 0.06 * (((i * 7) % 5) / 2 - 1);
          n.make(m, at, { loud: c.loud ?? 1, pan: c.pan ?? 0, pitch, long: c.long ?? n.long });
        }
      }
  return m.finish();
}
