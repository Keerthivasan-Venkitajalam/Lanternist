// The way of a poster film: facts, a route, a story told as data, a look at the pictures, a stranger's eyes. The rest happens by itself.
import { mkdirSync, copyFileSync, readFileSync, rmSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import freeCard from './cards/free.md';
import routeCard from './cards/route.md';
import stillsCard from './cards/stills.md';
import storyCard from './cards/story.md';
import strangerCard from './cards/stranger.md';
import { card, gate, go, judge, keep, ok, realPictures, refuse, shape, show, theatre, type Answer, type Data } from './flow.ts';
import { checkScript } from './check-script.ts';
import { past } from './check-look.ts';
import type { Film } from './film.ts';
import { judgeSound } from './gauge.ts';
import { mix, sheet } from './render.ts';
import { NOISES } from './sound.ts';
import { hash, print, saveState, type State } from './state.ts';
import type { Facts } from './steps/facts.ts';
import {
  bring,
  build,
  change,
  checkRoute,
  checkStory,
  conceptsOf,
  HEADS,
  lookOf,
  loosen,
  pictureList,
  readData,
  RouteSchema,
  StorySchema,
  type Route,
  type Story,
} from './steps/story.ts';
import { layVoice, toRead } from './voice.ts';
import { wordsOf, type Fault } from './words.ts';

const facts = (f: Film) => f.read<Facts>('facts.json');
const story = (f: Film) => f.read<Story>('story.json');
/** What a scene is made of, as a short name. The times do not count: they follow the voice. */
const mark = (film: Film, id: string) => {
  const s = story(film).scenes.find((x) => x.id === id),
    own = film.path('shots', `${id}.mjs`);
  return `${hash(film.path('look.json'), ...(s?.picture === 'own' ? [own, film.path('world.mjs')] : []))}-${JSON.stringify([
    s?.picture,
    s?.with,
    s?.title,
    s?.line,
    s?.says,
  ])
    .split('')
    .reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7)
    .toString(36)}`;
};
export const keptPoster = (film: Film, s: State, id: string) => !!s.kept[id] && s.kept[id] === mark(film, id);

const listed = (film: Film) => {
  const f = facts(film);
  return `## Your facts\n${[...f.facts, ...f.limits].map((x) => `${x.id}: ${x.says} ("${x.quote.replace(/\s+/g, ' ').slice(0, 150)}")`).join('\n')}\nEverything it is good for: ${f.whole.can.join(', ')}. The main one: ${f.whole.main ?? f.whole.can[0]}.${f.whole.trust ? ` Why it can be believed: ${f.whole.trust}.` : ''}\nOne sentence: ${f.whole.does}\nThe case: ${f.scene}`;
};
const inBox = (film: Film) => {
  const r = realPictures(film),
    other = film
      .sources()
      .filter((x) => x.startsWith('assets/'))
      .map((x) => x.slice(7))
      .filter((x) => !r.some((q) => q.name === x));
  return `## In film/assets\n${r.map((x) => `${x.name}: ${x.shows}`).join('\n')}${other.length ? `\nAlso: ${other.slice(0, 40).join(', ')}` : ''}${r.length || other.length ? '' : 'Nothing yet.'}\nText files of the project (an example, an output you saved under film/research) can be named too; they are copied here by themselves.`;
};
export function posterCard(film: Film, s: State): string {
  const free = s.hand === 'free' ? freeCard : '';
  switch (s.step) {
    case 'look': {
      const f = facts(film),
        p = past().filter((x) => x.poster);
      return `${routeCard}\n## What it does\n${f.whole.does}\nThe rule that decides: ${f.mechanism.decision}\nToday instead: ${f.mechanism.usual}\nWhy now: ${f.whole.now}\nThe case: ${f.scene}\n\n${inBox(film)}\n\n## Letters\n${Object.entries(
        HEADS,
      )
        .map(([k, v]) => `${k}: ${v}`)
        .join(
          '\n',
        )}${p.length ? `\n\n## Earlier films. Go another way\n${p.map((x) => `${x.film}: ${Object.values(x.poster!).join(', ')}. ${x.sentence}`).join('\n')}` : ''}${free ? `\n${free.split('\n- ')[0]}\nThe traveller may be your own too: "kind": "own", from film/world.mjs.` : ''}`;
    }
    case 'script': {
      const r = film.read<Route>('route.json'),
        idea = r.ideas.find((x) => x.id === r.pick)!;
      return `${storyCard.replace('{{PICTURES}}', pictureList())}${free}\n## The route\n${idea.sentence}\nThe best picture: ${idea.best}\nThe stops: ${r.stops.map((x) => `${x.picture} = ${x.means}`).join('; ')}\nIt goes by ${r.journey}, ${r.aspect}. The traveller: ${r.traveller.is}.\n\n${listed(film)}\n\n${inBox(film)}\n\nNoises, if you want one more ("sounds": [{ "on": 2, "sound": "bell" }]): ${Object.keys(NOISES).join(', ')}`;
    }
    case 'shots': {
      const open = film.script.scenes.filter((x) => !keptPoster(film, s, x.id)),
        weak = Object.entries(s.weakest ?? {}).filter(([k]) => open.some((x) => x.id === k));
      return `${stillsCard}\n## Still open: ${open.map((x) => x.id).join(', ') || 'none'}${weak.length ? `\nWhat the review said:\n${weak.map(([k, v]) => `${k}: ${v}`).join('\n')}` : ''}\nThe scenes as they are stand in film/story.json. To see them again: the tool \`look\`.`;
    }
    case 'review':
      return s.draft === print(film)
        ? strangerCard
        : '# Step 5 of 6. The draft\n\nIt is filmed by itself. Call `status` until it is done. You get the film on sheets and everything that was measured. A recorded voice can be handed in at any time: { "voice": "path/to/recording.mp3" }; all pictures follow it.';
    case 'done':
      return '# Step 6 of 6. Everything is approved\n\nThe final film is being made by itself. Call `status` until it is done. The files will be in film/out. Show the person the film, and film/WHY.md.';
    default:
      return '';
  }
}

export function route(film: Film, s: State, data: Data, why?: string): Answer {
  const p = RouteSchema.safeParse(data);
  if (!p.success) return refuse(shape(p.error));
  const r = p.data,
    f = checkRoute(
      film,
      r,
      past().map((x) => ({ film: x.film, ...(x.poster ? { way: x.poster } : {}) })),
      s.film,
    ),
    no = gate(film, s, 'look', f, why);
  if (no) return no;
  film.write('route.json', r);
  film.write('concepts.json', conceptsOf(r));
  film.write('look.json', lookOf(r));
  s.concept = r.pick;
  return go(film, s, 'script', `The route is set.${f.length ? `\n${show(f)}` : ''}`);
}

/** Reads a story, holds it against everything, and writes the film from it. */
function take(film: Film, s: State, raw: Data, why?: string): { no?: Answer; faults: Fault[]; numbers: string } {
  const { because: _, ...d } = loosen(raw),
    p = StorySchema.safeParse(d);
  if (!p.success) {
    film.write('build/story-try.json', d);
    const scenes = (d.scenes as { id?: string }[] | undefined) ?? [];
    return { no: refuse(shape(p.error).replace(/scenes\.(\d+)/g, (m, i) => (scenes[+i]?.id ? `${scenes[+i]!.id} (${m})` : m))), faults: [], numbers: '' };
  }
  const { story: st, faults: odd } = readData(p.data);
  film.write('build/story-try.json', st);
  // Data in the wrong shape cannot be let through: there would be no picture.
  if (odd.length)
    return { no: refuse(`Not yet. The data of these pictures:\n${show(odd)}\n\nYour last try lies in film/build/story-try.json.`), faults: [], numbers: '' };
  const f = facts(film),
    lost = bring(film, st);
  if (lost.length) return { no: refuse(`Not yet:\n${show(lost)}`), faults: [], numbers: '' };
  const before = film.has('story.json') ? readFileSync(film.path('story.json'), 'utf8') : null,
    old = film.has('script.json') ? readFileSync(film.path('script.json'), 'utf8') : null,
    script = build(film, st, f),
    r = checkScript(script, f, film.scenes(script), true),
    all = [...checkStory(film, st, f, s.hand === 'free'), ...r.faults],
    no = gate(film, s, 'script', all, why);
  if (no) {
    // What was accepted before still stands.
    if (before && old) build(film, JSON.parse(before) as Story, f);
    else {
      rmSync(film.path('script.json'), { force: true });
      for (const x of st.scenes) rmSync(film.path('shots', `${x.id}.json`), { force: true });
    }
    return { no, faults: all, numbers: '' };
  }
  film.write('story.json', st);
  film.write('voice.txt', `${toRead(film)}\n`);
  return {
    faults: all,
    numbers: Object.entries(r.numbers)
      .map(([k, v]) => `${k} ${v}`)
      .join(', '),
  };
}
export async function tell(film: Film, s: State, data: Data, why?: string): Promise<Answer> {
  const r = take(film, s, ((data.script ?? data.story ?? data) as Data) ?? {}, why);
  if (r.no) return r.no;
  s.step = 'shots';
  saveState(film, s);
  const a = await stills(film, s, {}, why);
  return { ...a, text: `The story holds: ${r.numbers}.${r.faults.length ? `\n${show(r.faults)}` : ''}\n\n${a.text}` };
}
/** Three moments of a scene: when it has begun, when it happens, and when it is over. */
const moments = (x: { seconds: number; says: { at: number }[] }) => {
  const turn = x.says[1]?.at ?? x.seconds * 0.4;
  return [Math.min(1.5, x.seconds * 0.25), Math.min(x.seconds - 1, turn + 1.3), x.seconds - (x.seconds > 4 ? 0.7 : 0.4)];
};
export async function stills(film: Film, s: State, data: Data, why?: string): Promise<Answer> {
  const ch = data.change,
    said: string[] = [];
  if (ch && typeof ch === 'object') {
    const list: [string, Data][] = Array.isArray(ch) ? (ch as Data[]).map((x) => [String(x.id), x]) : (Object.entries(ch) as [string, Data][]),
      ids = story(film).scenes.map((x) => x.id),
      odd = list.find(([k]) => !ids.includes(k));
    if (odd)
      return refuse(
        `There is no scene "${odd[0]}". There are: ${ids.join(', ')}. To add or remove scenes, submit { "back": "script" } and then the whole story.`,
      );
    let next = story(film) as unknown as Data;
    // What was not named stays. Said aloud, or a sign nobody wants any more hangs there and nobody knows why.
    const stays = list.flatMap(([id, d]) => {
      const x = story(film).scenes.find((y) => y.id === id)!,
        w = d.with as Data | undefined,
        old = Object.keys(x.with).filter((k) => w && !(k in w));
      return w && old.length && (!d.picture || d.picture === x.picture) ? [`${id}: ${old.join(', ')}`] : [];
    });
    for (const [id, d] of list) next = change(next as unknown as Story, id, d);
    const r = take(film, s, next, why);
    if (r.no) return r.no;
    said.push(
      `Changed: ${list.map(([k]) => k).join(', ')}. ${r.numbers}${stays.length ? `\nStayed in "with" as it was: ${stays.join('; ')}. null takes a field away.` : ''}`,
    );
  } else if (Array.isArray(data.scenes)) {
    const r = take(film, s, data, why);
    if (r.no) return r.no;
    said.push(`The story was changed. ${r.numbers}`);
  }
  const scenes = film.scenes(),
    seen = (data.seen && typeof data.seen === 'object' ? data.seen : {}) as Record<string, unknown>,
    short: string[] = [];
  for (const x of scenes) {
    const m = mark(film, x.id),
      shown = s.takes[x.id]?.at(-1);
    if (keptPoster(film, s, x.id) || typeof seen[x.id] !== 'string') continue;
    if (wordsOf(String(seen[x.id])).length < 6) short.push(x.id);
    // What was seen has to be what is there now.
    else if (shown?.hash === m && (!shown.hard || (why && wordsOf(why).length > 3 && (s.takes[x.id]?.length ?? 0) > 2))) {
      s.kept[x.id] = m;
      if (shown.hard) s.let.push({ where: x.id, says: `${shown.hard} measured faults`, why: why! });
    }
  }
  const open = scenes.filter((x) => !keptPoster(film, s, x.id));
  saveState(film, s);
  if (!open.length) return voiced(film, s, typeof data.voice === 'string' ? data.voice : undefined, said.join('\n'));
  // Only what has not been looked at as it is now, or still has a fault.
  const again = open.filter((x) => s.takes[x.id]?.at(-1)?.hash !== mark(film, x.id) || s.takes[x.id]!.at(-1)!.hard > 0),
    todo = again.length ? again : open;
  let th: Awaited<ReturnType<typeof theatre>>['th'];
  try {
    ({ th } = await theatre(film));
  } catch (e) {
    return refuse(`${said.join('\n')}\nA picture cannot be built:\n${(e as Error).message}`);
  }
  const faults: Fault[] = [],
    rows: Buffer[][] = [];
  for (const x of todo) {
    const shots = [];
    for (const t of moments(x)) shots.push(await th.shoot({ times: [x.start + t], width: 720, samples: 16, measure: true }));
    const f = await judge(film, shots, x.id, true);
    faults.push(...f);
    s.takes[x.id] ??= [];
    s.takes[x.id]!.push({
      n: s.takes[x.id]!.length + 1,
      hash: mark(film, x.id),
      hard: f.filter((q) => q.hard).length,
      soft: f.filter((q) => !q.hard).length,
    });
    rows.push(shots.map((q) => q.jpeg));
    keep(
      film,
      `${x.id}.jpg`,
      await sheet(
        shots.map((q) => q.jpeg),
        3,
        1200,
      ),
    );
  }
  saveState(film, s);
  const tall = film.look.aspect === '4:5',
    per = 4,
    pictures = [];
  for (let i = 0; i * per < rows.length; i++)
    pictures.push(keep(film, `posters-${i + 1}.jpg`, await sheet(rows.slice(i * per, (i + 1) * per).flat(), tall ? 6 : 3, tall ? 1560 : 1380)));
  const bad = faults.some((x) => x.hard);
  return (bad ? refuse : ok)(
    `${said.join('\n')}${said.length ? '\n' : ''}${todo.map((x) => x.id).join(', ')}: three moments each, ${tall ? 'two scenes a row' : 'one scene a row'}, in this order.${faults.length ? `\n${show(faults)}` : '\nNothing measurable is wrong.'}${short.length ? `\nSay more about: ${short.join(', ')}. Six words or more.` : ''}${th.problems.length ? `\nThe browser said: ${th.problems[0]}` : ''}\n\n${card(film, s)}`,
    pictures,
  );
}
/** The voice is laid down, and all pictures follow it. Then the music, and on to the draft. */
export async function voiced(film: Film, s: State, given?: string, before = ''): Promise<Answer> {
  const was = film.has('build/voice-said.json') ? film.read<{ voice: string }>('build/voice-said.json').voice : 'computer',
    voice = given ?? was,
    file = voice === 'computer' || voice === 'none' ? undefined : isAbsolute(voice) ? voice : resolve(film.project, voice),
    st = story(film);
  let how = 'There is no voice.';
  if (voice === 'none') {
    build(film, st, facts(film));
    for (const x of ['voice.wav', 'voice-times.json']) rmSync(film.path('build', x), { force: true });
  } else
    try {
      build(film, st, facts(film));
      const v = await layVoice(film, file, (seconds) => build(film, st, facts(film), seconds));
      how = `The voice is ${v.how}. All pictures follow it, and the film is ${film.length().toFixed(0)} s long.`;
      if (v.faults.some((x) => x.hard)) return refuse(show(v.faults));
      if (file) {
        mkdirSync(film.path('voice'), { recursive: true });
        const to = film.path('voice', file.split(/[\\/]/).pop()!);
        if (resolve(to) !== resolve(file)) copyFileSync(file, to);
      }
    } catch (e) {
      if (file) return refuse((e as Error).message);
      how = `This computer has no voice that could be used (${(e as Error).message.slice(0, 160)}). The film goes on without one.`;
    }
  film.write('voice.txt', `${toRead(film)}\n`);
  film.write('build/voice-said.json', { voice, text: toRead(film) });
  const g = judgeSound(await mix(film, film.path('build', 'sound.wav')));
  return go(
    film,
    s,
    'review',
    `${before}${before ? '\n' : ''}Every scene is kept. ${how}${g.length ? `\n${show(g)}` : ''}\nThe words are in film/voice.txt. The person can record them, or make a voice from them, at any time: submit { "voice": "path/to/recording.mp3" }.`,
  );
}
/** Before a draft: words that were changed are spoken again. */
export async function speakAgain(film: Film, s: State): Promise<Answer | null> {
  if (!film.has('build/voice-said.json')) return null;
  const said = film.read<{ voice: string; text: string }>('build/voice-said.json');
  if (said.text === toRead(film) || said.voice === 'none') return null;
  if (said.voice !== 'computer')
    return refuse(
      'The spoken words were changed, but the recording still says the old ones. Ask the person to record film/voice.txt again, then submit { "voice": "path/to/recording.mp3" }.',
    );
  const step = s.step,
    a = await voiced(film, s);
  s.step = step;
  saveState(film, s);
  return a.failed ? a : null;
}
