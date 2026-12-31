// Opens the browser that is on this computer, with one film in it, and gives back pictures.
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type CDPSession, type Page } from 'playwright-core';
import FONTS from './fonts.json' with { type: 'json' };
import { browsers, noBrowser } from './tools.ts';
import { ASPECT, forStage, type Film, type SceneFile } from './film.ts';
import { said } from './voice.ts';

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
export const home = (() => {
  let d = dirname(fileURLToPath(import.meta.url));
  while (!existsSync(join(d, 'package.json'))) d = dirname(d);
  return join(d, 'dist');
})();
const css = () =>
  FONTS.map((f) =>
    (f as { variable?: boolean }).variable
      ? `@font-face{font-family:"${f.name}";src:url(/fonts/${f.id}-latin-wght-normal.woff2);font-weight:100 900}`
      : (f as { weights: string[] }).weights
          .map((w) => `@font-face{font-family:"${f.name}";src:url(/fonts/${f.id}-latin-${w}-normal.woff2);font-weight:${w}}`)
          .join(''),
  ).join('');
const inside = (root: string, p: string) => {
  const f = resolve(root, `.${p}`);
  return (f === root || f.startsWith(root + sep)) && existsSync(f) && statSync(f).isFile() ? f : null;
};

// On every answer, because a worker or a frame brings its own rules. WebSockets do not pass through the route below; this closes them too.
const CLOSED =
  "default-src 'self' data: blob:; connect-src 'self' data: blob:; img-src 'self' data: blob:; script-src 'self' blob:; style-src 'self' 'unsafe-inline'; worker-src blob:; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; sandbox allow-scripts allow-same-origin";
/** Waits for the page, but not for ever: a film with an endless loop in it must not hold up everything else. */
const within = <T>(work: Promise<T>, seconds: number, what: string) => {
  let t: NodeJS.Timeout;
  return Promise.race([
    work,
    new Promise<never>((_, no) => {
      t = setTimeout(
        () =>
          no(
            new Error(
              `${what} took longer than ${seconds} seconds. Is there a loop that never ends, or a hundred thousand things? If not, this computer is very busy: close other programs and try again.`,
            ),
          ),
        seconds * 1000,
      );
    }),
  ]).finally(() => clearTimeout(t));
};

// A browser writes a profile of up to 50 MB. It goes into a folder that carries the number of this process, so that nothing of a run that was cut off stays for ever.
const DENS = join(tmpdir(), 'lanternist-browsers');
let dens = 0;
function sweep() {
  try {
    for (const d of readdirSync(DENS)) {
      const pid = Number(d.split('-')[0]),
        old = Date.now() - statSync(join(DENS, d)).mtimeMs > 2 * 864e5;
      let lives = pid === process.pid;
      if (!lives)
        try {
          process.kill(pid, 0);
          lives = true;
        } catch (e) {
          lives = (e as NodeJS.ErrnoException).code === 'EPERM';
        }
      if (!lives || old) rmSync(join(DENS, d), { recursive: true, force: true });
    }
  } catch {}
}
export interface Picture {
  jpeg: Buffer;
  info: Info;
}
export interface Info {
  t: number;
  scene: string;
  boxes: {
    text: string;
    role: string;
    x: number;
    y: number;
    w: number;
    h: number;
    size: number;
    ink: string;
    k: number;
    contrast?: number;
    over?: number;
    near?: number;
  }[];
  subject?: { x: number; y: number; w: number; h: number; inside: number };
  /** Where the camera stands, in a solid scene. */
  view?: { yaw: number; pitch: number; wide: number; at: [number, number, number]; set: string };
  /** Real text on things in the picture, and how high its letters are, as a share of the picture. */
  prints?: { text: string; high: number; cut?: number }[];
  /** Pictures of the real thing: how many pixels of the film one of theirs gets, along a line. */
  photos?: { file: string; sharp: number; wide?: number; near?: number; part?: boolean }[];
  /** How large the hero stands in the picture. */
  hero?: number;
  /** Of a page: the colour behind it, how many of its texts are faded away, and whether it is seen from an angle. */
  ground?: string;
  faint?: [number, number];
  /** The thing marked data-hero has no size of its own. */
  hollow?: boolean;
  /** A light stands on one part of the page. */
  lit?: boolean;
  /** What happened in the air of a page: become, beam, parade, apart. */
  did?: string[];
  shape?: string;
  covered?: string;
  whites?: number;
  plan?: boolean;
  stood?: number;
  laid?: string;
  over?: string;
  across?: string;
  halved?: string;
  taken?: number;
  bare?: boolean;
  boxed?: string;
  pasted?: string;
  /** Where the thing of the film stands in the picture, in shares of it. */
  frame?: { x: number; y: number; w: number; h: number };
  deep?: boolean;
  triangles: number;
}
interface Drawn {
  url: string;
  dom?: { w: number; h: number };
  info: Info;
}
export interface Shoot {
  /** Only the numbers, no picture. */
  blind?: boolean;
  times: number[];
  width: number;
  samples: number;
  frame?: number;
  quality?: number;
  measure?: boolean;
  /** false: without the words of the script. */
  words?: boolean;
}

