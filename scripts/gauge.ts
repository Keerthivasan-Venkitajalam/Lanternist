// npx tsx scripts/gauge.ts <film.mp4>=<width/height> …   Measures finished films, to see whether the limits tell good from bad.
import { fromVideo, judgeFilm, judgeSound, listen, whole } from '../src/gauge.ts';
await Promise.all(
  process.argv.slice(2).map(async (a) => {
    const [file, r] = a.split('=') as [string, string],
      [w, h] = r.split('/').map(Number) as [number, number];
    const m = whole(await fromVideo(file, w / h), 6),
      s = await listen(file);
    console.log(
      `${file.split(/[\\/]/).slice(-3).join('/')}\n  busy ${m.busy.toFixed(2)} flat ${m.flat.toFixed(2)} whip ${m.whip.toFixed(3)} span ${m.span.toFixed(2)} hues ${m.hues} still ${m.still.toFixed(1)} empty ${m.empty}  ${JSON.stringify(s)}\n  ${[...judgeFilm(m), ...judgeSound(s)].map((f) => f.says).join(' | ') || 'no fault'}`,
    );
  }),
);
