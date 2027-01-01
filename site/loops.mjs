// Cuts the moving pictures of the website from the films: the reel on the big screen, and four seconds of each film for the strip.
// node site/loops.mjs            everything that is missing
// node site/loops.mjs critwall   one of them again
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { FILMS } from './films.mjs';
const only = process.argv[2],
  file = (f) => (f.from && existsSync(`../${f.from}`) ? `../${f.from}` : `films/${f.id}/film.mp4`),
  of = (id) => file(FILMS.find((f) => f.id === id)),
  run = (args, tool = 'ffmpeg') =>
    new Promise((ok, no) => {
      const p = spawn(tool, tool === 'ffmpeg' ? ['-v', 'error', '-y', '-threads', '4', ...args] : args, { stdio: ['ignore', 'pipe', 'inherit'] }),
        out = [];
      p.stdout.on('data', (d) => out.push(d));
      p.on('close', (c) => (c ? no(new Error(args.join(' '))) : ok(Buffer.concat(out))));
    }),
  X = (crf) => ['-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
// Where each film is best, in seconds.
export const BEST = {
  'atss-30': 34,
  'plain-atss': 11,
  'chat2pdf-29': 36,
  'hgc-jepa-28': 9,
  'plain-hgc': 8,
  'vaultlint-26': 1,
  'wicketgate-27': 5,
  'wicketgate-1': 0,
  wicketgate: 3,
  'vaultlint-1': 14,
  vaultlint: 12.5,
  'hgc-jepa': 27,
  'critwall-1': 20,
  'critwall-2': 14,
  critwall: 14,
  'invoice-1': 30,
  'cleartag-1': 20,
  'invoice-2': 30,
  'cleartag-2': 30,
  'invoice-3': 30,
  'invoice-4': 41,
  'invoice-4-new-light': 41,
  'cleartag-4': 20,
  'cleartag-6': 20,
  'cleartag-7': 20,
  'cleartag-8': 9,
  'invoice-9': 9,
  'invoice-10': 18,
  'invoice-11': 13,
  'invoice-12': 24,
  'invoice-13': 18,
  'invoice-14': 34,
  'invoice-15': 30,
  'invoice-16': 38,
  'invoice-17': 36,
  'invoice-18': 27,
  'invoice-19': 30,
  'invoice-20': 35,
  'invoice-21': 34,
  'chat2pdf-22': 24,
  'plain-chat2pdf': 22,
  'wicketgate-23': 32,
  'plain-wicketgate': 25,
  'vaultlint-24': 33,
  'plain-vaultlint': 14,
  'the-0000': 38,
  'critwall-25': 14,
  'plain-critwall': 4,
  'critwall-posters': 20,
  'plain-invoice': 20,
  'plain-cleartag': 30,
};
// The reel: film, second, how long, where a tall picture is cut (0 top, 1 bottom).
export const REEL = [
  ['hgc-jepa', 0.6, 2.4, 0.5],
  ['hgc-jepa-28', 34, 2.4, 0.5],
  ['critwall-2', 14.5, 2.6, 0.5],
  ['wicketgate', 3.2, 2.2, 0.62],
  ['critwall', 15.5, 2.6, 0.5],
  ['invoice-21', 34, 2.6, 0.5],
  ['vaultlint', 13.5, 2.4, 0.72],
  ['invoice-4', 41, 2.4, 0.5],
  ['hgc-jepa', 27.5, 2.2, 0.6],
  ['critwall', 137, 2.6, 0.5],
];
const jobs = FILMS.map((f) => ({
  id: f.id,
  go: async () => {
    await run([
      '-ss',
      String(BEST[f.id] ?? 20),
      '-t',
      '4',
      '-i',
      file(f),
      '-vf',
      "scale='if(gt(iw,ih),832,-2)':'if(gt(iw,ih),-2,640)',fps=24,format=yuv420p",
      ...X(30),
      `site/loops/${f.id}.mp4`,
    ]);
  },
}));
jobs.push({
  id: 'reel',
  go: async () => {
    const parts = REEL.map(
      ([, , , y], i) =>
        `[${i}:v]scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720:(iw-1280)/2:(ih-720)*${y},fps=30,setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v${i}]`,
    );
    await run([
      ...REEL.flatMap(([id, at, s]) => ['-ss', String(at), '-t', String(s), '-i', of(id)]),
      '-filter_complex',
      `${parts.join(';')};${REEL.map((_, i) => `[v${i}]`).join('')}concat=n=${REEL.length}:v=1[v]`,
      '-map',
      '[v]',
      ...X(27),
      'site/loops/reel.mp4',
    ]);
  },
});
if (process.argv[1]?.replace(/\\/g, '/').endsWith('site/loops.mjs')) {
  const todo = jobs.filter((j) => (only ? j.id === only : !existsSync(`site/loops/${j.id}.mp4`)));
  await Promise.all(
    [0, 1, 2].map(async () => {
      while (todo.length) await todo.shift().go();
    }),
  );
  // What stands there before a film runs.
  for (const j of jobs)
    if (existsSync(`site/loops/${j.id}.mp4`) && (j.id === only || !existsSync(`site/loops/${j.id}.webp`)))
      await run(['-i', `site/loops/${j.id}.mp4`, '-frames:v', '1', '-quality', '78', `site/loops/${j.id}.webp`]);
  // The colour a film throws into the room: its mean, a little stronger.
  const tones = {};
  for (const f of FILMS) {
    const [r, g, b] = await run(['-i', `site/loops/${f.id}.mp4`, '-frames:v', '1', '-vf', 'scale=1:1:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
    tones[f.id] = [r, g, b];
  }
  // How large and how long each film is.
  const sizes = JSON.parse(readFileSync('site/sizes.json', 'utf8'));
  for (const f of FILMS.filter((x) => !sizes[x.id] || x.id === only)) {
    const d = JSON.parse(
      await run(['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file(f)], 'ffprobe'),
    );
    sizes[f.id] = { w: d.streams[0].width, h: d.streams[0].height, s: Math.round(d.format.duration) };
  }
  writeFileSync('site/sizes.json', `${JSON.stringify(sizes)}\n`);
  writeFileSync('site/tones.json', `${JSON.stringify(tones)}\n`);
}
