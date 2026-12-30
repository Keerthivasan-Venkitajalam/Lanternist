// The camera for the real program: it opens what lies in the project or runs on this computer, and nothing else.
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { afterAll, expect, it } from 'vitest';
import { Film } from '../src/film.ts';
import { photograph } from '../src/real.ts';

const dir = mkdtempSync(join(tmpdir(), 'lanternist-real-')),
  asked: string[] = [],
  other = createServer((q, r) => {
    asked.push(q.url ?? '');
    r.end('x');
  });
mkdirSync(join(dir, 'web'));
writeFileSync(join(dir, '.env'), 'KEY=1');
writeFileSync(`${dir}.html`, 'outside');
await new Promise<void>((ok) => other.listen(0, '127.0.0.1', ok));
const away = `http://127.0.0.1:${(other.address() as { port: number }).port}`;
writeFileSync(
  join(dir, 'web/index.html'),
  `<label>Price <input oninput="sum.textContent=this.value*2"></label><button onclick="sum.textContent='checked'">Check</button><p id="sum">0</p><img src="${away}/spy.png">`,
);
afterAll(() => {
  other.close();
  rmSync(dir, { recursive: true, force: true });
  rmSync(`${dir}.html`, { force: true });
});
const film = new Film(dir);

it('types, clicks, and saves pictures with three pixels for one', async () => {
  const got = await photograph(film, {
    page: 'web/index.html',
    width: 600,
    height: 400,
    pictures: [
      { name: 'typed', shows: 'The price is typed', steps: [{ fill: 'Price', with: '21' }] },
      { name: 'checked', shows: 'The price is checked', steps: [{ click: 'Check' }] },
    ],
  });
  expect(got.wrong).toBeUndefined();
  expect(got.size).toEqual([1800, 1200]);
  expect(got.names).toEqual(['input "Price"', 'button "Check"']);
  expect(existsSync(film.path('assets', 'typed.png')) && existsSync(film.path('assets', 'checked.png'))).toBe(true);
  expect(asked).toEqual([]);
}, 60000);
it('says what the page has when a name is wrong', async () => {
  const got = await photograph(film, { page: 'web/index.html', pictures: [{ name: 'a', shows: 'Something is sent', steps: [{ click: 'Send' }] }] });
  expect(got.wrong).toContain('"Send"');
  expect(got.made).toEqual([]);
  expect(got.names).toContain('button "Check"');
}, 60000);
it('opens nothing outside the project or this computer', async () => {
  const one = (page: string) => photograph(film, { page, pictures: [{ name: 'a', shows: 'Something at all' }] });
  await expect(one('https://example.com')).rejects.toThrow('on this computer');
  await expect(one('file:///C:/x.html')).rejects.toThrow('on this computer');
  await expect(one(`../${basename(dir)}.html`)).rejects.toThrow('outside the project');
  await expect(one('.env')).rejects.toThrow('hidden');
});
