// Cuts the slides out of the films. Needs ffmpeg and the other repositories next to this one; the results are in slides/.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { FILMS } from './films.mjs';
const all = process.argv.includes('--all');
for (const f of FILMS) {
  const film = existsSync(`../films/${f.id}/film.mp4`) ? `../films/${f.id}/film.mp4` : `../../${f.from}`;
  for (const [i, [at]] of f.slides.entries()) {
    const out = `slides/${f.id}-${i + 1}.webp`;
    if (existsSync(out) && !all) continue;
    const from = typeof at === 'number' ? ['-ss', String(at), '-i', film] : ['-i', `../../${at.slice(5)}`];
    if (!existsSync(from.at(-1))) {
      console.log('not there yet:', from.at(-1));
      continue;
    }
    try {
      execFileSync('ffmpeg', ['-v', 'error', '-y', ...from, '-frames:v', '1', '-vf', "scale='min(1280,iw)':-2", '-quality', '82', out], {
        stdio: ['ignore', 'ignore', 'pipe'],
      });
      console.log(out);
    } catch (e) {
      console.log('no picture from', from.at(-1), String(e.stderr).split('\n')[0]);
    }
  }
}
