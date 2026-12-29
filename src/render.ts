// From moments to files. Every scene is filmed on its own and kept, so a change costs only the scenes it touches.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { Theatre } from './browser.ts';
import { PIXELS, type Film } from './film.ts';
import { ffmpeg, listen, type Sound } from './gauge.ts';
import { home } from './browser.ts';
import { compose } from './sound.ts';

export interface Progress {
  state: 'working' | 'done' | 'failed';
  what: string;
  share: number;
  started: number;
  left?: number;
  error?: string;
  files?: string[];
}
export interface Quality {
  width: number;
  samples: number;
  moments: number;
  crf: number;
  fps: number;
}
export const DRAFT: Omit<Quality, 'fps'> = { width: 640, samples: 16, moments: 2, crf: 22 };
const even = (n: number) => Math.round(n / 2) * 2;
const digest = (film: Film, id: string, before: string | null, q: Quality) => {
  const h = createHash('sha256'),
    add = (f: string) => {
      if (film.has(f)) h.update(readFileSync(film.path(f)));
    };
  add('look.json');
  add('world.mjs');
  add(`shots/${id}.mjs`);
  if (before) {
    add(`shots/${before}.mjs`);
    h.update(JSON.stringify(film.script.scenes.find((s) => s.id === before)?.beats));
  }
  const s = film.script,
    me = s.scenes.find((x) => x.id === id)!;
  h.update(JSON.stringify([s.bpm, me.beats, me.words, q]));
  h.update(readFileSync(`${home}/stage.js`));
  return h.digest('hex').slice(0, 16);
};
/** Films every scene that has changed. Returns the files in order. */
export async function filmScenes(film: Film, q: Quality, tell: (share: number, what: string) => void): Promise<string[]> {
  const scenes = film.scenes(),
    ratio = PIXELS[film.look.aspect],
    width = even(q.width),
    height = even((width * ratio[1]) / ratio[0]),
    dir = film.path('build', 'scenes');
  mkdirSync(dir, { recursive: true });
  const jobs = scenes.map((s, i) => {
      const p = i ? scenes[i - 1]!.id : null;
      return { s, i, file: `${dir}/${s.id}-${digest(film, s.id, p, q)}.mp4` };
    }),
    todo = jobs.filter((j) => !existsSync(j.file)),
    frames = (j: (typeof jobs)[0]) => Math.round((j.s.start + j.s.seconds) * q.fps) - Math.round(j.s.start * q.fps),
    all = todo.reduce((a, j) => a + frames(j), 0);
  let done = 0;
  if (!todo.length) return jobs.map((j) => j.file);
  const th = new Theatre(film);
  await th.open();
  try {
    for (const j of todo) {
      const tmp = `${j.file}.part.mp4`,
        ff = spawn(
          'ffmpeg',
          [
            '-y',
            '-v',
            'error',
            '-f',
            'image2pipe',
            '-c:v',
            'mjpeg',
            '-framerate',
            String(q.fps),
            '-i',
            '-',
            '-vf',
            `scale=${width}:${height}:out_color_matrix=bt709:out_range=tv`,
            '-c:v',
            'libx264',
            '-preset',
            'medium',
            '-crf',
            String(q.crf),
            '-g',
            String(q.fps * 2),
            '-pix_fmt',
            'yuv420p',
            '-colorspace',
            'bt709',
            '-color_primaries',
            'bt709',
            '-color_trc',
            'bt709',
            tmp,
          ],
          { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true },
        );
      let err = '';
      ff.stderr.on('data', (b) => {
        err += b;
      });
      ff.stdin.on('error', () => {});
      const ended = once(ff, 'close'),
        a = Math.round(j.s.start * q.fps),
        n = frames(j),
        last = j.s.start + j.s.seconds - 1e-4;
      for (let i = 0; i < n; i++) {
        const t = Math.max(j.s.start, (a + i) / q.fps),
          { jpeg } = await th.shoot({
            times: Array.from({ length: q.moments }, (_, k) => Math.min(last, t + (k / q.moments) * (0.5 / q.fps))),
            width,
            samples: q.samples,
            frame: a + i,
          });
        if (!ff.stdin.write(jpeg)) await Promise.race([once(ff.stdin, 'drain'), ended]);
        done++;
        if (done % 5 === 0) tell(done / all, `filming ${j.s.id}`);
      }
      ff.stdin.end();
      await ended;
      if (err || !existsSync(tmp)) throw new Error(`ffmpeg: ${err.slice(0, 300)}`);
      renameSync(tmp, j.file);
    }
  } finally {
    await th.close();
  }
  return jobs.map((j) => j.file);
}
export async function join(film: Film, files: string[], out: string) {
  const list = film.path('build', 'list.txt');
  writeFileSync(list, files.map((f) => `file '${f.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
  await ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
  return out;
}
/** Music and voice. The music steps back while somebody speaks. */
export async function mix(film: Film, out: string): Promise<Sound> {
  const music = film.path('build', 'music.wav'),
    voice = film.path('build', 'voice.wav');
  mkdirSync(film.path('build'), { recursive: true });
  writeFileSync(music, compose(film));
  const long = String(film.length()),
    has = existsSync(voice),
    bed = 'volume=-6dB,highpass=f=30',
    graph = has
      ? `[1:a]asplit=2[v][key];[0:a]${bed}[m];[m][key]sidechaincompress=threshold=0.02:ratio=4:attack=60:release=600:makeup=1[low];[v]pan=stereo|c0=c0|c1=c0[vv];[low][vv]amix=inputs=2:normalize=0`
      : `[0:a]${bed}`,
    input = ['-i', music, ...(has ? ['-i', voice] : [])],
    raw = film.path('build', 'raw.wav');
  // Twice: once to measure, once to set the level in one step, so that quiet places stay quiet.
  await ffmpeg([...input, '-filter_complex', `${graph}[a]`, '-map', '[a]', '-t', long, '-ar', '48000', raw]);
  const m = await listen(raw),
    gain = -14.5 - m.loud;
  await ffmpeg(['-i', raw, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.8:attack=4:release=80:level=disabled,aresample=48000`, out]);
  return listen(out);
}
export async function finish(film: Film, scenes: string[], q: Quality, name: string, tell: (what: string) => void): Promise<string[]> {
  tell('joining the scenes');
  const master = await join(film, scenes, film.path('build', 'master.mp4'));
  tell('mixing the sound');
  const sound = film.path('build', 'sound.wav');
  await mix(film, sound);
  mkdirSync(film.path('out'), { recursive: true });
  const long = film.length(),
    full = film.path('out', `${name}.mp4`),
    small = film.path('out', `${name}-small.mp4`),
    files = [full];
  tell('writing the finished file');
  await ffmpeg([
    '-i',
    master,
    '-i',
    sound,
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '19',
    '-maxrate',
    '9M',
    '-bufsize',
    '18M',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-t',
    String(long),
    '-movflags',
    '+faststart',
    full,
  ]);
  if (statSync(full).size > 9.6e6) {
    tell('writing the small one, for places that take 10 MB');
    const [w, h] = PIXELS[film.look.aspect],
      k = Math.min(1, 1280 / Math.max(w, h)),
      kb = Math.floor((9.2e6 * 8) / 1000 / long) - 100,
      two = [
        '-vf',
        `scale=${even(w * k)}:${even(h * k)}:flags=lanczos,hqdn3d=1.2:1.2:3:3`,
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-b:v',
        `${kb}k`,
        '-pix_fmt',
        'yuv420p',
        '-passlogfile',
        film.path('build', 'pass'),
      ];
    await ffmpeg(['-i', full, ...two, '-pass', '1', '-an', '-f', 'null', '-']);
    await ffmpeg(['-i', full, ...two, '-pass', '2', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', small]);
    files.push(small);
  }
  const s = film.scenes(),
    best = s.find((x) => x.job === 'turn') ?? s.find((x) => x.job === 'break') ?? s[0]!,
    poster = film.path('out', `${name}.jpg`);
  await ffmpeg(['-ss', String(best.start + best.seconds * 0.6), '-i', master, '-frames:v', '1', '-q:v', '2', '-update', '1', poster]);
  files.push(poster);
  for (const e of ['vtt', 'srt'])
    if (film.has(`film.${e}`)) {
      writeFileSync(film.path('out', `${name}.${e}`), readFileSync(film.path(`film.${e}`)));
      files.push(film.path('out', `${name}.${e}`));
    }
  void q;
  return files;
}
/** Several pictures on one sheet, so that one look shows a scene or a film. */
export async function sheet(jpegs: Buffer[], columns: number, wide: number): Promise<Buffer> {
  const rows = Math.ceil(jpegs.length / columns);
  return ffmpeg(
    [
      '-f',
      'image2pipe',
      '-c:v',
      'mjpeg',
      '-framerate',
      '1',
      '-i',
      '-',
      '-vf',
      `scale=${even(wide / columns)}:-2:flags=area,tile=${columns}x${rows}:padding=6:color=0x808080`,
      '-frames:v',
      '1',
      '-q:v',
      '3',
      '-f',
      'mjpeg',
      '-',
    ],
    jpegs,
  );
}
