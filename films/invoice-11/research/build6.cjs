const nm = '<project>/node_modules';
require(`${nm}/esbuild`).buildSync({
  entryPoints: ['film/research/six.ts'], outfile: 'film/research/six.mjs', bundle: true, platform: 'node', format: 'esm', nodePaths: [nm],
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});
