// Opens the browser that is on this computer, with one film in it, and gives back pictures.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright-core';
import FONTS from './fonts.json' with { type: 'json' };
import { ASPECT, forStage, type Film } from './film.ts';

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

export interface Picture {
  jpeg: Buffer;
  info: Info;
}
export interface Info {
  t: number;
  scene: string;
  boxes: { text: string; role: string; x: number; y: number; w: number; h: number; size: number; ink: string; k: number; contrast?: number }[];
  subject?: { x: number; y: number; w: number; h: number; inside: number };
  /** Real text on things in the picture, and how high its letters are, as a share of the picture. */
  prints?: { text: string; high: number }[];
  triangles: number;
}
export interface Shoot {
  times: number[];
  width: number;
  samples: number;
  frame?: number;
  quality?: number;
  measure?: boolean;
}

export class Theatre {
  private browser?: Browser;
  private page?: Page;
  private server?: Server;
  gpu = '?';
  problems: string[] = [];
  constructor(readonly film: Film) {}
  /** Any browser of the Chrome family that is installed. The film needs nothing newer. */
  private async launch() {
    const args = ['--ignore-gpu-blocklist', '--enable-gpu', '--force_high_performance_gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])];
    const tried: string[] = [];
    for (const how of [
      ...(process.env.LANTERNIST_BROWSER ? [{ executablePath: process.env.LANTERNIST_BROWSER }] : []),
      { channel: 'chrome' },
      { channel: 'msedge' },
      {},
    ])
      try {
        return await chromium.launch({ ...how, args });
      } catch (e) {
        tried.push((e as Error).message.split('\n')[0]!);
      }
    throw new Error(`No browser could be opened. Install Chrome or Edge, or name one in LANTERNIST_BROWSER.\n${tried.join('\n')}`);
  }
  async open() {
    const dir = resolve(this.film.dir),
      dist = resolve(home);
    this.server = createServer((q, r) => {
      const p = decodeURIComponent((q.url ?? '/').split('?')[0]!),
        f = p.startsWith('/film/') ? inside(dir, p.slice(5)) : p === '/stage.js' || p.startsWith('/fonts/') ? inside(dist, p) : null;
      if (p === '/') {
        r.writeHead(200, {
          'content-type': 'text/html',
          // WebSockets and the like do not pass through the route below. This closes them as well.
          'content-security-policy':
            "default-src 'self' data: blob:; script-src 'self' blob:; style-src 'self' 'unsafe-inline'; form-action 'none'; base-uri 'none'",
        });
        return r.end(
          `<!doctype html><meta charset="utf-8"><title>stage</title><style>${css()}body{margin:0;background:#000}</style><script type="module" src="/stage.js"></script>`,
        );
      }
      if (!f) {
        r.writeHead(404);
        return r.end();
      }
      r.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      createReadStream(f).pipe(r);
    });
    await new Promise<void>((ok) => this.server!.listen(0, '127.0.0.1', ok));
    this.browser = await this.launch();
    this.page = await this.browser.newPage();
    const at = `http://127.0.0.1:${(this.server.address() as { port: number }).port}`;
    // A film is code that an agent wrote. It gets this folder and nothing else: no other address is reachable from the page.
    await this.page.route('**/*', (route) =>
      route.request().url().startsWith(at) || /^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort(),
    );
    this.page.on('pageerror', (e) => this.problems.push(e.message));
    this.page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') this.problems.push(m.text().slice(0, 500));
    });
    await this.page.goto(at);
    await this.page.waitForFunction(() => 'stage' in window, null, { timeout: 30000 });
    return this.load();
  }
  /** Reads the film again, after a file changed. */
  async load() {
    this.problems = [];
    const f = this.film,
      look = f.look,
      scenes = f.scenes().map(({ id, start, seconds, words }) => ({ id, start, seconds, words: words ?? [] }));
    const missing = scenes.filter((s) => !f.has(`shots/${s.id}.mjs`)).map((s) => s.id);
    if (!f.has('world.mjs')) throw new Error('film/world.mjs is not there yet');
    const there = scenes.filter((s) => !missing.includes(s.id));
    if (!there.length) throw new Error('There is no shot yet. Write film/shots/<scene id>.mjs');
    const ask = { base: '/film/', W: ASPECT[look.aspect], scenes: there, look: forStage(look), stamp: Date.now() };
    let r: { gpu: string; world: string[]; sets: string[] };
    try {
      r = (await this.page!.evaluate((x) => (window as unknown as { stage: { load(x: unknown): Promise<never> } }).stage.load(x), ask)) as never;
    } catch (e) {
      throw new Error(this.clean(e as Error));
    }
    this.gpu = r.gpu;
    return { ...r, missing };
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
  async shoot(ask: Shoot): Promise<Picture> {
    for (let tries = 0; ; tries++) {
      const r = await Promise.race([
        this.page!.evaluate(async (a) => {
          const s = (window as unknown as { stage: { render(a: unknown): Promise<{ url: string; info: Info }>; lost(): boolean } }).stage;
          const x = await s.render(a);
          return s.lost() ? null : x;
        }, ask),
        new Promise<null>((ok) => setTimeout(ok, 45000, null)),
      ]).catch((e: Error) => {
        if (/crash|closed|Target/.test(e.message)) return null;
        throw new Error(this.clean(e));
      });
      if (r) return { jpeg: Buffer.from(r.url.slice(r.url.indexOf(',') + 1), 'base64'), info: r.info };
      if (tries > 3) throw new Error(`The graphics card gave no picture at second ${ask.times[0]}. Fewer samples or fewer things may help.`);
      await this.close();
      await this.open();
    }
  }
  /** Every thing the world returned, by itself. */
  async inventory(most = 12): Promise<{ name: string; parts: number; stuffs: number; blank: boolean; size: number; low: number; jpeg: Buffer }[]> {
    const out: { name: string; parts: number; stuffs: number; blank: boolean; size: number; low: number; jpeg: Buffer }[] = [];
    for (let i = 0; i < most; i++) {
      const r = await this.page!.evaluate(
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
  }
}
export const readText = (p: string) => readFileSync(p, 'utf8');
