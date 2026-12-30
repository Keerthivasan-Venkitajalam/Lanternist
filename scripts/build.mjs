// Bundles the command line, the MCP server and the kit into dist. Only playwright-core stays outside.
import { chmodSync, cpSync, readFileSync, rmSync } from 'node:fs';
import { build } from 'esbuild';
import { copyFonts } from './fonts.mjs';
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
rmSync('dist', { recursive: true, force: true });
await build({ entryPoints: { stage: 'kit/stage.ts' }, outdir: 'dist', bundle: true, format: 'esm', target: 'chrome115', minify: true, logLevel: 'warning' });
await build({
  entryPoints: { cli: 'src/main.ts' },
  outdir: 'dist',
  outExtension: { '.js': '.mjs' },
  bundle: true,
  splitting: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  external: ['playwright-core'],
  loader: { '.md': 'text' },
  define: { __VERSION__: JSON.stringify(version) },
  banner: { js: "import { createRequire as __cr } from 'node:module';\nconst require = __cr(import.meta.url);" },
  logLevel: 'info',
});
copyFonts();
cpSync('examples/kit', 'dist/example', { recursive: true });
cpSync('examples/page', 'dist/example/page', { recursive: true });
chmodSync('dist/cli.mjs', 0o755);
