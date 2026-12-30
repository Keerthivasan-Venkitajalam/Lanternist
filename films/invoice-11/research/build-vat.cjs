const nm = '<project>/node_modules';
require(`${nm}/esbuild`).buildSync({
  entryPoints: ['film/research/vat.ts'], outfile: 'film/research/vat.mjs', bundle: true, platform: 'node', format: 'esm', nodePaths: [nm],
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});
