// The voice. A person's recording, or the voice this computer already has. Every phrase is put where its picture is.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Film, Script } from './film.ts';
import { again, ffmpeg } from './gauge.ts';
import { wav } from './sound.ts';
import { fault, quantile, speech, type Fault } from './words.ts';

const RATE = 48000;
export interface Said {
  scene: string;
  at: number;
  text: string;
  say: string;
}
export const phrases = (film: Film): Said[] =>
  film.scenes().flatMap((s) => [...s.says].sort((a, b) => a.at - b.at).map((p) => ({ scene: s.id, at: s.start + p.at, text: p.text, say: p.say ?? p.text })));
/** The words alone, one phrase a line, to read aloud or to paste into a voice program. */
export const toRead = (film: Film) => {
  let last = '';
  return phrases(film)
    .map((p) => {
      const gap = last && last !== p.scene ? '\n' : '';
      last = p.scene;
      return `${gap}${p.say}`;
    })
    .join('\n');
};
async function samples(file: string, clean = true): Promise<Float32Array> {
  const b = await ffmpeg([
    '-i',
    file,
    ...(clean ? ['-af', 'highpass=f=65,acompressor=threshold=-24dB:ratio=2.2:attack=8:release=140,loudnorm=I=-17:TP=-2:LRA=9'] : []),
    '-ac',
    '1',
    '-ar',
    String(RATE),
    '-f',
    'f32le',
    '-',
  ]);
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}
export interface Pause {
  from: number;
  to: number;
}
/** The quiet places in a recording. */
export function pauses(x: Float32Array, rate = RATE): { list: Pause[]; start: number; end: number } {
  const step = rate / 100,
    n = Math.floor(x.length / step),
    e = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < step; j++) s += x[i * step + j]! ** 2;
    e[i] = 10 * Math.log10(s / step + 1e-9);
  }
  const loud = quantile([...e], 0.9),
    floor = quantile([...e], 0.05),
    lim = Math.max(loud - 32, Math.min(loud - 18, floor + 8));
  let start = 0,
    end = n - 1;
  while (start < n && e[start]! < lim) start++;
  while (end > start && e[end]! < lim) end--;
  const list: Pause[] = [];
  let a = -1;
  for (let i = start; i <= end; i++) {
    if (e[i]! < lim) {
      if (a < 0) a = i;
    } else if (a >= 0) {
      if (i - a >= 9) list.push({ from: a / 100, to: i / 100 });
      a = -1;
    }
  }
  return { list, start: start / 100, end: (end + 1) / 100 };
}
/** Which pause ends which phrase. No speech model: long pauses, and phrases that take about as long as their syllables need. */
export function align(texts: string[], p: { list: Pause[]; start: number; end: number }): { from: number; to: number }[] {
  const n = texts.length,
    m = p.list.length;
  if (n === 1) return [{ from: p.start, to: p.end }];
  if (m < n - 1) throw new Error(`The recording has ${m} pauses and the script needs ${n - 1}. Leave a short pause after every sentence, or record it again`);
  const need = texts.map(speech),
    quiet = p.list.reduce((a, q) => a + q.to - q.from, 0),
    k = (p.end - p.start - quiet * 0.8) / need.reduce((a, b) => a + b, 0),
    usual = quantile(
      p.list.map((q) => q.to - q.from),
      0.5,
    );
  const talk = (a: number, b: number) => {
      let s = b - a;
      for (const q of p.list) if (q.from >= a && q.to <= b) s -= (q.to - q.from) * 0.8;
      return s;
    },
    cost = (i: number, a: number, b: number) => {
      const d = talk(a, b),
        e = need[i]! * k;
      return Math.log(Math.max(0.05, d) / e) ** 2 * (0.6 + e);
    },
    gift = (j: number) => 0.55 * Math.log((p.list[j]!.to - p.list[j]!.from) / usual);
  const best: number[][] = Array.from({ length: n - 1 }, () => new Array<number>(m).fill(Infinity)),
    back: number[][] = best.map(() => new Array<number>(m).fill(-1));
  for (let j = 0; j < m; j++) best[0]![j] = cost(0, p.start, p.list[j]!.from) - gift(j);
  for (let i = 1; i < n - 1; i++)
    for (let j = i; j < m; j++)
      for (let h = i - 1; h < j; h++) {
        const c = best[i - 1]![h]! + cost(i, p.list[h]!.to, p.list[j]!.from) - gift(j);
        if (c < best[i]![j]!) {
          best[i]![j] = c;
          back[i]![j] = h;
        }
      }
  let j = 0,
    low = Infinity;
  for (let h = n - 2; h < m; h++) {
    const c = best[n - 2]![h]! + cost(n - 1, p.list[h]!.to, p.end);
    if (c < low) {
      low = c;
      j = h;
    }
  }
  const cuts = [j];
  for (let i = n - 2; i > 0; i--) {
    j = back[i]![j]!;
    cuts.unshift(j);
  }
  return texts.map((_, i) => ({ from: i ? p.list[cuts[i - 1]!]!.to : p.start, to: i < n - 1 ? p.list[cuts[i]!]!.from : p.end }));
}
/** The voice this computer has. Every film is timed with it. It stays in the finished one if nobody hands in a better one. */
async function speak(lines: string[], dir: string): Promise<string[]> {
  mkdirSync(dir, { recursive: true });
  const files = lines.map((_, i) => join(dir, `${i}.wav`)),
    run = (cmd: string, args: string[], input = '') => again(() => start(cmd, args, input)),
    start = (cmd: string, args: string[], input: string) =>
      new Promise<void>((ok, no) => {
        const p = spawn(cmd, args, { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
        let e = '';
        p.stderr.on('data', (b) => {
          e += b;
        });
        p.on('error', no);
        p.on('close', (c) => (c ? no(new Error(e.slice(0, 300))) : ok()));
        p.stdin.end(input);
      });
  if (process.platform === 'win32') {
    writeFileSync(join(dir, 'lines.json'), JSON.stringify(lines));
    await run(
      'powershell',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        "$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Speech;$d=$env:LANTERNIST_VOICE;$s=New-Object System.Speech.Synthesis.SpeechSynthesizer;$s.Rate=0;$i=0;foreach($l in (Get-Content -Raw -Encoding UTF8 (Join-Path $d 'lines.json')|ConvertFrom-Json)){$s.SetOutputToWaveFile((Join-Path $d \"$i.wav\"));$s.Speak($l);$i++};$s.Dispose()",
      ].map((a) => a.replace('$env:LANTERNIST_VOICE', `'${dir.replace(/'/g, "''")}'`)),
    );
  } else
    for (const [i, l] of lines.entries())
      if (process.platform === 'darwin') await run('say', ['-o', files[i]!, '--data-format=LEI16@22050', '-f', '-'], l);
      else await run('espeak-ng', ['-w', files[i]!, '--stdin'], l);
  return files;
}
export interface VoiceResult {
  phrases: { scene: string; text: string; at: number; end: number }[];
  faults: Fault[];
  how: string;
}
/** `fit` is told how long every phrase really is, before it is laid down: a film whose times are worked out can follow the voice. */
export async function layVoice(film: Film, file?: string, follow?: (seconds: number[]) => void): Promise<VoiceResult> {
  let list = phrases(film);
  const faults: Fault[] = [],
    placed: VoiceResult['phrases'] = [];
  let parts: Float32Array[] = [];
  if (file) {
    if (!existsSync(file)) throw new Error(`${file} is not there`);
    const x = await samples(file),
      cuts = align(
        list.map((p) => p.say),
        pauses(x),
      );
    parts = cuts.map((c, i) => {
      const p = cuts[i - 1],
        n = cuts[i + 1],
        a = Math.max(p ? (p.to + c.from) / 2 : 0, c.from - 0.12),
        b = Math.min(n ? (c.to + n.from) / 2 : x.length / RATE, c.to + 0.3);
      return x.slice(Math.round(a * RATE), Math.round(b * RATE));
    });
  } else {
    const dir = film.path('build', 'voice');
    rmSync(dir, { recursive: true, force: true });
    parts = await Promise.all(
      (
        await speak(
          list.map((p) => p.say),
          dir,
        )
      ).map(async (f) => {
        const x = await samples(f, false),
          q = pauses(x);
        let e = 0;
        for (const v of x) e = Math.max(e, Math.abs(v));
        return x.slice(Math.round(q.start * RATE), Math.round((q.end + 0.1) * RATE)).map((v) => (v / (e || 1)) * 0.55);
      }),
    );
  }
  if (follow) {
    follow(parts.map((x) => +(x.length / RATE).toFixed(3)));
    list = phrases(film);
  }
  const long = film.length(),
    out = new Float32Array(Math.round(long * RATE));
  let end = 0;
  list.forEach((p, i) => {
    // A breath too early is put right here. More than that is a matter for the script.
    if (p.at < end + 0.06 && end - p.at < 0.35) p.at = end + 0.06;
    const x = parts[i]!,
      a = Math.round(p.at * RATE),
      d = x.length / RATE;
    if (p.at < end - 0.08)
      faults.push(
        fault(
          `${p.scene}: "${p.text}"`,
          `It starts ${(end - p.at).toFixed(1)} s before the phrase before it is over`,
          'Move it later, or give the scene more beats',
        ),
      );
    end = p.at + d;
    placed.push({ scene: p.scene, text: p.text, at: +p.at.toFixed(2), end: +end.toFixed(2) });
    for (let j = 0; j < x.length && a + j < out.length; j++) out[a + j]! += x[j]! * Math.min(1, j / 400, (x.length - j) / 1600);
  });
  if (end > long - 0.3) faults.push(fault('voice', 'The last phrase is cut off', 'Give the last scene more beats'));
  mkdirSync(film.path('build'), { recursive: true });
  writeFileSync(film.path('build', 'voice.wav'), wav(out, 1));
  // How loud it is, thirty times a second: a line of the voice in the picture is the real one.
  const step = RATE / 30,
    loud = Array.from({ length: Math.ceil(out.length / step) }, (_, i) => {
      let e = 0;
      const a = Math.round(i * step);
      for (let j = a; j < a + step && j < out.length; j += 4) e += out[j]! ** 2;
      return Math.sqrt(e / (step / 4));
    }),
    top = Math.max(0.001, quantile(loud, 0.98));
  film.write('build/voice-times.json', JSON.stringify({ phrases: placed, loud: loud.map((x) => +Math.min(1, x / top).toFixed(2)) }));
  const clock = (t: number, c = '.') => new Date(Math.max(0, t) * 1000).toISOString().slice(11, 23).replace('.', c),
    show = placed.map((p, i) => ({ ...p, end: Math.min(p.end + 0.6, (placed[i + 1]?.at ?? long) - 0.08) }));
  film.write('film.vtt', `WEBVTT\n${show.map((c) => `\n${clock(c.at)} --> ${clock(c.end)}\n${c.text}\n`).join('')}`);
  film.write('film.srt', show.map((c, i) => `${i + 1}\n${clock(c.at, ',')} --> ${clock(c.end, ',')}\n${c.text}\n`).join('\n'));
  return {
    phrases: placed,
    faults,
    how: file ? 'a recording' : 'the voice of this computer. It is heard in the finished film unless a recording is handed in',
  };
}
void readFileSync;
/** What a scene says, for the picture: with the times of the real voice when there is one, or as long as a person needs. */
export function said(film: Film, id: string, start: number, seconds: number, says: Script['scenes'][number]['says']) {
  let real: { phrases: VoiceResult['phrases']; loud: number[] } | undefined;
  if (film.has('build/voice-times.json'))
    try {
      real = film.read('build/voice-times.json');
    } catch {}
  const lines = says.map((p) => {
    const r = real?.phrases.find((q) => q.scene === id && q.text === p.text && Math.abs(q.at - start - p.at) < 0.5);
    return { text: p.text, from: p.at, to: r ? r.end - start : p.at + speech(p.say ?? p.text) };
  });
  // A voice from before the script was changed is not this one.
  const same =
    !!real &&
    real.phrases.filter((q) => q.scene === id).length === says.length &&
    says.every((p) => real!.phrases.some((q) => q.scene === id && q.text === p.text));
  return { lines, ...(same && says.length ? { loud: real!.loud.slice(Math.round(start * 30), Math.round((start + seconds) * 30)) } : {}) };
}
