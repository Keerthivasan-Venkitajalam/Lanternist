// A film is a folder. Everything about it is a file in there that a person can read, change and keep.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { LIGHTS_SEED } from './lights.ts';
import { wayOf, type Way } from './way.ts';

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
  words: { text: string; from: number; to: number; at?: string; role?: string; ink?: string; wash?: boolean | number; on?: boolean }[];
  cues: Cue[];
  proof?: boolean;
  hold?: boolean;
  /** Why this scene has to follow the one before. */
  link?: string;
}
export interface Script {
  title: string;
  bpm: number;
  /** What somebody without sound knows at the end. */
  silent?: string;
  scenes: SceneFile[];
}
export interface LookFile {
  aspect: '16:9' | '4:5' | '1:1' | '9:16' | '4:3';
  fps: number;
  medium: 'studio' | 'print' | 'page' | 'poster';
  /** Only for medium "poster": the way it travels, the inks and who travels. */
  poster?: {
    journey: 'rail' | 'sea' | 'road' | 'air';
    palette: string | Record<string, unknown>;
    press?: 'spray' | 'stone' | 'cut';
    traveller: { kind: 'paper' | 'thing' | 'parcel' | 'letter' | 'card' | 'person' | 'own'; file?: string; text?: string };
  };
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
  /** How it moves, sees, writes and plays. What is left out is the plainest way. */
  way?: Partial<Way>;
  /** Why a habit that was dealt away is kept all the same. */
  kept_because?: Record<string, string>;
}
export const ASPECT = { '16:9': 1920, '4:5': 864, '1:1': 1080, '9:16': 607.5, '4:3': 1440 } as const;
export const PIXELS = { '16:9': [1920, 1080], '4:5': [1080, 1350], '1:1': [1080, 1080], '9:16': [1080, 1920], '4:3': [1440, 1080] } as const;

const MINE = 'film',
  OTHER = 'lanternist-film';
/** Some projects have a folder with this name already, and it is about something else. Theirs is never touched. */
export function folderOf(project: string) {
  const at = join(resolve(project), MINE);
  if (!existsSync(at) || existsSync(join(at, 'state.json'))) return MINE;
  if (!statSync(at).isDirectory()) return OTHER;
  // What an agent may have put there before the film began does not count.
  return readdirSync(at).every((x) =>
    /^((facts|concepts|route|story|look|script|score|poster|review)\.json|\.gitignore|world\.mjs|WHY\.md|voice\.txt|assets|research|build|shots|out|board\.html)$/.test(
      x,
    ),
  )
    ? MINE
    : OTHER;
}
export class Film {
  readonly dir: string;
  constructor(
    readonly project: string,
    folder = folderOf(project),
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
      return JSON.parse(readFileSync(this.path(p), 'utf8').replace(/^\ufeff/, '')) as T;
    } catch (e) {
      throw new Error(this.has(p) ? `film/${p} is not valid JSON: ${(e as Error).message}` : `film/${p} is not there yet`);
    }
  }
  write(p: string, data: unknown) {
    mkdirSync(join(this.path(p), '..'), { recursive: true });
    const text = typeof data === 'string' ? data : `${JSON.stringify(data, null, 2)}\n`,
      half = `${this.path(p)}.${process.pid}.new`;
    // Written next to it and then renamed: nobody ever reads half a file, also when the computer stops in the middle.
    try {
      writeFileSync(half, text);
      renameSync(half, this.path(p));
    } catch (e) {
      rmSync(half, { force: true });
      if (!/EPERM|EACCES|EBUSY/.test(String((e as NodeJS.ErrnoException).code))) throw e;
      writeFileSync(this.path(p), text);
    }
  }
  /** Everything the pictures are made from besides the look and the script: assets, and modules of your own. */
  sources(): string[] {
    const out: string[] = [],
      walk = (d: string, deep: number) => {
        for (const e of existsSync(this.path(d)) ? readdirSync(this.path(d), { withFileTypes: true }) : []) {
          const p = d ? `${d}/${e.name}` : e.name;
          if (e.isDirectory()) {
            if (!(deep === 0 && ['build', 'out', 'voice', 'shots', 'research', 'node_modules'].includes(e.name))) walk(p, deep + 1);
          } else if (deep > 0 || (/\.(m?js)$/.test(e.name) && e.name !== 'world.mjs')) out.push(p);
        }
      };
    walk('', 0);
    const shots = new Set(this.has('script.json') ? this.script.scenes.map((s) => `${s.id}.mjs`) : []);
    if (this.has('shots')) for (const n of readdirSync(this.path('shots'))) if (/\.m?js$/.test(n) && !shots.has(n)) out.push(`shots/${n}`);
    return out.sort();
  }
  get script() {
    const s = this.read<Script>('script.json');
    if (!Array.isArray(s?.scenes) || !s.scenes.length || !(s.bpm > 0))
      throw new Error('film/script.json needs "bpm" and a list "scenes". The last one that was accepted is in film/build/script-last.json');
    // Written by hand, a list is often left out, and the fact of a sentence is one word instead of a list.
    for (const [i, x] of s.scenes.entries()) {
      if (typeof x?.id !== 'string' || !(x.beats > 0)) throw new Error(`film/script.json: scene ${i + 1} needs an "id" and "beats"`);
      x.says ??= [];
      x.words ??= [];
      x.cues ??= [];
    }
    for (const x of s.scenes) for (const p of x.says ?? []) if (typeof p.fact === 'string') p.fact = [p.fact];
    return s;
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
  /** The file of a scene: data for a ready picture, or a picture of your own. */
  shotFile(id: string) {
    return this.has(`shots/${id}.json`) && !this.has(`shots/${id}.mjs`) ? `shots/${id}.json` : `shots/${id}.mjs`;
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
    light: { ...base, from: seed },
    room: l.room,
    way: wayOf(l.way),
    fps: l.fps,
    page: l.medium === 'page',
    ...(l.medium === 'poster' && l.poster ? { poster: l.poster } : {}),
    // Grain, dark corners and glow are choices, not a coat of varnish over every film.
    finish: { grain: l.medium === 'studio' ? 0.15 : 0, vignette: 0, bloom: 0.25, contrast: 1, colour: 1, ...l.finish, film: l.medium === 'studio' },
  };
}