export class Theatre {
  private browser?: Browser;
  private page?: Page;
  private lens?: CDPSession;
  private server?: Server;
  private den?: string;
  gpu = '?';
  problems: string[] = [];
  constructor(readonly film: Film) {}
  /** Any browser of the Chrome family that is installed. The film needs nothing newer. */
  /** A browser without the stage in it. */
  async bare() {
    this.browser = await this.launch();
    return this.browser;
  }
  private async launch() {
    const args = [
      '--ignore-gpu-blocklist',
      '--enable-gpu',
      '--force_high_performance_gpu',
      ...(process.env.LANTERNIST_SOFTWARE
        ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
        : process.platform === 'win32'
          ? ['--use-angle=d3d11']
          : []),
    ];
    const tried: string[] = [];
    sweep();
    this.den = join(DENS, `${process.pid}-${++dens}`);
    mkdirSync(this.den, { recursive: true });
    const names = ['TEMP', 'TMP', 'TMPDIR'] as const,
      before = names.map((n) => process.env[n]),
      real = tmpdir();
    for (const n of names) process.env[n] = this.den;
    try {
      return await this.any(args, tried);
    } finally {
      names.forEach((n, i) => {
        // Two that open at the same time must not leave each other's folder behind.
        const was = before[i]?.startsWith(DENS) ? real : before[i];
        if (was === undefined) delete process.env[n];
        else process.env[n] = was.startsWith(DENS) ? dirname(DENS) : was;
      });
    }
  }
  private async any(args: string[], tried: string[]) {
    for (const how of [
      ...(process.env.LANTERNIST_BROWSER ? [{ executablePath: process.env.LANTERNIST_BROWSER }] : []),
      { channel: 'chrome' },
      { channel: 'msedge' },
      {},
      ...browsers().map((executablePath) => ({ executablePath })),
    ])
      try {
        return await chromium.launch({ ...how, args });
      } catch (e) {
        tried.push((e as Error).message.split('\n')[0]!);
      }
    throw new Error(noBrowser(tried));
  }
  async open() {
    const dir = resolve(this.film.dir),
      dist = resolve(home);
    this.server = createServer(async (q, r) => {
      let p: string;
      try {
        p = decodeURIComponent((q.url ?? '/').split('?')[0]!);
      } catch {
        r.writeHead(400);
        return r.end();
      }
      r.setHeader('content-security-policy', CLOSED);
      let f = p.startsWith('/film/') ? inside(dir, p.slice(5)) : p === '/stage.js' || p.startsWith('/fonts/') ? inside(dist, p) : null;
      if (p === '/') {
        r.writeHead(200, { 'content-type': 'text/html' });
        return r.end(
          `<!doctype html><meta charset="utf-8"><title>stage</title><style>${css()}body{margin:0;background:#000}</style><script type="module" src="/stage.js"></script>`,
        );
      }
      // A file that was written a moment ago is sometimes still in the hands of the virus scanner, and then Windows says it is not there.
      for (let i = 0; !f && i < 3 && p.startsWith('/film/'); i++) {
        await new Promise((ok) => setTimeout(ok, 60));
        f = inside(dir, p.slice(5));
      }
      if (!f) {
        r.writeHead(404);
        return r.end();
      }
      r.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      // What a shot imports is as new as the shot itself.
      const mark = p.startsWith('/film/') && p.endsWith('.mjs') ? (q.url ?? '').split('?')[1] : undefined;
      if (mark) return r.end(readFileSync(f, 'utf8').replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"?]+\.m?js)\2/g, `$1$2$3?${mark}$2`));
      createReadStream(f).pipe(r);
    });
    await new Promise<void>((ok) => this.server!.listen(0, '127.0.0.1', ok));
    this.browser = await this.launch();
    const context = await this.browser.newContext({ serviceWorkers: 'block' });
    await context.addInitScript(() => {
      for (const k of ['RTCPeerConnection', 'webkitRTCPeerConnection', 'WebTransport']) delete (globalThis as Record<string, unknown>)[k];
    });
    const at = `http://127.0.0.1:${(this.server.address() as { port: number }).port}`;
    // A film is code that an agent wrote. It gets this folder and nothing else: no other address is reachable from the page.
    // The rule is on the whole browser window, so that a second page has it as well.
    await context.route('**/*', (route) => {
      let okay = false;
      try {
        const u = new URL(route.request().url());
        okay = (u.origin === at && !u.username && !u.password) || u.protocol === 'data:' || u.protocol === 'blob:';
      } catch {}
      return okay ? route.continue() : route.abort();
    });
    this.page = await context.newPage();
    await this.page.setViewportSize({ width: 1920, height: 1920 });
    this.lens = await context.newCDPSession(this.page);
    this.page.on('requestfailed', (x) => this.problems.push(`${new URL(x.url()).pathname}: ${x.failure()?.errorText ?? 'not fetched'}`));
    this.page.on('pageerror', (e) => this.problems.push(e.message));
    this.page.on('console', (m) => {
      // The shader compiler of Windows talks about its own rounding on every start.
      if (/warning X\d{4}/.test(m.text())) return;
      // Without a graphics card Chrome remarks that reading a picture back is slow. It is not a fault of the scene.
      if (/GL Driver Message \(OpenGL, Performance,/.test(m.text())) return;
      if (m.type() === 'error' || m.type() === 'warning') this.problems.push(m.text().slice(0, 500));
    });
    await this.page.goto(at);
    await this.page
      .waitForFunction(() => 'stage' in window, null, { timeout: 90000 })
      .catch(() => {
        throw new Error(
          `The browser did not get ready in 90 seconds. This computer is probably busy or short of memory: close other programs and try again.${this.problems.length ? ` It said: ${this.problems[0]}` : ''}`,
        );
      });
    return this.load();
  }
  /** Reads the film again, after a file changed. */
  async load(as: { W?: number; words?: Record<string, SceneFile['words']> } = {}) {
    this.problems = [];
    const f = this.film,
      look = f.look,
      scenes = f.scenes().map(({ id, start, seconds, words, says }) => ({
        id,
        start,
        seconds,
        words: as.words?.[id] ?? words ?? [],
        said: said(f, id, start, seconds, says),
        ...(f.shotFile(id).endsWith('.json') ? { data: true } : {}),
      })),
      own = f.has('world.mjs');
    const missing = scenes.filter((s) => !f.has(f.shotFile(s.id))).map((s) => s.id);
    if (!own && look.medium !== 'poster') throw new Error('film/world.mjs is not there yet');
    const there = scenes.filter((s) => !missing.includes(s.id));
    if (!there.length) throw new Error('There is no shot yet. Write film/shots/<scene id>.mjs');
    const ask = { base: '/film/', W: as.W ?? ASPECT[look.aspect], scenes: there, look: forStage(look), stamp: Date.now(), world: own };
    let r: { gpu: string; world: string[]; sets: string[] };
    try {
      r = (await within(
        this.page!.evaluate((x) => (window as unknown as { stage: { load(x: unknown): Promise<never> } }).stage.load(x), ask),
        process.env.CI ? 120 : 45,
        'Building film/world.mjs',
      )) as never;
    } catch (e) {
      throw new Error(this.spelling() ?? this.clean(e as Error));
    }
    this.gpu = r.gpu;
    return { ...r, missing };
  }
  /** The browser does not say in which line a file cannot be read. Node does, and only reads it. */
  private spelling(): string | null {
    const f = this.film,
      files = [
        'world.mjs',
        ...(f.has('script.json')
          ? f
              .scenes()
              .map((s) => f.shotFile(s.id))
              .filter((x) => x.endsWith('.mjs'))
          : []),
        ...f.sources().filter((x) => /\.m?js$/.test(x)),
      ].filter((x) => f.has(x));
    for (const x of files) {
      const r = spawnSync(process.execPath, ['--check', f.path(x)], { encoding: 'utf8', windowsHide: true, timeout: 8000 });
      if (r.status && /SyntaxError/.test(r.stderr)) {
        const l = r.stderr.split(/\r?\n/),
          line = /:(\d+)$/.exec(l[0] ?? '')?.[1];
        return `film/${x}${line ? `:${line}` : ''} cannot be read: ${l.find((q) => q.includes('SyntaxError')) ?? ''}\n${l.slice(1, 3).join('\n')}`;
      }
    }
    return null;
  }
  /** Errors of the page, with the film's own files and lines, and without the noise. */
  private clean(e: Error) {
    const lines = e.message.replace(/^page\.evaluate: /, '').split('\n'),
      own = lines
        .filter((l) => l.includes('/film/'))
        .map((l) =>
          l
            .replace(/https?:\/\/[^/]+\/film\//g, 'film/')
            .replace(/\?\d+/g, '')
            .trim(),
        );
    return [lines[0], ...own, ...this.problems.slice(0, 3)].filter((x, i, a) => x && a.indexOf(x) === i).join('\n');
  }
  /** Without a graphics card the processor draws, many times slower. */
  get soft() {
    return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(this.gpu);
  }
  async shoot(q: Shoot): Promise<Picture> {
    // An eighth of the light rays: some grain in the shadows, and a film that ever gets finished.
    const ask = this.soft ? { ...q, samples: Math.max(4, Math.round(q.samples / 8)), times: q.times.slice(0, 2) } : q,
      patience = this.soft ? 160 : 40;
    for (let tries = 0; ; tries++) {
      let wait: NodeJS.Timeout | undefined,
        slow = false;
      const r = await Promise.race([
        this.page!.evaluate(async (a) => {
          const s = (window as unknown as { stage: { render(a: unknown): Promise<Drawn>; lost(): boolean } }).stage;
          const x = await s.render(a);
          return s.lost() ? null : x;
        }, ask),
        new Promise<null>((ok) => {
          wait = setTimeout(() => {
            slow = true;
            ok(null);
          }, patience * 1000);
        }),
      ])
        .catch((e: Error) => {
          if (/crash|closed|Target/.test(e.message)) return null;
          throw new Error(this.clean(e));
        })
        .finally(() => clearTimeout(wait));
      if (r?.dom) return ask.blind ? { jpeg: Buffer.alloc(0), info: r.info } : this.photograph(ask, r);
      if (r) return { jpeg: Buffer.from(r.url.slice(r.url.indexOf(',') + 1), 'base64'), info: r.info };
      if (slow && (ask.measure || tries)) {
        await this.close();
        throw new Error(
          `Second ${ask.times[0]!.toFixed(1)} of the film took longer than ${patience} seconds for one picture. Is there a loop in play or draw that never ends there, or a hundred thousand things? If not, this computer is very busy: close other programs and try again.`,
        );
      }
      if (tries > 2) throw new Error(`The graphics card gave no picture at second ${ask.times[0]}. Fewer samples or fewer things may help.`);
      await this.close();
      await this.open();
    }
  }
  /** When there is nothing to see but the empty place, for more than a moment. A few pictures of a scene fall beside it. */
  async empty(from: number, to: number): Promise<number[]> {
    const out: number[] = [],
      step = 0.2;
    let before = false;
    for (let t = from; t < to; t += step) {
      const { info } = await this.shoot({ times: [t], width: 320, samples: 1, measure: true, blind: true });
      if (info.bare && before) out.push(t);
      before = !!info.bare;
    }
    return out;
  }
  /** A page of html stands in the window. It is photographed as it is, and measured on the photographs. */
  private async photograph(ask: Shoot, r: Drawn): Promise<Picture> {
    const { w, h } = r.dom!,
      take = async (quality: number) => {
        const { data } = await within(
          this.lens!.send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: w, height: h, scale: 1 }, optimizeForSpeed: true }),
          30,
          'A photograph of the page',
        );
        return data;
      },
      full = await take(Math.round((ask.quality ?? 0.95) * 100));
    if (ask.measure) {
      await this.page!.evaluate((a) => (window as unknown as { stage: { lay(a: unknown, words: boolean): unknown } }).stage.lay(a, false), ask);
      const bare = await take(90);
      r.info.boxes = await this.page!.evaluate(
        ([b, x, y]) =>
          (window as unknown as { stage: { weigh(b: unknown, x: string, y: string): Promise<Info['boxes']> } }).stage.weigh(
            b,
            `data:image/jpeg;base64,${x}`,
            `data:image/jpeg;base64,${y}`,
          ),
        [r.info.boxes, bare, full] as const,
      );
    }
    return { jpeg: Buffer.from(full, 'base64'), info: r.info };
  }
  /** A picture that goes with the film. */
  async poster(p: { w: number; h: number } & Record<string, unknown>): Promise<Buffer> {
    await within(
      this.page!.evaluate((x) => (window as unknown as { stage: { poster(x: unknown): Promise<void> } }).stage.poster(x), p),
      30,
      'A poster',
    );
    const { data } = await this.lens!.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: p.w, height: p.h, scale: 1 } });
    return Buffer.from(data, 'base64');
  }
  /** Every thing the world returned, by itself. */
  async inventory(most = 12): Promise<{ name: string; parts: number; stuffs: number; blank: boolean; size: number; low: number; jpeg: Buffer }[]> {
    const out: { name: string; parts: number; stuffs: number; blank: boolean; size: number; low: number; jpeg: Buffer }[] = [];
    for (let i = 0; i < most; i++) {
      const r = await within(
        this.page!.evaluate(
          (k) =>
            (
              window as unknown as {
                stage: {
                  thing(
                    i: number,
                    w: number,
                  ): Promise<{ name: string; parts: number; stuffs: number; blank: boolean; size: number; low: number; url: string } | null>;
                };
              }
            ).stage.thing(k, 640),
          i,
        ),
        40,
        'A picture of one thing',
      ).catch((e: Error) => {
        throw new Error(this.clean(e));
      });
      if (!r) break;
      const { url, ...rest } = r;
      out.push({ ...rest, jpeg: Buffer.from(url.slice(url.indexOf(',') + 1), 'base64') });
    }
    return out;
  }
  async close() {
    const b = this.browser,
      s = this.server;
    await Promise.race([b?.close().catch(() => {}), new Promise((ok) => setTimeout(ok, 4000).unref())]);
    s?.closeAllConnections();
    s?.close();
    if (this.den) await rm(this.den, { recursive: true, force: true, maxRetries: 4, retryDelay: 120 }).catch(() => {});
  }
}
export const readText = (p: string) => readFileSync(p, 'utf8');
