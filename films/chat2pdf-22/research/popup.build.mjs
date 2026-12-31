// Builds the project's own popup (src/entrypoints/popup) with a stand-in for the browser's extension API, to photograph it.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'vite';
const ROOT = resolve('.');
const stub = `globalThis.browser = globalThis.chrome = {
  storage: { local: { get: async () => ({ consent: 1 }), set: async () => {} } },
  tabs: { query: async () => [{ id: 1, title: 'Softmax, charts and a quick literature check', url: 'https://chatgpt.com/c/68ee1d2a-1111-4c2b-9a77-0f0f0f0f0f0f' }], get: async () => ({ id: 1, title: 'Softmax, charts and a quick literature check', url: 'https://chatgpt.com/c/68ee1d2a-1111-4c2b-9a77-0f0f0f0f0f0f' }),
    sendMessage: async (id, m) => m.type === 'c2p:ping' ? { conversation: true, busy: false } : m.type === 'c2p:outline' ? { ok: true, title: 'Softmax, charts and a quick literature check', messages: [] } : { ok: true } },
  runtime: { id: 'x', onMessage: { addListener() {} }, sendMessage: async () => ({}), getURL: (p) => p },
  permissions: { contains: async () => true, request: async () => true }, commands: { getAll: async () => [] }, scripting: { executeScript: async () => [] },
  i18n: { getUILanguage: () => 'en', getMessage: () => '' },
};`;
await build({
  configFile: false, root: join(ROOT, 'src/entrypoints/popup'), base: './', publicDir: join(ROOT, 'public'),
  resolve: { alias: { '@': join(ROOT, 'src') } }, logLevel: 'warn',
  build: { outDir: join(ROOT, 'film/research/popup'), emptyOutDir: true, target: 'es2023', modulePreload: false,
    rolldownOptions: { output: { format: 'iife', entryFileNames: 'popup.js' } } },
  plugins: [{ name: 'stub', transformIndexHtml: (html) => html.replace('<head>', `<head><script>${stub}</script>`).replace(/<script type="module" crossorigin src/g, '<script defer src').replaceAll('src="/icon', 'src="./icon') }],
});
