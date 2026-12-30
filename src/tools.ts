// The two programs a film needs. An app that was opened by a click often does not know the PATH of a terminal, so the usual places are looked through as well.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

const win = process.platform === 'win32',
  mac = process.platform === 'darwin',
  env = process.env,
  first = (list: (string | undefined)[]) => list.find((x): x is string => !!x && existsSync(x)),
  onPath = (names: string[]) => (env.PATH ?? env.Path ?? '').split(delimiter).flatMap((d) => (d ? names.map((n) => join(d.replace(/^"|"$/g, ''), n)) : []));
let ff: string | undefined;
export function ffmpegPath(): string | undefined {
  if (ff && existsSync(ff)) return ff;
  const name = win ? 'ffmpeg.exe' : 'ffmpeg',
    local = env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'),
    store = join(local, 'Microsoft', 'WinGet', 'Packages');
  let packed: string | undefined;
  try {
    packed = createRequire(import.meta.url)('ffmpeg-static') as string;
  } catch {}
  const winget = () => {
    // After `winget install` the PATH of programs that are already open is still the old one.
    try {
      for (const d of readdirSync(store).filter((x) => /ffmpeg/i.test(x)))
        for (const e of readdirSync(join(store, d))) {
          const f = join(store, d, e, 'bin', name);
          if (existsSync(f)) return f;
        }
    } catch {}
    return undefined;
  };
  ff = first([
    env.LANTERNIST_FFMPEG,
    ...onPath([name]),
    ...(win
      ? [
          join(local, 'Microsoft', 'WinGet', 'Links', name),
          winget(),
          join(homedir(), 'scoop', 'shims', name),
          'C:\\ProgramData\\chocolatey\\bin\\ffmpeg.exe',
          'C:\\ffmpeg\\bin\\ffmpeg.exe',
        ]
      : [
          '/opt/homebrew/bin/ffmpeg',
          '/usr/local/bin/ffmpeg',
          '/usr/bin/ffmpeg',
          '/snap/bin/ffmpeg',
          '/home/linuxbrew/.linuxbrew/bin/ffmpeg',
          join(homedir(), '.local/bin/ffmpeg'),
        ]),
    packed,
  ]);
  return ff;
}
const FFMPEG = win ? 'winget install Gyan.FFmpeg' : mac ? 'brew install ffmpeg' : 'sudo apt install ffmpeg',
  BROWSER = win ? 'winget install Google.Chrome' : mac ? 'brew install --cask google-chrome' : 'sudo apt install chromium';
export const ffmpeg = () => {
  const f = ffmpegPath();
  if (!f) throw new Error(`ffmpeg is not on this computer. Ask the person whether you may run: ${FFMPEG}. Or name one in LANTERNIST_FFMPEG.`);
  return f;
};
/** Browsers of the Chrome family, besides the ones Playwright knows. */
export const browsers = (): string[] => {
  const p = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter((x): x is string => !!x);
  return (
    win
      ? p.flatMap((d) =>
          [
            'Google\\Chrome\\Application\\chrome.exe',
            'Microsoft\\Edge\\Application\\msedge.exe',
            'BraveSoftware\\Brave-Browser\\Application\\brave.exe',
            'Chromium\\Application\\chrome.exe',
          ].map((x) => join(d, x)),
        )
      : mac
        ? ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium', 'Arc'].flatMap((n) => [
            `/Applications/${n}.app/Contents/MacOS/${n}`,
            join(homedir(), `Applications/${n}.app/Contents/MacOS/${n}`),
          ])
        : onPath(['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge-stable', 'microsoft-edge', 'brave-browser']).concat(
            '/snap/bin/chromium',
          )
  ).filter((x) => existsSync(x));
};
export const noBrowser = (tried: string[]) =>
  `No browser of the Chrome family could be opened. Ask the person whether you may run: ${BROWSER}. Or name one in LANTERNIST_BROWSER.${tried.length ? `\n${[...new Set(tried)].slice(0, 4).join('\n')}` : ''}`;
/** What is missing, said once and before any work, instead of halfway through a film. */
export function missing(): string[] {
  const out: string[] = [];
  const f = ffmpegPath();
  if (!f) out.push(`ffmpeg, which puts the pictures together: ${FFMPEG}`);
  else {
    const r = spawnSync(f, ['-hide_banner', '-encoders'], { encoding: 'utf8', windowsHide: true, timeout: 8000 });
    // Only when it could be asked. A start that failed says nothing about what it can do.
    if (r.status === 0 && !r.stdout.includes('libx264')) out.push(`an ffmpeg that can write H.264. The one in ${f} was built without libx264: ${FFMPEG}`);
  }
  if (
    !(env.LANTERNIST_BROWSER && existsSync(env.LANTERNIST_BROWSER)) &&
    !browsers().length &&
    !existsSync(join(homedir(), win ? 'AppData/Local/ms-playwright' : mac ? 'Library/Caches/ms-playwright' : '.cache/ms-playwright'))
  )
    out.push(`Chrome, Edge or another browser of that family, which draws them: ${BROWSER}`);
  return out;
}
/** A path as agents write it: in quotes, with a space behind it, as an address, from the home folder, or as Git Bash says it on Windows. */
export function pathOf(given: string): string {
  let p = given
    .trim()
    .replace(/^(["'`])(.*)\1$/, '$2')
    .trim();
  if (/^file:\/\//i.test(p))
    try {
      p = fileURLToPath(p);
    } catch {}
  if (/^~(?=$|[\\/])/.test(p)) p = join(homedir(), p.slice(1));
  if (win) p = p.replace(/^\/(?:mnt\/|cygdrive\/)?([a-z])(?=\/|$)/i, (_, d: string) => `${d.toUpperCase()}:`).replace(/^([A-Z]:)$/, '$1\\');
  // Git Bash has its own /tmp. On this computer it is the folder for temporary files.
  if (win && /^\/tmp(?=\/|$)/.test(p) && !existsSync(p)) p = join(tmpdir(), p.slice(4));
  return p;
}
