// A look has to be readable, of one piece, and unlike the films before it.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import FONTS from './fonts.json' with { type: 'json' };
import type { LookFile } from './film.ts';
import { ROWS, WAYS, wayOf, type Dealt } from './way.ts';
import { LIGHTS_SEED } from './lights.ts';
import { INSTRUMENTS, MODES, ROOTS } from './sound.ts';
import type { Past } from './steps/concepts.ts';
import { alike, fault, type Fault } from './words.ts';

const rgb = (h: string) => {
  const n = Number.parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255) as [number, number, number];
};
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  lum = (h: string) => {
    const [r, g, b] = rgb(h);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
export const contrast = (a: string, b: string) => {
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** Hue 0 to 360, and how much colour there is, 0 to 1. */
export const hue = (h: string) => {
  const [r, g, b] = rgb(h),
    mx = Math.max(r, g, b),
    d = mx - Math.min(r, g, b);
  return { h: d ? (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, c: d, l: mx };
};
export const signature = (l: LookFile, film: string, sentence: string): Past => ({
  film,
  sentence,
  aspect: l.aspect,
  medium: l.medium,
  room: `${l.room.kind} ${l.room.surface ?? ''}`.trim(),
  ground: l.ground,
  fonts: [l.fonts.head, l.fonts.body],
  light: typeof l.light === 'string' ? l.light : String((l.light as { from?: string }).from ?? 'own'),
  instruments: l.instruments,
  materials: l.materials,
  way: wayOf(l.way),
  ...(l.poster ? { poster: { journey: l.poster.journey, palette: String(l.poster.palette), press: l.poster.press ?? 'spray' } } : {}),
});
export const shelf = () => process.env.LANTERNIST_HOME ?? join(homedir(), '.lanternist');
/** The films made before, on this computer. A new one must not look like them. */
export function past(): Past[] {
  const f = join(shelf(), 'films.jsonl');
  return existsSync(f)
    ? readFileSync(f, 'utf8')
        .split('\n')
        .filter(Boolean)
        .flatMap((l) => {
          try {
            return [JSON.parse(l) as Past];
          } catch {
            return [];
          }
        })
    : [];
}
export function remember(p: Past) {
  mkdirSync(shelf(), { recursive: true });
  if (!past().some((q) => JSON.stringify(q) === JSON.stringify(p))) appendFileSync(join(shelf(), 'films.jsonl'), `${JSON.stringify(p)}\n`);
}
const near = (a: string, b: string) => {
  const x = rgb(a),
    y = rgb(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 0.2;
};
export function sameness(a: Past, b: Past) {
  const same: string[] = [];
  if (a.medium === b.medium && a.room === b.room) same.push(`the room (${a.room})`);
  if (near(a.ground, b.ground)) same.push(`the ground colour (${a.ground})`);
  if (a.fonts[0] === b.fonts[0]) same.push(`the headline font (${a.fonts[0]})`);
  if (a.light === b.light) same.push(`the light (${a.light})`);
  if (a.instruments.filter((i) => b.instruments.includes(i)).length > 1) same.push('the instruments');
  if (alike(a.materials.join(' '), b.materials.join(' ')) > 0.5) same.push('the materials');
  if (a.aspect === b.aspect) same.push('the shape of the picture');
  return same;
}
export function checkLook(l: LookFile, before: Past[], name: string, dealt: Dealt[] = []): Fault[] {
  const f: Fault[] = [],
    hex = /^#[0-9a-f]{6}$/i,
    all = { ink: l.ink, quiet: l.quiet, accent: l.accent, ground: l.ground, ...l.colours };
  for (const [k, v] of Object.entries(all)) if (!hex.test(v)) f.push(fault(`look: ${k}`, `"${v}" is not a colour`, 'Write it as #rrggbb'));
  if (f.length) return f;
  const c1 = contrast(l.ink, l.ground),
    c2 = contrast(l.quiet, l.ground),
    c3 = contrast(l.accent, l.ground);
  if (c1 < 7) f.push(fault('look: ink', `${c1.toFixed(1)} : 1 on the ground`, 'At least 7 : 1'));
  if (c2 < 4.5) f.push(fault('look: quiet', `${c2.toFixed(1)} : 1 on the ground`, 'At least 4.5 : 1'));
  if (c3 < 3) f.push(fault('look: accent', `${c3.toFixed(1)} : 1 on the ground`, 'At least 3 : 1'));
  if (near(l.ink, '#000000') && near(l.ground, '#ffffff'))
    f.push(fault('look', 'Black on white is no decision', 'Take both from the materials: ink on card, chalk on slate', false));
  const names = FONTS.map((x) => x.name);
  for (const [k, v] of Object.entries(l.fonts))
    if (!names.includes(v)) f.push(fault(`look: fonts.${k}`, `"${v}" is not in the box`, `One of: ${names.join(', ')}`));
  const loud = Object.values(all)
      .map(hue)
      .filter((x) => x.c > 0.22 && x.l > 0.2),
    fam: number[] = [];
  for (const x of loud) if (!fam.some((h) => Math.min(Math.abs(h - x.h), 360 - Math.abs(h - x.h)) < 32)) fam.push(x.h);
  if (fam.length > 3) f.push(fault('look: colours', `${fam.length} families of colour`, 'At most 3. One of them points, and does nothing else'));
  if (Object.keys(l.colours).length > 8) f.push(fault('look: colours', `${Object.keys(l.colours).length} colours`, 'At most 8, each with a job'));
  if (!Object.keys(l.colours).length) f.push(fault('look: colours', 'There are none', '3 to 6 named colours, for example "wax", "string", "alarm"'));
  // The three looks that a model falls into when nobody stops it.
  const g = hue(l.ground),
    a = hue(l.accent),
    serif = ['Fraunces', 'Newsreader', 'Instrument Serif', 'Literata', 'Spectral', 'Young Serif'].includes(l.fonts.head);
  if (lum(l.ground) > 0.7 && g.h > 25 && g.h < 60 && g.c < 0.2 && a.h < 32 && a.c > 0.3 && serif)
    f.push(fault('look', 'Cream paper, a serif and a rust accent: every model does this first', 'Change at least two of the three'));
  if (l.medium === 'page' && lum(l.ground) < 0.25 && lum(l.ground) > 0.013) {
    const n = Number.parseInt(l.ground.slice(1), 16),
      cut = Math.sqrt(0.008 / lum(l.ground)),
      deep = [n >> 16, (n >> 8) & 255, n & 255]
        .map((v) =>
          Math.round(v * cut)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
    f.push(
      fault(
        'look: ground',
        `${l.ground} is a painted wall, not a dark room`,
        `Light, beams and glowing cards need the dark. The same colour at night: #${deep}`,
      ),
    );
  }
  if (l.medium === 'page' && l.fonts.head === l.fonts.body)
    f.push(
      fault(
        'fonts',
        `Headlines and text are both ${l.fonts.head}`,
        'A film of pages lives from its type. Give the headlines a font with a character of its own, from the world of the case',
      ),
    );
  if (lum(l.ground) < 0.03 && ((a.h > 235 && a.h < 300) || (a.h > 160 && a.h < 200) || (a.h > 75 && a.h < 160 && a.c > 0.6)) && l.fonts.head === l.fonts.body)
    f.push(fault('look', 'Near black with one neon colour: every model does this second', 'Let the colours come from the materials'));
  if (
    Object.values(all)
      .map(hue)
      .filter((x) => x.h > 235 && x.h < 300 && x.c > 0.35).length > 2
  )
    f.push(fault('look', 'Mostly violet', 'Only if something in the picture really gives violet light', false));
  if (l.fonts.head === 'Inter' || l.fonts.head === 'Instrument Serif')
    f.push(fault('look: fonts.head', `${l.fonts.head} is on every other page made by a model`, 'Choose a voice that belongs to the material', false));
  const seed = typeof l.light === 'string' ? l.light : String((l.light as { from?: string }).from ?? 'studio');
  if (!LIGHTS_SEED[seed])
    f.push(fault('look: light', `There is no light "${seed}"`, `One of: ${Object.keys(LIGHTS_SEED).join(', ')}, or {"from": one of them, "key": {...}}`));
  for (const i of l.instruments)
    if (!INSTRUMENTS[i])
      f.push(
        fault(
          'look: instruments',
          `There is no "${i}"`,
          `Choose from: ${Object.entries(INSTRUMENTS)
            .map(([k, v]) => `${k} (${v.says})`)
            .join('; ')}`,
        ),
      );
  if (l.instruments.length < 2 || l.instruments.length > 4) f.push(fault('look: instruments', `${l.instruments.length} instruments`, '2 to 4'));
  // The same scale has an older name.
  l.key.mode = { aeolian: 'minor', ionian: 'major' }[l.key.mode] ?? l.key.mode;
  if (!ROOTS.includes(l.key.root) || !MODES.includes(l.key.mode))
    f.push(fault('look: key', `${l.key.root} ${l.key.mode}`, `Root: ${ROOTS.join(' ')}. Mode: ${MODES.join(' ')}`));
  if (!l.hero || l.hero.length < 20)
    f.push(fault('look: hero', 'The hero is not described', 'The one object of this film, how it is made, and what about it is not perfect'));
  const way = wayOf(l.way);
  for (const [k, v] of Object.entries(l.way ?? {}))
    if (!(k in WAYS)) f.push(fault('look: way', `There is no "${k}"`, `One of: ${ROWS.join(', ')}`));
    else if (!(v in WAYS[k as keyof typeof WAYS]))
      f.push(fault(`look: way.${k}`, `There is no "${v}"`, `One of: ${Object.keys(WAYS[k as keyof typeof WAYS]).join(', ')}`));
  for (const d of dealt)
    if (way[d.row] === d.not && (l.kept_because?.[d.row] ?? '').split(/\s+/).length < 6)
      f.push(
        fault(
          `look: way.${d.row}`,
          `"${d.not}" was dealt away for this film`,
          `Use "${d.but}" (${(WAYS[d.row] as Record<string, string>)[d.but]}) or another one. If the concept needs "${d.not}", say why in "kept_because": { "${d.row}": "…" }`,
        ),
      );
  if (!l.rule) f.push(fault('look: rule', 'There is no visual rule', 'For example: solid = it ran, dots = only imagined'));
  const me = signature(l, name, '');
  for (const p of before) {
    if (p.film === name) continue;
    const s = sameness(me, p);
    const w = p.way ? ROWS.filter((r) => wayOf(p.way)[r] === way[r]) : [];
    if (w.length === ROWS.length)
      f.push(fault('look: way', `It moves, sees, writes and plays exactly like the film "${p.film}"`, 'Change at least one of them'));
    if (s.length > 2) f.push(fault('look', `It shares ${s.join(', ')} with the film "${p.film}"`, 'At most two of these may be the same'));
  }
  return f;
}
