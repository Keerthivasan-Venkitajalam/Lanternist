// Photographs of the real program at work. A film that shows only paper and metal does not say that this is software,
// and a screenshot made for a README is too small to go close to.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, resolve, sep } from 'node:path';
import type { Page } from 'playwright-core';
import { z } from 'zod';
import { Theatre } from './browser.ts';
import type { Film } from './film.ts';
import { sheet } from './render.ts';

const Step = z
  .object({
    click: z.string().optional().describe('The words on a button, link, tab or field, or a css selector'),
    fill: z.string().optional().describe('The label of a field, or a css selector. Together with "with"'),
    with: z.string().optional(),
    press: z.string().optional().describe('A key, such as Enter'),
    upload: z.string().optional().describe('A file of the project that is put into the first file field'),
    scroll: z.string().optional().describe('Words or a css selector that has to be in the picture'),
    wait: z.number().min(0).max(10).optional().describe('Seconds'),
  })
  .strict();
export const Asked = z.object({
  page: z.string().describe('An html file in the project, or the address of its server on this computer: http://localhost:3000/form'),
  pictures: z
    .array(
      z.object({
        name: z.string().regex(/^[a-z0-9][a-z0-9-]{0,40}$/, 'small letters, digits and -'),
        shows: z.string().min(12).describe('What a stranger sees on it'),
        part: z
          .string()
          .optional()
          .describe(
            'One part of the page alone, by its words or a css selector: the total, the message, the formula. Sharp enough to fill the whole picture of the film',
          ),
        steps: z.array(Step).max(20).default([]).describe('What is done before this picture. The pictures follow each other in the same window'),
      }),
    )
    .min(1)
    .max(8),
  width: z.number().int().min(360).max(1920).default(1280),
  height: z.number().int().min(360).max(1400).default(800),
  dark: z.boolean().default(false),
});
export type Asked = z.input<typeof Asked>;

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};
/** A file inside the project, also behind links, and never a hidden one. */
export function within(project: string, file: string): string {
  const root = realpathSync(project),
    f = resolve(root, file);
  if (!existsSync(f) || !statSync(f).isFile()) throw new Error(`${file} is not a file in the project`);
  const real = realpathSync(f);
  if (!real.startsWith(root + sep)) throw new Error(`${file} lies outside the project. Copy it into film/research first`);
  if (
    real
      .slice(root.length)
      .split(sep)
      .some((x) => x.startsWith('.') && x.length > 1)
  )
    throw new Error(`${file} is hidden, and hidden files are not opened`);
  return real;
}
const local = (u: URL) => /^https?:$/.test(u.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);

/** What can be used on the page, so that nobody has to guess names. */
const names = (page: Page) =>
  page.evaluate(() => {
    const out = new Set<string>();
    for (const e of document.querySelectorAll<HTMLElement>('button, a[href], [role=tab], [role=button], input, select, textarea')) {
      if (!e.checkVisibility()) continue;
      const label = (e as HTMLInputElement).labels?.[0]?.textContent ?? e.getAttribute('aria-label') ?? e.textContent ?? '';
      const t = label.replace(/\s+/g, ' ').trim().slice(0, 40);
      if (t) out.add(`${e.tagName.toLowerCase() === 'a' ? 'link' : e.tagName.toLowerCase()} "${t}"`);
      if (out.size > 40) break;
    }
    return [...out];
  });
