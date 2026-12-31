// The habits of a film: how it moves, sees, writes and plays. Left alone, every film of one engine has the same ones.
export const WAYS = {
  picture: {
    film: 'photographed',
    engraving: 'cut in lines that swell in the dark, like a banknote; one ink and the accent',
    pen: 'outlined and hatched with a pen over pale tints',
    spot: 'printed in the flat inks of the look, with grain instead of shades',
    halftone: 'printed in dots of one ink over flat colour, like a newspaper',
  },
  lens: {
    normal: 'as the eye sees it',
    long: 'flat and calm, things stand close behind each other',
    macro: 'very flat, for small things seen large',
    wide: 'deep, near things are huge, for rooms and heights',
    parallel: 'no perspective at all, like a technical drawing or a board game',
  },
  clock: {
    smooth: 'moves like film',
    twelves: 'stop motion: twelve poses a second, no blur, moved by a hand',
    eights: 'coarser stop motion: eight poses a second, for paper and clay',
  },
  camera: { still: 'stands on a tripod and moves only when told', breathes: 'held by a person, never quite still' },
  words: {
    set: 'are simply there, and gone, on the beat',
    typed: 'arrive letter by letter',
    stamped: 'are pressed on, a little crooked',
    shutter: 'open from a thin line',
    wiped: 'are uncovered from left to right',
    fade: 'come up softly',
  },
  music: {
    song: 'a tune over held chords',
    pulse: 'one repeated note, and things change above it',
    canon: 'one tune, played again by the next one before the first has finished',
    answer: 'one asks, the other answers',
    machine: 'short patterns of different length that run against each other',
    theme: 'one tune with a small band; every scene gives it to another instrument, and at the end all play it',
    drone: 'one low note that stays, and a tune that takes its time',
  },
  size: { real: 'things are as large as they are', miniature: 'blurred above and below, so that a real place looks like a model on a table' },
} as const;
export type Row = keyof typeof WAYS;
export type Way = { [K in Row]: keyof (typeof WAYS)[K] };
export const USUAL: Way = { picture: 'film', lens: 'normal', clock: 'smooth', camera: 'still', words: 'set', music: 'song', size: 'real' };
export const ROWS = Object.keys(WAYS) as Row[];
export const wayOf = (w?: Partial<Way>): Way => ({ ...USUAL, ...w });

export interface Dealt {
  row: Row;
  not: string;
  but: string;
}
/** Three habits to leave behind this time, each with something to do instead. A ban alone only leads to the next habit. */
export function deal(seed: number, before: (Partial<Way> | undefined)[], print: boolean | 'page' = false): Dealt[] {
  let q = seed >>> 0;
  const next = (n: number) => {
    q = (Math.imul(q ^ (q >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return (q >>> 8) % n;
  };
  const free = (print === 'page' ? ['words', 'music'] : print ? ['clock', 'words', 'music'] : ['picture', 'lens', 'clock', 'words', 'music']) as Row[],
    last = before.slice(-6).map(wayOf),
    worn = free
      .map((row) => {
        const n: Record<string, number> = { [USUAL[row]]: 1 };
        for (const w of last) n[w[row]] = (n[w[row]] ?? 0) + 1;
        const [not, times] = Object.entries(n).sort((a, b) => b[1] - a[1])[0]!;
        return { row, n, not, times, tie: next(1000) };
      })
      .sort((a, b) => b.times - a.times || a.tie - b.tie)
      .slice(0, 3);
  return worn.map(({ row, n, not }) => {
    const rest = Object.keys(WAYS[row]).filter((k) => k !== not),
      least = Math.min(...rest.map((k) => n[k] ?? 0)),
      pick = rest.filter((k) => (n[k] ?? 0) === least);
    return { row, not, but: pick[next(pick.length)]! };
  });
}
