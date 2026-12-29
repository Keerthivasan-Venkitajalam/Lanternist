// Holds the script and the timeline against the limits, before a single picture is made.
import type { Script } from './film.ts';
import type { Facts } from './steps/facts.ts';
import { NOISES } from './sound.ts';
import { alike, bag, fault, plain, quantile, shared, speech, sweeping, tone, wordsOf, type Fault } from './words.ts';

export interface Timed {
  id: string;
  start: number;
  seconds: number;
}
export const JOBS = ['open', 'break', 'name', 'whole', 'part', 'proof', 'turn', 'limits', 'return'] as const;
export function checkScript(s: Script, facts: Facts, scenes: Timed[]): { faults: Fault[]; numbers: Record<string, number | string> } {
  const f: Fault[] = [],
    total = scenes.reduce((a, x) => a + x.seconds, 0),
    name = facts.product,
    ids = new Set([...facts.facts, ...facts.limits].map((x) => x.id));
  const said: { at: number; end: number; text: string; scene: string }[] = [];
  if (total < 25 || total > 200)
    f.push(fault('script', `The film is ${total.toFixed(0)} s long`, '45 to 90 s for most projects, up to 180 s if there is that much to see'));
  const seen = new Set<string>();
  s.scenes.forEach((x, i) => {
    const t = scenes[i]!;
    if (seen.has(x.id)) f.push(fault(x.id, 'Two scenes have this id', 'Give each its own'));
    seen.add(x.id);
    if (!/^[a-z][a-z0-9-]*$/.test(x.id)) f.push(fault(x.id, 'The id is also a file name', 'Small letters, digits and hyphens'));
    if (!JOBS.includes(x.job as never)) f.push(fault(x.id, `"${x.job}" is not a job`, `One of: ${JOBS.join(', ')}`));
    if (t.seconds < 2.4) f.push(fault(x.id, `It lasts ${t.seconds.toFixed(1)} s`, 'At least 2.5 s'));
    if (t.seconds > 30) f.push(fault(x.id, `It lasts ${t.seconds.toFixed(0)} s`, 'Split it: at most 30 s'));
    for (const p of x.says) {
      const at = t.start + p.at,
        end = at + speech(p.text);
      said.push({ at, end, text: p.text, scene: x.id });
      f.push(...tone(`${x.id}: "${p.text}"`, p.text, name));
      const n = wordsOf(p.text).length;
      if (n > 14) f.push(fault(`${x.id}: "${p.text}"`, `${n} words`, 'At most 14, better 7. Make two sentences'));
      for (const id of p.fact ?? []) if (!ids.has(id)) f.push(fault(`${x.id}: "${p.text}"`, `There is no fact "${id}"`, `Known: ${[...ids].join(', ')}`));
      if (
        !p.fact?.length &&
        (/\d/.test(p.text) ||
          /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand|million|percent|half|twice)\b/i.test(
            p.text,
          ))
      )
        f.push(fault(`${x.id}: "${p.text}"`, 'It has a number and no fact', 'Name the fact it comes from, or leave the number out'));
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
      if (n > 11) f.push(fault(`${x.id}, on screen: "${w.text}"`, `${n} words on screen`, 'At most 11, better 5'));
      const stay = w.to - w.from;
      if (stay < Math.max(1.6, n * 0.33))
        f.push(fault(`${x.id}, on screen: "${w.text}"`, `It stays ${stay.toFixed(1)} s`, `Nobody can read it. Give it ${Math.max(2, n * 0.4).toFixed(1)} s`));
      if (w.to > t.seconds + 0.05 || w.from < 0)
        f.push(fault(`${x.id}, on screen: "${w.text}"`, 'It is outside the scene', `The scene is ${t.seconds.toFixed(1)} s long`));
      void j;
    }
    if (!x.sees || wordsOf(x.sees).length < 8) f.push(fault(x.id, 'It does not say what is seen', 'Describe the picture so that somebody else could draw it'));
    if (!x.changes) f.push(fault(x.id, 'It does not say what changes', 'One thing changes in a scene. Name it'));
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
  if (talk > 0.72)
    f.push(fault('script', `Somebody talks for ${Math.round(talk * 100)} % of the film`, 'At most 65 %. Cut sentences that the picture already says'));
  if (talk < 0.3)
    f.push(fault('script', `Somebody talks for only ${Math.round(talk * 100)} % of the film`, 'Shorten scenes, or say what cannot be seen', false));
  const big = gaps.filter((g) => g >= 1.2).length;
  if (said.length > 5 && big < 3)
    f.push(fault('script', `There are ${big} pauses of more than a second`, 'At least 3. After something surprising, let the picture work alone'));
  if (said.length > 5 && quantile(gaps, 0.9) < 1.8 * Math.max(0.2, quantile(gaps, 0.2)))
    f.push(fault('script', 'All pauses are the same length', 'Some sentences follow at once, others wait'));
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
  for (const [j, why] of [
    ['open', 'a first picture without the product'],
    ['break', 'the moment something believed turns out wrong'],
    ['whole', 'everything it is good for, on one picture, soon after the name'],
    ['proof', 'the real thing: real output, real pixels, real data'],
    ['limits', 'what it does not do, said aloud'],
    ['return', 'the first picture again, changed'],
  ] as const)
    if (!jobs.has(j) && !(j === 'break' && jobs.has('turn'))) f.push(fault('script', `No scene has the job "${j}"`, `It is ${why}`));
  const part = (j: string) => s.scenes.reduce((a, x, i) => a + (x.job === j || (j === 'proof' && x.proof) ? scenes[i]!.seconds : 0), 0) / total;
  if (part('proof') < 0.15)
    f.push(
      fault(
        'script',
        `The real thing is on screen for ${Math.round(part('proof') * 100)} % of the film`,
        'At least 20 %: mark scenes that show it with "proof": true',
      ),
    );
  if (part('limits') < 0.03) f.push(fault('script', `Limits get ${Math.round(part('limits') * 100)} % of the film`, 'At least 4 %, in the voice'));
  if (part('limits') > 0.11)
    f.push(fault('script', `Limits get ${Math.round(part('limits') * 100)} % of the film`, 'At most 10 %. One or two sentences, said plainly, and on'));
  // A film that ends on what does not work is remembered as something unfinished.
  const at = (j: string) => s.scenes.findIndex((x) => x.job === j),
    lastLimit = s.scenes.findLastIndex((x) => x.job === 'limits');
  if (lastLimit >= 0 && lastLimit === s.scenes.length - 2)
    f.push(fault('script', 'The limits are the last thing before the end', 'Put them before the last "proof" or "turn". The end belongs to what it can do'));
  const whole = s.scenes.filter((x) => x.job === 'whole');
  if (whole.length) {
    const told = new Set(whole.flatMap((x) => x.says.flatMap((p) => p.fact ?? []))),
      left = facts.whole.can.filter((i) => !told.has(i));
    if (left.length > facts.whole.can.length * 0.34)
      f.push(
        fault(
          'script',
          `The scene "whole" leaves out ${left.join(', ')}`,
          'A visitor has to know what the project is for. Say all of it, short, and name the facts',
        ),
      );
    if (part('whole') < 0.07) f.push(fault('script', `What it does gets ${Math.round(part('whole') * 100)} % of the film`, 'At least 8 %'));
    if (at('whole') > s.scenes.length * 0.62) f.push(fault('script', 'What it does comes too late', 'Soon after the name'));
  }
  const end = s.scenes.at(-1)!.words.map((w) => w.text);
  if (!end.some((t) => plain(t).includes(plain(facts.address)) || plain(facts.address).includes(plain(t))))
    f.push(fault('script', 'The address is not on the last picture', `Show "${facts.address}" in the last scene`));
  if (!end.some((t) => wordsOf(t).length > 3 && !plain(t).includes(plain(facts.address))))
    f.push(fault('script', 'The last picture does not say what this is', `One short line under the name, from: ${facts.whole.does}`));
  const mute = s.scenes.filter((x) => !x.words.length).length / s.scenes.length;
  if (mute > 0.4)
    f.push(
      fault(
        'script',
        `${Math.round(mute * 100)} % of the scenes have no words on screen`,
        'Most people watch without sound. Read only the words on screen, in order: do they say what this is, what is wrong today and what it does?',
      ),
    );
  const lim = s.scenes
    .filter((x) => x.job === 'limits')
    .flatMap((x) => x.says)
    .filter((p) => p.fact?.some((i) => facts.limits.some((l) => l.id === i))).length;
  if (lim < 1)
    f.push(fault('script', 'No sentence in the limits scene names a limit from facts.json', 'Give the sentence its fact, for example "fact": ["limit-1"]'));
  if (s.scenes[0]?.job !== 'open') f.push(fault('script', 'The first scene is not "open"', 'Begin with a thing, not with the product'));
  if (s.scenes.at(-1)?.job !== 'return') f.push(fault('script', 'The last scene is not "return"', 'End on the first picture, changed'));
  const lens = scenes.map((x) => x.seconds),
    m = quantile(lens);
  if (lens.length > 4 && lens.filter((l) => Math.abs(l - m) < m * 0.12).length / lens.length > 0.7)
    f.push(fault('script', 'Nearly all scenes have the same length', 'Short for a fact, long for something to look at'));
  if (new Set(s.scenes.map((x) => plain(x.sees).split(' ').slice(0, 4).join(' '))).size < s.scenes.length * 0.7)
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
