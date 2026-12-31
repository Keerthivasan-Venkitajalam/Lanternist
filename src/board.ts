// A page for the person: where the film is, what it is about, and every picture so far. One file, opened from the disk, no server.
import { existsSync, readdirSync, statSync } from 'node:fs';
import type { Film } from './film.ts';
import { STEPS, type State } from './state.ts';
import type { Concept } from './steps/concepts.ts';
import type { Facts } from './steps/facts.ts';

const NAMES: Record<string, string> = {
  facts: 'Facts',
  concepts: 'Ideas',
  contest: 'Contest',
  final: 'Best four',
  look: 'Look',
  script: 'Script',
  world: 'World',
  shots: 'Scenes',
  sound: 'Sound',
  review: 'Review',
  done: 'Film',
};
/** Everything on the page was written by a model or came out of a project. None of it is markup. */
export const safe = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const colour = (c: unknown, or: string) => (/^#[0-9a-f]{3,8}$/i.test(String(c)) ? String(c) : or);
const read = <T>(f: Film, p: string): T | null => {
  try {
    return f.has(p) ? f.read<T>(p) : null;
  } catch {
    return null;
  }
};
export function board(film: Film, s: State): string {
  const facts = read<Facts>(film, 'facts.json'),
    idea = read<{ concepts: Concept[] }>(film, 'concepts.json')?.concepts.find((c) => c.id === s.concept),
    look = read<Film['look']>(film, 'look.json'),
    script = read<Film['script']>(film, 'script.json'),
    file = (p: string) => (film.has(p) ? `${p.split('/').map(encodeURIComponent).join('/')}?${Math.round(statSync(film.path(p)).mtimeMs)}` : null),
    way = s.kind === 'poster' ? STEPS.filter((x) => ['facts', 'look', 'script', 'shots', 'review', 'done'].includes(x)) : STEPS,
    at = way.indexOf(s.step),
    out = existsSync(film.path('out')) ? readdirSync(film.path('out')).find((n) => n.endsWith('.mp4') && !n.endsWith('-small.mp4')) : undefined,
    video = (out && file(`out/${out}`)) || file('build/draft.mp4'),
    world = file('build/looks/world.jpg');
  const ground = colour(look?.ground, '#16181a'),
    ink = colour(look?.ink, '#f1efe8'),
    accent = colour(look?.accent, '#e2b04a');
  let start = 0;
  const scenes = (script?.scenes ?? []).map((x) => {
    const from = start,
      long = (x.beats * 60) / (script?.bpm || 60),
      pic = /^[a-z][a-z0-9-]*$/.test(x.id) ? file(`build/looks/${x.id}.jpg`) : null;
    start += long;
    return `<article><p class="t">${from.toFixed(0)} s <b>${safe(x.id)}</b> ${s.kept[x.id] ? 'kept' : pic ? 'being made' : 'not yet'}</p>${pic ? `<img src="${pic}" alt="Six moments of the scene ${safe(x.id)}">` : ''}<p>${x.says.map((p) => safe(p.text)).join(' ') || '<i>nobody speaks</i>'}</p>${x.words.length ? `<p class="w">${x.words.map((w) => safe(w.text)).join('<br>')}</p>` : ''}${s.weakest?.[x.id] ? `<p class="n">${safe(s.weakest[x.id])}</p>` : ''}</article>`;
  });
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src 'self' file:;media-src 'self' file:;style-src 'unsafe-inline'">${video ? '' : '<meta http-equiv="refresh" content="20">'}<title>${safe(s.film)}</title><style>
*{box-sizing:border-box}body{margin:0;background:${ground};color:${ink};font:17px/1.5 system-ui,sans-serif}main{max-width:1180px;margin:0 auto;padding:40px 24px 90px}h1{font-size:clamp(30px,5vw,54px);line-height:1.08;margin:0 0 12px;max-width:22ch;text-wrap:balance}h2{font-size:22px;margin:52px 0 14px}p{margin:0 0 10px;max-width:68ch}
ol{list-style:none;display:flex;flex-wrap:wrap;gap:6px 20px;padding:0;margin:0 0 40px;font-size:15px}li{opacity:.75}li.now{opacity:1;font-weight:700;border-bottom:3px solid ${accent}}li.past::before{content:"✓ "}
img,video{display:block;width:100%;height:auto;border-radius:4px;margin:10px 0}section.s{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,460px),1fr));gap:34px 28px}.t{font-size:15px}.w{border-left:3px solid ${accent};padding-left:12px}.n::before{content:"To change: ";font-weight:700}
</style><main><ol>${way.map((x, i) => `<li${i === at ? ' class="now" aria-current="step"' : i < at ? ' class="past"' : ''}>${NAMES[x]}</li>`).join('')}</ol>
<h1>${safe(idea?.sentence ?? facts?.product ?? s.film)}</h1>${idea ? `<p>${safe(idea.turn)}</p>` : ''}${facts ? `<p>${safe(facts.whole?.does)}</p>` : ''}
${video ? `<h2>${out ? 'The film' : 'The draft'}</h2><video controls preload="metadata" src="${video}"></video>` : ''}${script?.silent ? `<h2>What somebody without sound learns</h2><p>${safe(script.silent)}</p>` : ''}${world ? `<h2>The things in it</h2><img src="${world}" alt="Every thing that was built for this film">` : ''}${scenes.length ? `<h2>The scenes</h2><section class="s">${scenes.join('')}</section>` : ''}
${s.let.length ? `<h2>Let through</h2>${s.let.map((x) => `<p>${safe(x.where)}: ${safe(x.says)}. ${safe(x.why)}</p>`).join('')}` : ''}</main></html>`;
}
