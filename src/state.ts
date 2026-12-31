// Where a film is. Written next to the film, so another agent, or a person, can go on tomorrow.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import type { Info } from './browser.ts';
import type { Film } from './film.ts';
import type { Dealt } from './way.ts';
import type { Result } from './steps/concepts.ts';

export const STEPS = ['facts', 'concepts', 'contest', 'final', 'look', 'script', 'world', 'shots', 'sound', 'review', 'done'] as const;
export type Step = (typeof STEPS)[number];
export interface Take {
  n: number;
  hash: string;
  hard: number;
  soft: number;
}
export interface State {
  /** A film of posters goes a shorter way. Films from before have no kind. */
  kind?: 'poster';
  /** guided: ready pictures and data. free: also pictures of its own. */
  hand?: 'guided' | 'free';
  film: string;
  seed: number;
  step: Step;
  tries: Record<string, number>;
  takes: Record<string, Take[]>;
  kept: Record<string, string>;
  results: Result[];
  /** Scenes of pages in which a light stands on one part. */
  lit?: Record<string, boolean>;
  /** What happened in the air of a page, scene by scene. */
  did?: Record<string, string[]>;
  /** How each page is built: middle, inside or beside. */
  shapes?: Record<string, string>;
  /** From where the place is seen in each scene, and how large the real program is there. */
  /** How high the letters of the real program are, scene by scene, where they are nearest. */
  close?: Record<string, number>;
  product?: Record<string, number>;
  /** Scenes with a headline above, a thing in the middle and a sentence below. */
  plans?: Record<string, boolean>;
  /** Where the thing of the film stands, scene by scene. */
  frames?: Record<string, number[]>;
  /** What was judged before somebody went back to the contest. */
  judged?: Result[];
  concept?: string;
  let: { where: string; says: string; why: string }[];
  wish?: string;
  /** What the pictures and the sound were made from when the last draft was filmed. */
  draft?: string;
  reviewed?: string;
  /** The habits this film has to leave behind, and what it does instead. */
  dealt?: Dealt[];
  weakest?: Record<string, string>;
  /** The world whose pictures were shown last. */
  worldShown?: string;
  /** Scenes without the hero, besides the proof. */
  away?: string[];
  /** The mean colour of each scene, 0 to 1. */
  bright?: Record<string, number[]>;
  /** Where the camera stands in the middle of each scene. */
  numbers?: Record<string, string[]>;
  views?: Record<string, NonNullable<Info['view']>>;
  /** What the last review found weak and nobody changed. It goes into WHY.md. */
  known?: string[];
  /** The ground of each scene made of a page, and whether it was seen from an angle. */
  grounds?: Record<string, string>;
  deep?: Record<string, boolean>;
}
const whole = (s: State | null): s is State =>
  !!s && typeof s === 'object' && STEPS.includes(s.step) && ['tries', 'takes', 'kept', 'results', 'let'].every((k) => typeof (s as never)[k] === 'object');
export const loadState = (f: Film): State => {
  if (!f.has('state.json')) throw new Error(`There is no film in ${f.project} yet. Call start first.`);
  // The last one is kept beside it, for the day somebody edits the first one by hand.
  for (const p of ['state.json', 'build/state-last.json'])
    try {
      const s = f.read<State>(p);
      if (whole(s)) return s;
    } catch {}
  throw new Error(
    `${f.path('state.json')} cannot be read any more, and there is no older one. Rename the folder ${f.dir}, call start for a new film, and copy facts.json, look.json, script.json, world.mjs and shots/ back when their step comes.`,
  );
};
export const saveState = (f: Film, s: State) => {
  f.write('state.json', s);
  f.write('build/state-last.json', s);
};
export const newState = (film: string, wish?: string): State => {
  let seed = 7;
  for (const c of `${film}${Date.now()}`) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
  return { film, seed, step: 'facts', tries: {}, takes: {}, kept: {}, results: [], let: [], ...(wish ? { wish } : {}) };
};
export const hash = (...files: string[]) => {
  const h = createHash('sha256');
  for (const f of files) h.update(existsSync(f) ? readFileSync(f) : '-');
  return h.digest('hex').slice(0, 12);
};
/** Everything a film is made of, as one short name. */
export const print = (f: Film) =>
  hash(
    ...['look.json', 'script.json', 'score.json', 'world.mjs'].map((x) => f.path(x)),
    ...f.script.scenes.map((s) => f.path(f.shotFile(s.id))),
    ...f.sources().map((x) => f.path(x)),
    f.path('build', 'voice.wav'),
  );
