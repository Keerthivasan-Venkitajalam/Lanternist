// A film is a folder. Everything about it is a file in there that a person can read, change and keep.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { LIGHTS_SEED } from './lights.ts';

export interface Phrase {
  at: number;
  text: string;
  say?: string;
  fact?: string[];
}
export interface Cue {
  at: number;
  sound: string;
  loud?: number;
  pitch?: number;
  pan?: number;
  long?: number;
  times?: number;
  every?: number;
}
export interface SceneFile {
  id: string;
  beats: number;
  job: string;
  sees: string;
  changes: string;
  says: Phrase[];
  words: { text: string; from: number; to: number; at?: string; role?: string; ink?: string; wash?: boolean | number }[];
  cues: Cue[];
  proof?: boolean;
  hold?: boolean;
}
export interface Script {
  title: string;
  bpm: number;
  scenes: SceneFile[];
}
export interface LookFile {
  aspect: '16:9' | '4:5' | '1:1' | '9:16' | '4:3';
  fps: number;
  medium: 'studio' | 'print';
  colours: Record<string, string>;
  ink: string;
  quiet: string;
  accent: string;
  ground: string;
  fonts: { head: string; body: string; code: string };
  weights?: { head?: number; body?: number };
  scale?: number;
  light: string | Record<string, unknown>;
  room: { kind: 'cove' | 'table' | 'wet' | 'dark' | 'none'; colour: string; surface?: string; wall?: string; every?: number };
  finish?: Partial<{ grain: number; vignette: number; bloom: number; contrast: number; colour: number; shadows: string; lights: string }>;
  materials: string[];
  hero: string;
  rule: string;
  instruments: string[];
  key: { root: string; mode: string };
}
export const ASPECT = { '16:9': 1920, '4:5': 864, '1:1': 1080, '9:16': 607.5, '4:3': 1440 } as const;
export const PIXELS = { '16:9': [1920, 1080], '4:5': [1080, 1350], '1:1': [1080, 1080], '9:16': [1080, 1920], '4:3': [1440, 1080] } as const;

export class Film {
  readonly dir: string;
  constructor(
    readonly project: string,
    folder = 'film',
  ) {
    this.project = resolve(project);
    this.dir = join(this.project, folder);
  }
  path(...p: string[]) {
    return join(this.dir, ...p);
  }
  has(p: string) {
    return existsSync(this.path(p));
  }
  read<T>(p: string): T {
    try {
      return JSON.parse(readFileSync(this.path(p), 'utf8')) as T;
    } catch (e) {
      throw new Error(this.has(p) ? `film/${p} is not valid JSON: ${(e as Error).message}` : `film/${p} is not there yet`);
    }
  }
  write(p: string, data: unknown) {
    mkdirSync(join(this.path(p), '..'), { recursive: true });
    writeFileSync(this.path(p), typeof data === 'string' ? data : `${JSON.stringify(data, null, 2)}\n`);
  }
  get script() {
    return this.read<Script>('script.json');
  }
  get look() {
    return this.read<LookFile>('look.json');
  }
  /** The scenes with their seconds. A beat is 60 / bpm. */
  scenes(script = this.script) {
    let at = 0;
    const beat = 60 / script.bpm;
    return script.scenes.map((s) => {
      const o = { ...s, start: at, seconds: s.beats * beat };
      at += o.seconds;
      return o;
    });
  }
  length(script = this.script) {
    return this.scenes(script).reduce((a, s) => a + s.seconds, 0);
  }
}
/** The look as the picture side wants it. */
export function forStage(l: LookFile) {
  const lum = (h: string) => {
    const n = Number.parseInt(h.slice(1), 16);
    return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  };
  const seed = typeof l.light === 'string' ? l.light : ((l.light as { from?: string }).from ?? 'studio'),
    base = structuredClone(LIGHTS_SEED[seed]);
  if (!base) throw new Error(`look.json: there is no light "${seed}". Use one of: ${Object.keys(LIGHTS_SEED).join(', ')}`);
  if (typeof l.light === 'object')
    for (const [k, v] of Object.entries(l.light)) if (k !== 'from') base[k] = typeof v === 'object' && v ? { ...(base[k] as object), ...v } : v;
  return {
    inks: {
      ink: l.ink,
      quiet: l.quiet,
      accent: l.accent,
      ground: l.ground,
      fonts: l.fonts,
      weights: l.weights ?? {},
      scale: l.scale ?? 1,
      dark: lum(l.ground) < 0.4,
    },
    colours: l.colours,
    light: base,
    room: l.room,
    finish: { grain: 0.35, vignette: 0.6, bloom: 0.6, contrast: 1, colour: 1, ...l.finish, film: l.medium === 'studio' },
  };
}
