// Copies the Latin part of every font in the box from its npm package to dist/fonts, with its licence.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
export const FONTS = JSON.parse(readFileSync(new URL('../src/fonts.json', import.meta.url), 'utf8'));
export function copyFonts(to = 'dist/fonts') {
  mkdirSync(to, { recursive: true });
  let bytes = 0;
  const licences = [];
  for (const f of FONTS) {
    const base = `node_modules/@fontsource${f.variable ? '-variable' : ''}/${f.id}`;
    for (const w of f.variable ? ['wght'] : f.weights) {
      const file = `${f.id}-latin-${w}-normal.woff2`;
      cpSync(`${base}/files/${file}`, `${to}/${file}`);
      bytes += readFileSync(`${to}/${file}`).length;
    }
    if (existsSync(`${base}/LICENSE`)) licences.push(`${f.name}\n\n${readFileSync(`${base}/LICENSE`, 'utf8')}`);
    else throw new Error(`${f.id} has no licence file`);
  }
  writeFileSync(`${to}/LICENCES.txt`, licences.join('\n\n----------------------------------------\n\n'));
  return bytes;
}
