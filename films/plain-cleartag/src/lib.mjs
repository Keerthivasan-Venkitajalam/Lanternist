import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';
const require = createRequire('../../node_modules/x.js');
export const { chromium } = require('playwright-core');
export const FILM = resolve(import.meta.dirname, '..');
export const PROJECT = resolve(FILM, '..');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.png':'image/png', '.jpg':'image/jpeg', '.json':'application/json', '.wasm':'application/wasm', '.pdf':'application/pdf', '.svg':'image/svg+xml' };
/** Serves the roots given as {prefix: dir}. */
export async function serve(roots) {
  const s = http.createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const prefix = Object.keys(roots).sort((a, b) => b.length - a.length).find((k) => p.startsWith(k));
    try {
      const file = join(roots[prefix], p.slice(prefix.length));
      const body = await readFile(file);
      r.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
      r.end(body);
    } catch { r.writeHead(404); r.end(); }
  });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() };
}
export const launch = () => chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome Beta/Application/chrome.exe', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
