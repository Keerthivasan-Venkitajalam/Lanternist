import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
export const SRC = path.dirname(fileURLToPath(import.meta.url));
export const FILM = path.dirname(SRC);
export const ROOT = path.dirname(FILM);
export const KIT = path.resolve(ROOT, '../kit3/node_modules');
const require = createRequire(path.join(KIT, 'x.js'));
export const { chromium } = require('playwright-core');
export const launch = () => chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome Beta/Application/chrome.exe', headless: true,
  args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--force-color-profile=srgb', '--font-render-hinting=none'],
});
