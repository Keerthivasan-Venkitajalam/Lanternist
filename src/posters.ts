// The pictures that go with a film: one for a link, one for a feed. Made of a moment of the film, its type and its colours.
import { writeFileSync } from 'node:fs';
import { Theatre, type Picture } from './browser.ts';
import { ASPECT, type Film } from './film.ts';
import { each, fromJpegs } from './gauge.ts';

/** The moment that says most without words: the thing is large, light and dark are both there, and little else. */
async function best(film: Film, th: Theatre): Promise<{ t: number; shown: Picture }> {
  if (film.has('poster.json')) {
    const p = film.read<{ scene?: string; second?: number }>('poster.json'),
      s = film.scenes().find((x) => x.id === p.scene);
    if (s) {
      const t = s.start + Math.min(Math.max(0, p.second ?? s.seconds / 2), s.seconds - 0.05);
      return { t, shown: await th.shoot({ times: [t], width: 640, samples: 24, measure: true }) };
    }
  }
  // What it does, not what is wrong without it.
  const like = { turn: 0.35, proof: 0.3, how: 0.2, return: 0.2, name: 0.1, open: 0, break: 0 } as Record<string, number>,
    list: { t: number; shown: Picture; job: number }[] = [];
  for (const s of film.scenes().filter((x) => x.job in like))
    for (const k of [0.55, 0.85]) {
      const t = s.start + s.seconds * k;
      list.push({ t, shown: await th.shoot({ times: [t], width: 640, samples: 24, measure: true }), job: like[s.job]! });
    }
  const { one } = each(
      await fromJpegs(
        list.map((x) => x.shown.jpeg),
        ASPECT[film.look.aspect] / 1080,
      ),
    ),
    score = (i: number) => {
      const m = one[i]!,
        q = list[i]!,
        s = q.shown.info.subject,
        size = Math.min(1, q.shown.info.hero ?? (s ? Math.max(s.w, s.h) : 0.4));
      return q.job + 1 - Math.abs(size - 0.65) + (m.high - m.low) * 0.6 + m.colourful * 0.3 - Math.max(0, m.busy - 0.22) * 2 - (m.edge < 0.01 ? 1 : 0);
    };
  return list.map((x, i) => ({ ...x, s: score(i) })).sort((a, b) => b.s - a.s)[0]!;
}
export async function posters(film: Film, name: string, product: string): Promise<string[]> {
  const th = new Theatre(film),
    out: string[] = [];
  await th.open();
  try {
    const { t, shown } = await best(film, th),
      page = !!shown.info.boxes.length && !shown.info.triangles,
      last = film.script.scenes.at(-1)!.words.map((w) => w.text),
      plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''),
      address = last.find((x) => /[./]/.test(x) && !/\s\S+\s/.test(x)) ?? '',
      line = last.find((x) => x !== address && plain(x) !== plain(product)) ?? '',
      // Words that were laid over a picture would be cut by another shape. On a page they are a part of it.
      still = await th.shoot({ times: [t], width: 1920, samples: 96, words: page }),
      s = shown.info.subject,
      at = page || !s ? [0.5, 0.5] : [(Math.max(0, s.x) + Math.min(1, s.x + s.w)) / 2, (Math.max(0, s.y) + Math.min(1, s.y + s.h)) / 2];
    for (const [kind, w, h] of [
      ['wide', 1200, 630],
      ['tall', 1080, 1350],
    ] as const) {
      const f = film.path('out', `${name}-${kind}.jpg`);
      writeFileSync(
        f,
        await th.poster({ kind, w, h, whole: page, at, name: product, line, address, picture: `data:image/jpeg;base64,${still.jpeg.toString('base64')}` }),
      );
      out.push(f);
    }
  } finally {
    await th.close();
  }
  return out;
}
