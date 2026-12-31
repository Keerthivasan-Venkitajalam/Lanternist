// From moments to files. Every scene is filmed on its own and kept, so a change costs only the scenes it touches.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { posters } from './posters.ts';
import { ffmpeg as program } from './tools.ts';
import { Theatre } from './browser.ts';
import { PIXELS, type Film } from './film.ts';
import { ffmpeg, listen, type Sound } from './gauge.ts';
import { home } from './browser.ts';
import { compose } from './sound.ts';
import { wayOf } from './way.ts';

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
const POSES: Record<string, number> = { twelves: 12, eights: 8 };
const even = (n: number) => Math.round(n / 2) * 2;
const digest = (film: Film, id: string, before: string | null, q: Quality, frames: number) => {
  const h = createHash('sha256'),
    add = (f: string) => {
      if (film.has(f)) h.update(readFileSync(film.path(f)));
    };
  add('look.json');
  for (const f of film.sources()) add(f);
  add('world.mjs');
  add(film.shotFile(id));
  // A wall of posters shows the other scenes, and a picture of one's own may do so too.
  if (film.look.medium === 'poster' && /"wall"|shoot/.test(film.has(film.shotFile(id)) ? readFileSync(film.path(film.shotFile(id)), 'utf8') : ''))
    for (const s of film.script.scenes) add(film.shotFile(s.id));
  if (before) {
    add(film.shotFile(before));
    h.update(JSON.stringify(film.script.scenes.find((s) => s.id === before)?.beats));
  }
  const s = film.script,
    me = s.scenes.find((x) => x.id === id)!;
  h.update(JSON.stringify([s.bpm, me.beats, me.words, q, frames]));
  if (['page', 'poster'].includes(film.look.medium)) {
    h.update(JSON.stringify(me.says));
    add('build/voice-times.json');
  }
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
  const long = (s: { start: number; seconds: number }) => Math.round((s.start + s.seconds) * q.fps) - Math.round(s.start * q.fps),
    jobs = scenes.map((s, i) => {
      const p = i ? scenes[i - 1]!.id : null;
      return { s, i, file: `${dir}/${s.id}-${width}-${digest(film, s.id, p, q, long(s))}.mp4` };
    }),
    todo = jobs.filter((j) => !existsSync(j.file)),
    frames = (j: (typeof jobs)[0]) => long(j.s),
    all = todo.reduce((a, j) => a + frames(j), 0);
  let done = 0;
  if (!todo.length) return jobs.map((j) => j.file);
  const th = new Theatre(film);
  await th.open();
  try {
    for (const j of todo) {
      const tmp = `${j.file}.part.mp4`,
        ff = spawn(
          program(),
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
            // Drawing is what takes time. With a thread for every core, ffmpeg holds more than a gigabyte and waits.
            '-threads',
            '3',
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
      const ended = new Promise<void>((over) => {
          ff.on('close', () => over());
          // Without this, a start that fails ends the whole process, and nobody is told.
          ff.on('error', (e) => {
            err += e.message;
            over();
          });
        }),
        a = Math.round(j.s.start * q.fps),
        n = frames(j),
        last = j.s.start + j.s.seconds - 1e-4;
      const poses = film.look.medium === 'page' || film.look.medium === 'poster' ? 0 : (POSES[wayOf(film.look.way).clock] ?? 0);
      // A draft on the processor alone: a third of the pictures, each shown three times. Enough to judge, and it gets done.
      const hold = th.soft && q.samples <= DRAFT.samples ? 3 : 1;
      let pose = -1,
        jpeg: Buffer = Buffer.alloc(0);
      for (let i = 0; i < n; i++) {
        const t = Math.max(j.s.start, (a + i) / q.fps),
          now = Math.floor((t - j.s.start) * poses + 0.01);
        // Between two poses nothing changes, so the picture is only needed once.
        if (hold > 1 ? i % hold === 0 : !poses || now !== pose) {
          pose = now;
          ({ jpeg } = await th.shoot({
            times: Array.from({ length: q.moments }, (_, k) => Math.min(last, t + (k / q.moments) * (0.5 / q.fps))),
            width,
            samples: q.samples,
            frame: a + i,
          }));
        }
        if (!ff.stdin.write(jpeg)) await Promise.race([once(ff.stdin, 'drain'), ended]);
        if (err) break;
        done++;
        if (done % 5 === 0) tell(done / all, `filming ${j.s.id}`);
      }
      ff.stdin.end();
      await ended;
      if (err || !existsSync(tmp)) throw new Error(`ffmpeg: ${err.slice(0, 300)}`);
      renameSync(tmp, j.file);
      // The last version of this scene in this size is not needed any more.
      for (const n of readdirSync(dir))
        if (n.startsWith(`${j.s.id}-${width}-`) && !j.file.endsWith(n) && /^\d+-[0-9a-f]{16}\.mp4$/.test(n.slice(j.s.id.length + 1)))
          rmSync(`${dir}/${n}`, { force: true });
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
  writeFileSync(music, compose(film, 'music'));
  const noises = film.path('build', 'noises.wav');
  writeFileSync(noises, compose(film, 'cues'));
  const long = String(film.length()),
    has = existsSync(voice),
    // Three players. While somebody speaks, the music steps back as a whole and most of all where the voice is (1 to 4 kHz),
    // a tenth of a second before the first word. The noises hardly move: they belong to the picture.
    // Each is set to a level that was measured, before anybody steps back.
    [mu, no, vo] = await Promise.all([listen(music), listen(noises), has ? listen(voice) : null]),
    set = (now: number, want: number) => `volume=${(Number.isFinite(now) && now > -70 ? want - now : 0).toFixed(2)}dB`,
    duck = (threshold: number, ratio: number) => `sidechaincompress=threshold=${threshold}:ratio=${ratio}:attack=80:release=350:makeup=1:detection=rms`,
    graph = has
      ? [
          `[2:a]${set(vo!.loud, -16)},acompressor=threshold=-22dB:ratio=2.2:attack=8:release=120:makeup=1.6,asplit=2[v][k0]`,
          '[k0]atrim=start=0.12,asetpts=PTS-STARTPTS,apad=pad_dur=0.12,asplit=4[k1][k2][k3][k4]',
          `[0:a]${set(mu.loud, -22)},highpass=f=30,acrossover=split=1000 4000[lo][mid][hi]`,
          `[lo][k1]${duck(0.02, 2)}[lo1]`,
          `[mid][k2]${duck(0.008, 5)}[mid1]`,
          `[hi][k3]${duck(0.02, 2)}[hi1]`,
          `[1:a]${set(no.peak, -8)},highpass=f=30[n0];[n0][k4]${duck(0.05, 1.6)}[n1]`,
          '[v]pan=stereo|c0=c0|c1=c0[vv]',
          '[lo1][mid1][hi1][n1][vv]amix=inputs=5:normalize=0',
        ].join(';')
      : `[0:a]${set(mu.loud, -20)},highpass=f=30[m];[1:a]${set(no.peak, -6)},highpass=f=30[n];[m][n]amix=inputs=2:normalize=0`,
    input = ['-i', music, '-i', noises, ...(has ? ['-i', voice] : [])],
    raw = film.path('build', 'raw.wav');
  // Twice: once to measure, once to set the level in one step, so that quiet places stay quiet.
  await ffmpeg([...input, '-filter_complex', `${graph}[a]`, '-map', '[a]', '-t', long, '-ar', '48000', raw]);
  const m = await listen(raw),
    gain = -14.5 - m.loud;
  await ffmpeg(['-i', raw, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.8:attack=4:release=80:level=disabled,aresample=48000`, out]);
  return listen(out);
}
export async function finish(film: Film, scenes: string[], q: Quality, name: string, product: string, tell: (what: string) => void): Promise<string[]> {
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
    // What it does not do, a real window and the last page are no picture to show the film by.
    dull = new Set(['pass', 'counter', 'depart', 'under']),
    kind = (id: string) => (film.has(`shots/${id}.json`) ? (film.read<{ picture?: string; state?: string }>(`shots/${id}.json`) ?? {}) : {}),
    fine = s.filter((x) => !dull.has(kind(x.id).picture ?? '')),
    best = fine.find((x) => kind(x.id).state === 'sort') ?? fine.find((x) => x.job === 'turn') ?? fine.find((x) => x.job === 'break') ?? fine[0] ?? s[0]!,
    poster = film.path('out', `${name}.jpg`);
  await ffmpeg(['-ss', String(best.start + best.seconds * 0.6), '-i', master, '-frames:v', '1', '-q:v', '2', '-update', '1', poster]);
  // It is the scenes once more, and large. They are still there.
  rmSync(master, { force: true });
  for (const n of readdirSync(film.path('build'))) if (n.startsWith('pass-')) rmSync(film.path('build', n), { force: true });
  files.push(poster);
  tell('making the pictures that go with it');
  // A film without them is still a film.
  try {
    files.push(...(await posters(film, name, product)));
  } catch (e) {
    writeFileSync(film.path('build', 'posters-failed.txt'), (e as Error).message);
  }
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
