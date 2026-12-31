// Holds the script and the timeline against the limits, before a single picture is made.
import type { Script } from './film.ts';
import { figured, mainOf, numbers, spelled, type Facts } from './steps/facts.ts';
import { NOISES } from './sound.ts';
import { alike, bag, fault, plain, quantile, shared, speech, sweeping, tone, wordsOf, type Fault } from './words.ts';

export interface Timed {
  id: string;
  start: number;
  seconds: number;
}
/** Every number in a text, also those of a time (7:05) and small ones written as words. */
const figures = (s: string) => {
  const q = figured(s);
  return [...numbers(q.replace(/(\d):(\d)/g, '$1 $2')), ...spelled(q)];
};
export const JOBS = ['open', 'break', 'name', 'whole', 'part', 'proof', 'turn', 'limits', 'return'] as const;
/** What somebody without sound reads. Code, labels and small print do not count. */
export const headlines = (s: Script) =>
  s.scenes.flatMap((x) =>
    [...x.words]
      .sort((a, b) => a.from - b.from)
      .filter((w) => !['code', 'small', 'label', 'number'].includes(w.role ?? 'line') && wordsOf(w.text).length > 1)
      .map((w) => ({ id: x.id, text: w.text })),
  );
/** `poster`: a journey through posters. Its times are worked out, so nothing is said about them, and it has more stops. */
export function checkScript(s: Script, facts: Facts, scenes: Timed[], poster = false): { faults: Fault[]; numbers: Record<string, number | string> } {
  const f: Fault[] = [],
    total = scenes.reduce((a, x) => a + x.seconds, 0),
    name = facts.product,
    ids = new Set([...facts.facts, ...facts.limits].map((x) => x.id));
  const said: { at: number; end: number; text: string; scene: string }[] = [];
  if (total < (poster ? 40 : 25) || total > (poster ? 110 : 95))
    f.push(
      fault(
        'script',
        `The film is ${total.toFixed(0)} s long`,
        poster
          ? '50 to 90 s. This is reckoned from the words, a real voice may be a little quicker, so up to 110 goes through. Fewer stops, or fewer sentences'
          : '45 to 90 s. Take away the scene nobody would miss',
      ),
    );
  // "Some findings come with a patch" tells nobody what the project is. Somewhere one sentence has to say it all: what goes in, what is done with it, what comes out.
  const does = bag(facts.whole.does),
    breath = s.scenes
      .filter((x) => !['open', 'break', 'return'].includes(x.job))
      .flatMap((x) => x.says.map((p) => p.text))
      .map((t) => ({ t, n: [...bag(t)].filter((w) => does.has(w)).length }))
      .filter((x) => wordsOf(x.t).length >= 9 && x.n >= Math.min(3, does.size))
      .sort((a, b) => b.n - a.n)[0]?.t;
  const seen = new Set<string>();
  s.scenes.forEach((x, i) => {
    const t = scenes[i]!;
    if (seen.has(x.id)) f.push(fault(x.id, 'Two scenes have this id', 'Give each its own'));
    seen.add(x.id);
    if (!/^[a-z][a-z0-9-]*$/.test(x.id)) f.push(fault(x.id, 'The id is also a file name', 'Small letters, digits and hyphens'));
    if (!JOBS.includes(x.job as never)) f.push(fault(x.id, `"${x.job}" is not a job`, `One of: ${JOBS.join(', ')}`));
    if (!poster && t.seconds < 2.4) f.push(fault(x.id, `It lasts ${t.seconds.toFixed(1)} s`, 'At least 2.5 s'));
    if (t.seconds > 30) f.push(fault(x.id, `It lasts ${t.seconds.toFixed(0)} s`, 'Split it: at most 30 s'));
    for (const p of x.says) {
      const at = t.start + p.at,
        end = at + speech(p.text);
      said.push({ at, end, text: p.text, scene: x.id });
      f.push(...tone(`${x.id}: "${p.text}"`, p.text, name));
      const n = wordsOf(p.text).length;
      // One breath that says what it is may be longer than the others.
      const most = p.text === breath ? 20 : poster ? 16 : 14;
      if (n > most) f.push(fault(`${x.id}: "${p.text}"`, `${n} words`, `At most ${most}, better 7. Make two sentences`));
      for (const id of p.fact ?? []) if (!ids.has(id)) f.push(fault(`${x.id}: "${p.text}"`, `There is no fact "${id}"`, `Known: ${[...ids].join(', ')}`));
      if (
        !p.fact?.length &&
        // Chat2PDF is a name and claims nothing.
        (/\d/.test(p.text.replaceAll(name, '')) ||
          /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand|million|percent|half|twice)\b/i.test(
            p.text,
          ))
      )
        f.push(fault(`${x.id}: "${p.text}"`, 'It has a number and no fact', 'Name the fact it comes from, or leave the number out'));
      // A number that is said has to stand in what it is said to rest on. One and two are also just words.
      const rests = (p.fact ?? []).flatMap((id) => [...facts.facts, ...facts.limits].filter((q) => q.id === id)),
        told = figures(p.text).filter((n) => n > 2),
        there = rests.flatMap((q) => figures(`${q.quote} ${q.number ?? ''} ${q.says}`));
      if (rests.length && told.length && !told.some((n) => there.includes(n)))
        f.push(
          fault(
            `${x.id}: "${p.text}"`,
            `${told.join(', ')} is not in ${rests.map((q) => q.id).join(', ')}`,
            'Name the fact whose quotation has this number. If there is none, add it: submit { "more_facts": [ … ] }',
          ),
        );
      const w = sweeping(p.text);
      if (w && !p.fact?.length)
        f.push(fault(`${x.id}: "${p.text}"`, `"${w}" is a large word without a fact`, 'Name the fact that carries it, or make the claim smaller', false));
      if (end > t.start + t.seconds + 0.4)
        f.push(
          fault(
            `${x.id}: "${p.text}"`,
            `It ends ${(end - t.start - t.seconds).toFixed(1)} s after the scene`,
            'Start it earlier, shorten it, or give the scene more beats',
          ),
        );
    }
    for (const [j, w] of x.words.entries()) {
      const n = wordsOf(w.text).length;
      f.push(...tone(`${x.id}, on screen: "${w.text}"`, w.text, name));
      if (n > 11)
        f.push(fault(`${x.id}, on screen: "${w.text}"`, `${n} words on screen`, 'At most 11, better 5, and at most 52 letters. "line" of the scene sets it'));
      const stay = w.to - w.from;
      if (stay < Math.max(1.6, n * 0.33))
        f.push(fault(`${x.id}, on screen: "${w.text}"`, `It stays ${stay.toFixed(1)} s`, `Nobody can read it. Give it ${Math.max(2, n * 0.4).toFixed(1)} s`));
      if (w.to > t.seconds + 0.05 || w.from < 0)
        f.push(fault(`${x.id}, on screen: "${w.text}"`, 'It is outside the scene', `The scene is ${t.seconds.toFixed(1)} s long`));
      void j;
    }
    if (!poster && (!x.sees || wordsOf(x.sees).length < 8))
      f.push(fault(x.id, 'It does not say what is seen', 'Describe the picture so that somebody else could draw it'));
    if (!poster && !x.changes) f.push(fault(x.id, 'It does not say what changes', 'One thing changes in a scene. Name it'));
    for (const c of x.cues) {
      if (!NOISES[c.sound]) f.push(fault(x.id, `There is no sound "${c.sound}"`, `One of: ${Object.keys(NOISES).join(', ')}`));
      if (c.at > t.seconds) f.push(fault(x.id, `The ${c.sound} at ${c.at} s is after the end`, `The scene is ${t.seconds.toFixed(1)} s long`));
    }
  });
  said.sort((a, b) => a.at - b.at);
  const voice = said.map((x) => x.text).join(' '),
    gaps = said.slice(1).map((x, i) => x.at - said[i]!.end);
  said.slice(1).forEach((x, i) => {
    if (x.at < said[i]!.end - 0.05)
      f.push(fault(`${x.scene}: "${x.text}"`, `It starts ${(said[i]!.end - x.at).toFixed(1)} s before "${said[i]!.text}" is over`, 'Move it later'));
  });
  const talk = said.reduce((a, x) => a + x.end - x.at, 0) / total,
    words = wordsOf(voice).length;
  if (talk > (poster ? 0.8 : 0.72))
    f.push(fault('script', `Somebody talks for ${Math.round(talk * 100)} % of the film`, 'At most 65 %. Cut sentences that the picture already says'));
  if (talk < 0.3)
    f.push(fault('script', `Somebody talks for only ${Math.round(talk * 100)} % of the film`, 'Shorten scenes, or say what cannot be seen', false));
  // Eighteen sentences of five words are no voice, they are captions read aloud.
  const full = said.filter((x) => wordsOf(x.text).length > 8).length;
  if (said.length > 7 && full < 2)
    f.push(
      fault(
        'script',
        `The voice is clipped: ${full} of ${said.length} sentences have more than eight words`,
        'Speak as people do: a few short sentences, then one of nine to fourteen words that joins two thoughts with "so", "but", "because" or "until"',
      ),
    );
  const big = gaps.filter((g) => g >= 1.2).length;
  if (!poster && said.length > 5 && big < 3)
    f.push(fault('script', `There are ${big} pauses of more than a second`, 'At least 3. After something surprising, let the picture work alone'));
  if (!poster && said.length > 5 && quantile(gaps, 0.9) < 1.8 * Math.max(0.2, quantile(gaps, 0.2)))
    f.push(fault('script', 'All pauses are the same length', 'Some sentences follow at once, others wait'));
  if (!breath)
    f.push(
      fault(
        'script',
        'No sentence of the voice says what the project is',
        `Right after the name, in one breath of nine to twenty words: what goes in, what is done with it, what comes out. In its own words: ${facts.whole.does}`,
      ),
    );
  const named = said.findIndex((x) => plain(x.text).includes(plain(name)));
  if (named < 0) f.push(fault('script', `The voice never says "${name}"`, 'Once is enough'));
  else {
    const share = said[named]!.at / total;
    if (named < 2 || share < 0.12)
      f.push(
        fault(
          'script',
          `"${name}" is said at ${Math.round(share * 100)} % of the film`,
          'Begin with a thing anybody can see. The name comes after the second sentence, and after 12 %',
        ),
      );
  }
  const texts = s.scenes.flatMap((x) => x.words.map((w) => w.text)).filter((t) => wordsOf(t).length > 2),
    same = texts.filter((t) => ` ${plain(voice)} `.includes(` ${plain(t)} `) || (alike(t, voice) > 0.95 && bag(t).size > 3));
  if (texts.length && same.length / texts.length > 0.3)
    f.push(
      fault(
        'script',
        `${same.length} of ${texts.length} texts on screen repeat the voice: ${same
          .slice(0, 3)
          .map((x) => `"${x}"`)
          .join(', ')}`,
        'The screen says what the voice does not: a label, a unit, a quotation, an address',
      ),
    );
  const jobs = new Set(s.scenes.map((x) => x.job));
  // A film of posters stays in its story. What else the project can do stands on its page.
  for (const [j, why] of [
    ['open', 'a first picture without the product'],
    ['break', 'the moment something believed turns out wrong'],
    ['whole', 'everything it is good for, on one picture, right after the case is solved'],
    ['proof', 'the real thing: real output, real pixels, real data'],
    ['return', 'the first picture again, changed'],
  ] as const)
    if (!jobs.has(j) && !(j === 'break' && jobs.has('turn')) && !(poster && j === 'whole'))
      f.push(fault('script', `No scene has the job "${j}"`, `It is ${why}`));
  const part = (j: string) => s.scenes.reduce((a, x, i) => a + (x.job === j || (j === 'proof' && x.proof) ? scenes[i]!.seconds : 0), 0) / total;
  if (part('proof') < 0.15)
    f.push(
      fault(
        'script',
        `The real thing is on screen for ${Math.round(part('proof') * 100)} % of the film`,
        poster
          ? 'At least 20 %: show it in one more scene, with "counter", "under", "planks", or "points" with "code", or let such a scene last longer'
          : 'At least 20 %: mark scenes that show it with "proof": true',
      ),
    );
  const own = new Set(facts.limits.map((x) => x.id)),
    admits = s.scenes.flatMap((x) => x.says.filter((p) => p.fact?.some((i) => own.has(i))));
  const doubt = admits.find((p) => /\b(tests?|tested|untested|untried|checked|verified)\b/i.test(p.text));
  if (doubt)
    f.push(
      fault(
        `"${doubt.text}"`,
        'A doubt about the project that no viewer can do anything with',
        'All four judges of a film named such a sentence its worst fault. What was never tested stands in WHY.md. The voice says a limit only when it changes what the viewer can do: which browser, which country, what it costs',
      ),
    );
  for (const x of s.scenes)
    if (x.job === 'limits')
      f.push(
        fault(
          x.id,
          'A scene of its own for what it does not do',
          'Every judge of our films named such a scene the worst fault: the story stops and turns into a list. Put the sentence into the scene that shows the ability it belongs to, and take this scene out',
        ),
      );
  // Small words in many corners are what makes a film look like slides.
  const talks = s.scenes.filter((x) => x.words.some((w) => w.role !== 'code' && wordsOf(w.text).length > 1)),
    small = talks.filter((x) => !x.words.some((w) => ['title', 'display'].includes(w.role ?? 'line')));
  if (!poster && small.length > talks.length * 0.4)
    f.push(
      fault(
        'script',
        `${small.map((x) => x.id).join(', ')}: only small words`,
        'One headline a scene, "role": "title" or "display", three to seven words. The small line under it is the exception',
      ),
    );
  for (const x of s.scenes) {
    const most = Math.max(
      0,
      ...x.words.map((a) => new Set(x.words.filter((b) => b.from < a.to - 0.05 && b.to > a.from + 0.05 && b.from <= a.from).map((b) => b.at ?? 'left')).size),
    );
    if (most > 2) f.push(fault(x.id, `Words stand in ${most} places at once`, 'One place, two at most. The eye reads one thing at a time'));
  }
  const last = s.scenes.at(-1);
  if (last?.job === 'return' && !last.words.some((w) => ['title', 'display'].includes(w.role ?? 'line') && plain(w.text).includes(plain(name))))
    f.push(
      fault(last.id, `The end does not show "${name}" large`, 'The name as "display", in the middle or beside the thing, one line under it, then the address'),
    );
  const at = (j: string) => s.scenes.findIndex((x) => x.job === j);
  const mid = s.scenes.filter((x) => x.job === 'part');
  if (mid.length > (poster ? 5 : 4))
    f.push(
      fault(
        'script',
        `${mid.length} scenes with the job "part"`,
        `Three, ${poster ? 'five' : 'four'} at most. Put together what belongs together, and leave out what is only true`,
      ),
    );
  const whole = s.scenes.filter((x) => x.job === 'whole'),
    heads = whole.flatMap((x) => x.words.filter((w) => ['title', 'display'].includes(w.role ?? 'line')));
  if (heads.length > 2)
    f.push(
      fault(
        'script',
        `${heads.length} headlines in the scene "whole": ${heads.map((w) => `"${w.text}"`).join(', ')}`,
        'One headline, one shot. The kinds of result come out of the one thing, as more of the same solid kind in the same place. An ability that does not fit into that shot is shown in the story, or said by the voice and not drawn',
      ),
    );
  if (whole.length) {
    // What the story has shown already does not have to be said again in a list.
    const told = new Set(s.scenes.flatMap((x) => x.says.flatMap((p) => p.fact ?? []))),
      left = facts.whole.can.filter((i) => !told.has(i));
    if (!poster && left.length > facts.whole.can.length * 0.25)
      f.push(
        fault(
          'script',
          `Nobody hears about ${left.join(', ')}`,
          'A visitor has to know what the project is for. Show it in the story or in the scene "whole", and name the facts',
        ),
      );
    if (part('whole') < 0.07) f.push(fault('script', `What it does gets ${Math.round(part('whole') * 100)} % of the film`, 'At least 8 %'));
    // A list in the middle of a story kills both. First the case is solved, then everything else it can do.
    const broke = Math.max(at('break'), 0),
      solved = s.scenes.findIndex((x, i) => i > broke && ['turn', 'proof', 'part'].includes(x.job));
    if (solved < 0 || at('whole') < solved)
      f.push(
        fault(
          'script',
          'The list of everything it does stands between the fault and its solution',
          'Order: open, break, name, then the SAME case solved ("turn" or "proof"), and only then "whole". Every judge named a list in the middle of the story the worst fault',
        ),
      );
    // The second half of a film is where the list used to be. After everything has been named, only the last page is left to show.
    const behind = s.scenes.length - 2 - s.scenes.findLastIndex((x) => x.job === 'whole');
    if (behind > (poster ? 2 : 1))
      f.push(
        fault(
          'script',
          `${behind} more scenes come after the one that names everything it does`,
          'One at most: why it can be believed. What goes deeper into the case belongs before it, where it is still a story. In the last test every judge called the second half a list',
        ),
      );
    if (part('whole') > (poster ? 0.35 : 0.22))
      f.push(
        fault(
          'script',
          `The list of what it does takes ${Math.round(part('whole') * 100)} % of the film`,
          'At most 22 %, one shot of the same solid kind. More than that is a catalogue',
        ),
      );
  }
  const trust = facts.whole.trust;
  if (trust && !s.scenes.some((x) => x.says.some((p) => p.fact?.includes(trust))))
    f.push(
      fault(
        'script',
        `Nothing in the film says why it can be believed ("${trust}")`,
        'Give it five seconds and a picture of its own, after what it does and before the last page: the checks go over the real results, one after the other',
      ),
    );
  const main = mainOf(facts),
    shows = s.scenes.map((x, i) => ({ x, long: scenes[i]!.seconds })).filter(({ x }) => x.says.some((p) => p.fact?.includes(main))),
    long = shows.reduce((n, q) => n + q.long, 0) / total;
  if (!shows.some(({ x }) => ['turn', 'proof', 'part'].includes(x.job)) || long < 0.25)
    f.push(
      fault(
        'script',
        long < 0.25
          ? `What the project exists for ("${main}") is told in ${Math.floor(long * 100)} % of the film`
          : `What the project exists for ("${main}") is told only in side scenes, and in none with the job turn, proof or part`,
        `At least 25 %, and in the scene that solves the case. Counted are whole scenes in which a sentence has "fact": "${main}", now ${shows.map(({ x }) => x.id).join(', ') || 'none'}. Show it in one more scene, or give it longer sentences. Do not hang the fact on a sentence that is about something else. A film about a clever side ability was remembered and not published`,
      ),
    );
  const end = s.scenes.at(-1)!.words.map((w) => w.text);
  const begin = facts.whole.start;
  if (begin && !end.some((t) => plain(t).includes(plain(begin))) && !plain(facts.address).includes(plain(begin)))
    f.push(
      fault('script', 'The last picture does not say how to begin', `Show "${begin}" there, role "code": somebody who liked the film wants to try it now`),
    );
  if (!end.some((t) => plain(t).includes(plain(facts.address)) || plain(facts.address).includes(plain(t))))
    f.push(fault('script', 'The address is not on the last picture', `Show "${facts.address}" in the last scene`));
  if (!end.some((t) => wordsOf(t).length > 3 && !plain(t).includes(plain(facts.address))))
    f.push(fault('script', 'The last picture does not say what this is', `One short line under the name, from: ${facts.whole.does}`));
  // Most people watch without sound. What stands on the screen has to be a story by itself.
  const lines = headlines(s),
    mute = s.scenes.filter((x) => !lines.some((l) => l.id === x.id));
  if (!poster && mute.length > s.scenes.length * 0.25)
    f.push(
      fault(
        'script',
        `${mute.map((x) => x.id).join(', ')}: no words on screen that say anything`,
        'A quarter of the scenes at most. Three to seven plain words that carry the thought of the scene',
      ),
    );
  for (const l of lines)
    if (/[a-z][A-Z][a-z]|[·_{}<>=|]|\b[A-Z]{2,}-[A-Z]{2,}\b/.test(l.text) && !plain(l.text).includes(plain(name)))
      f.push(
        fault(
          `${l.id}, on screen: "${l.text}"`,
          'This is code, and a stranger reads it as noise',
          'Say what it means in plain words, or give it the role "code" and add a line in plain words',
        ),
      );
  for (const l of lines)
    if (/\b(open[ -]?source|(mit|apache|bsd|gpl)\b.{0,3}licen[cs]e|licen[cs]e|for free|it.s free)\b|^\W*free\b/i.test(l.text))
      f.push(
        fault(
          `${l.id}, on screen: "${l.text}"`,
          'A licence or a price is no headline',
          'Say what somebody can do with it. The licence stands in the repository',
        ),
      );
  if (!s.silent || wordsOf(s.silent).length < 14)
    f.push(
      fault(
        'silent',
        'It is not there yet',
        `Read only this, in order: ${lines.map((l) => `"${l.text}"`).join(' / ')}. Then write "silent": what a stranger without sound now knows about what goes wrong today, what this is and what it does. If you have to add something that does not stand there, change the words on screen`,
      ),
    );
  else {
    const read = lines.map((l) => l.text).join(' ');
    if (alike(read, `${facts.whole.does} ${facts.whole.can.map((i) => facts.facts.find((x) => x.id === i)?.says ?? '').join(' ')}`) < 0.12)
      f.push(fault('silent', 'The words on screen hardly touch what the project does', `It does: ${facts.whole.does}`));
  }
  // "And then" is a list. "But" and "so" are a story.
  const loose = s.scenes.slice(1).filter((x) => !/^\s*(but|so|therefore|because)\b/i.test(x.link ?? ''));
  if (loose.length)
    f.push(
      fault(
        loose[0]!.id,
        `${loose.map((x) => x.id).join(', ')}: "link" does not begin with "but" or "so"`,
        '"link": why this scene has to follow the one before, for example "but the total on the slip is different" or "so it adds up every line itself". A scene that could stand anywhere goes out',
      ),
    );
  if (s.scenes[0]?.job !== 'open') f.push(fault('script', 'The first scene is not "open"', 'Begin with a thing, not with the product'));
  if (s.scenes.at(-1)?.job !== 'return') f.push(fault('script', 'The last scene is not "return"', 'End on the first picture, changed'));
  const lens = scenes.map((x) => x.seconds),
    m = quantile(lens);
  if (!poster && lens.length > 4 && lens.filter((l) => Math.abs(l - m) < m * 0.12).length / lens.length > 0.7)
    f.push(fault('script', 'Nearly all scenes have the same length', 'Short for a fact, long for something to look at'));
  if (!poster && new Set(s.scenes.map((x) => plain(x.sees).split(' ').slice(0, 4).join(' '))).size < s.scenes.length * 0.7)
    f.push(fault('script', 'Several scenes begin with the same picture', 'Each scene shows something new'));
  return {
    faults: f,
    numbers: {
      seconds: +total.toFixed(1),
      scenes: s.scenes.length,
      words,
      wordsPerSecond: +(words / total).toFixed(2),
      talking: `${Math.round(talk * 100)} %`,
      medianSentence: quantile(said.map((x) => wordsOf(x.text).length)),
      longPauses: big,
    },
  };
}
export function checkPost(post: string, voice: string, name: string): Fault[] {
  const f = post
      .split('\n')
      .filter(Boolean)
      .flatMap((l) => tone(`post: "${l.slice(0, 60)}"`, l, name)),
    s = shared(post.replaceAll(name, ''), voice);
  if (s.hits > 2) f.push(fault('post', `It repeats the film: "${s.runs[0]}"`, 'Tell something the film leaves out'));
  return f;
}