async function find(page: Page, what: string) {
  const tries = [
    page.getByRole('button', { name: what }),
    page.getByRole('tab', { name: what }),
    page.getByRole('link', { name: what }),
    page.getByLabel(what),
    page.getByText(what),
    ...(/[.#[>:]|^[a-z][a-z0-9]*$/.test(what) ? [page.locator(what)] : []),
  ];
  for (const x of tries) {
    const n = await x.count().catch(() => 0);
    for (let i = 0; i < Math.min(n, 6); i++) if (await x.nth(i).isVisible()) return x.nth(i);
  }
  throw new Error(`Nothing on the page is called "${what}"`);
}
async function does(page: Page, project: string, s: z.output<typeof Step>) {
  if (s.click) await (await find(page, s.click)).click({ timeout: 5000 });
  if (s.fill !== undefined) {
    const f = await find(page, s.fill);
    if ((await f.evaluate((e) => e.tagName)) === 'SELECT') await f.selectOption({ label: s.with ?? '' });
    else await f.fill(s.with ?? '', { timeout: 5000 });
  }
  if (s.upload) await page.locator('input[type=file]').first().setInputFiles(within(project, s.upload));
  if (s.press) await page.keyboard.press(s.press);
  if (s.scroll) await (await find(page, s.scroll)).scrollIntoViewIfNeeded();
  if (s.wait) await page.waitForTimeout(s.wait * 1000);
}

export async function photograph(film: Film, raw: Asked) {
  const ask = Asked.parse(raw),
    web = /^[a-z]+:\/\//i.test(ask.page);
  let at: URL,
    close = () => {};
  if (web) {
    at = new URL(ask.page);
    if (!local(at)) throw new Error('Only a page on this computer: a file of the project, or http://localhost:<port>');
  } else {
    // index.html#/settings is a file and the place in it.
    const [, name, place] = /^(.*?)((?:[?#].*)?)$/s.exec(ask.page)!,
      file = within(film.project, name!),
      root = dirname(file),
      server = createServer((q, r) => {
        try {
          const p = decodeURIComponent((q.url ?? '/').split('?')[0]!),
            f = within(film.project, resolve(root, `.${p}`));
          if (!f.startsWith(realpathSync(root) + sep)) throw new Error('outside');
          r.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] ?? 'application/octet-stream' });
          r.end(readFileSync(f));
        } catch {
          r.writeHead(404);
          r.end();
        }
      });
    await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
    close = () => {
      server.closeAllConnections();
      server.close();
    };
    at = new URL(`http://127.0.0.1:${(server.address() as { port: number }).port}/${encodeURIComponent(basename(file))}${place}`);
  }
  const th = new Theatre(film);
  try {
    const browser = await th.bare(),
      // Three pixels for one: the camera of the film may go close.
      context = await browser.newContext({
        viewport: { width: ask.width, height: ask.height },
        deviceScaleFactor: 3,
        colorScheme: ask.dark ? 'dark' : 'light',
        reducedMotion: 'reduce',
        serviceWorkers: 'block',
      });
    // The program is shown as it is on this computer. Nothing goes out while it is photographed.
    await context.route('**/*', (route) => {
      const u = new URL(route.request().url());
      return u.origin === at.origin || u.protocol === 'data:' || u.protocol === 'blob:' ? route.continue() : route.abort();
    });
    await context.routeWebSocket(/.*/, (ws) => {
      if (new URL(ws.url()).host === at.host) ws.connectToServer();
      else ws.close();
    });
    const page = await context.newPage();
    await page.goto(at.href, { timeout: 20000 });
    await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready.then(() => true));
    mkdirSync(film.path('assets'), { recursive: true });
    const small: Buffer[] = [],
      made: { file: string; shows: string; size: string }[] = [];
    let wrong: string | undefined;
    for (const x of ask.pictures) {
      try {
        for (const s of x.steps) await does(page, film.project, s);
      } catch (e) {
        wrong = `"${x.name}": ${(e as Error).message.split('\n')[0]}`;
      }
      await page.waitForTimeout(250);
      small.push(await page.screenshot({ type: 'jpeg', quality: 80, scale: 'css' }));
      if (wrong) break;
      if (x.part) {
        try {
          const e = await find(page, x.part);
          await e.scrollIntoViewIfNeeded();
          const b = await e.boundingBox();
          if (!b || b.width < 8 || b.height < 8) throw new Error(`"${x.part}" has no size on the page`);
          // A little air around it. 2400 pixels fill a picture of 1920 and leave the camera something to go on.
          const air = Math.max(8, Math.min(b.width, b.height) * 0.12),
            w = b.width + air * 2,
            many = Math.max(3, Math.min(12, Math.ceil(2400 / w))),
            to = await context.newCDPSession(page),
            [left, top] = await page.evaluate(() => [scrollX, scrollY]),
            { data } = await to.send('Page.captureScreenshot', {
              format: 'png',
              captureBeyondViewport: true,
              clip: { x: Math.max(0, b.x + left! - air), y: Math.max(0, b.y + top! - air), width: w, height: b.height + air * 2, scale: many },
            });
          await to.detach();
          writeFileSync(film.path('assets', `${x.name}@${many}x.png`), Buffer.from(data, 'base64'));
          made.push({
            file: `film/assets/${x.name}@${many}x.png`,
            shows: x.shows,
            size: `${Math.round(w * many)} x ${Math.round((b.height + air * 2) * many)}`,
          });
          continue;
        } catch (e) {
          wrong = `"${x.name}": ${(e as Error).message.split('\n')[0]}`;
          break;
        }
      }
      writeFileSync(film.path('assets', `${x.name}.png`), await page.screenshot({ type: 'png' }));
      made.push({ file: `film/assets/${x.name}.png`, shows: x.shows, size: `${ask.width * 3} x ${ask.height * 3}` });
    }
    return { made, wrong, names: await names(page), jpeg: await sheet(small, Math.min(2, small.length), 1600), size: [ask.width * 3, ask.height * 3] as const };
  } finally {
    await th.close();
    close();
  }
}
