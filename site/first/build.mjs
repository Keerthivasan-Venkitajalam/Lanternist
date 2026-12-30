// Puts the website together in dist-site. No framework: one page, one stylesheet, one script.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { FILMS, STEPS, VERDICTS, VOTES, STILLS } from './films.mjs';
import SIZES from './sizes.json' with { type: 'json' };
const OUT = 'dist-site',
  REPO = 'https://github.com/Keerthivasan-Venkitajalam/Lanternist',
  esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/fonts`, { recursive: true });
mkdirSync(`${OUT}/films`, { recursive: true });
for (const f of ['big-shoulders', 'literata', 'jetbrains-mono'])
  cpSync(`node_modules/@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`, `${OUT}/fonts/${f}-latin-wght-normal.woff2`);
cpSync('site/slides', `${OUT}/slides`, { recursive: true });
cpSync('site/page.css', `${OUT}/page.css`);
cpSync('site/icon.svg', `${OUT}/icon.svg`);
cpSync('site/stills', `${OUT}/stills`, { recursive: true });
if (existsSync('site/card.jpg')) cpSync('site/card.jpg', `${OUT}/card.jpg`);
await build({ entryPoints: ['site/lantern.ts'], outfile: `${OUT}/page.js`, bundle: true, format: 'esm', target: 'es2022', minify: true, logLevel: 'warning' });

const films = FILMS.filter((f) => f.url || existsSync(`films/${f.id}/film.mp4`)),
  number = (id) => films.findIndex((f) => f.id === id) + 1,
  clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
for (const f of films) {
  if (f.url) continue;
  cpSync(`films/${f.id}/film.mp4`, `${OUT}/films/${f.id}.mp4`);
  if (existsSync(`films/${f.id}/film.vtt`)) cpSync(`films/${f.id}/film.vtt`, `${OUT}/films/${f.id}.vtt`);
}
const verdict = (f) => `<span class="v ${f.verdict}">${VERDICTS[f.verdict]}</span>`;
const lesson = (f, i) => {
  const { w, h, s } = SIZES[f.id],
    src = f.url ?? `films/${f.id}.mp4`,
    vtt = f.vtt ?? (existsSync(`films/${f.id}/film.vtt`) ? `films/${f.id}.vtt` : null),
    source = f.source ?? `${REPO}/tree/main/films/${f.id}`,
    links = [`<a href="${source}">Everything it was made of</a>`];
  if (f.why) links.push(`<a href="${f.why}">Why it looks like this</a>`);
  if (f.blind) links.push(`<a href="${REPO}/tree/main/docs/blind-${f.blind}">How the judges voted</a>`);
  return `<section class="lesson ${f.paper}" id="${f.id}" aria-labelledby="h-${f.id}">
<div class="top${h > w ? ' tall' : ''}"><div><h2 id="h-${f.id}">${i + 1}. ${esc(f.name)}</h2>
<p>${esc(f.about)}.</p><p class="meta">${verdict(f)}, ${f.day} 2026, ${clock(s)}</p><p class="links">${links.join(' ')}</p></div>
<video controls playsinline preload="none"${f.url ? ' crossorigin="anonymous"' : ''} poster="slides/${f.id}-1.webp" width="${w}" height="${h}" src="${src}" aria-label="${esc(f.name)}">${
    vtt ? `<track kind="captions" srclang="en" label="English" src="${vtt}">` : ''
  }</video></div>
<div class="tray"><ol tabindex="0" aria-label="How ${esc(f.name)} was made, ${f.slides.length} slides">${f.slides
    .map(
      ([at, title, text, engine], n) =>
        `<li><div class="glass"><img src="slides/${f.id}-${n + 1}.webp" alt="" loading="lazy" width="1280" height="800"><span>${n + 1}${typeof at === 'number' ? `, at ${clock(at)}` : ''}</span></div><h3>${esc(title)}</h3><p>${esc(text)}</p>${
          engine ? `<p class="engine">In the engine now. ${esc(engine)}</p>` : ''
        }</li>`,
    )
    .join(
      '',
    )}</ol>${f.slides.length > 1 ? '<div class="push"><button type="button">Back</button><button type="button">Next slide</button></div>' : '<div class="push" hidden><button type="button"></button><button type="button"></button></div>'}</div>
<p class="moral">${esc(f.lesson)}</p></section>`;
};
const run = 'npx -y https://github.com/Keerthivasan-Venkitajalam/Lanternist/releases/latest/download/lanternist.tgz',
  [cmd, ...args] = `${run} mcp`.split(' '),
  json = JSON.stringify({ mcpServers: { lanternist: { command: cmd, args } } }),
  USE = [
    ['Claude Code', `claude mcp add --scope user lanternist -- ${run} mcp`],
    ['Codex, in ~/.codex/config.toml', `[mcp_servers.lanternist]\ncommand = "${cmd}"\nargs = ${JSON.stringify(args)}\ntool_timeout_sec = 180`],
    ['Kiro, Cursor and the rest, as JSON', json],
    ['No MCP', `${run} start path/to/project`],
  ];
const hero = ['critwall', 'invoice-4', 'wicketgate', 'hgc-jepa', 'vaultlint', 'critwall-2', 'invoice-2', 'cleartag-4', 'critwall-1', 'cleartag-2']
  .filter(number)
  .map((id) => {
    const f = films.find((x) => x.id === id),
      n = { critwall: 3, vaultlint: 3, wicketgate: 1, 'hgc-jepa': 2, 'critwall-2': 1, 'cleartag-4': 2 }[id] ?? 1;
    return { src: `slides/${id}-${n}.webp`, title: `${number(id)}. ${f.name}.`, verdict: VERDICTS[f.verdict], href: `#${id}` };
  });
const title = 'lanternist. Point it at a project, get a film',
  text = 'An MCP server that makes films about software, and every film that taught it how. The good ones, the flops, and the reason for each.';
writeFileSync(
  `${OUT}/index.html`,
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${text}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${text}"><meta property="og:image" content="https://keerthivasan-venkitajalam.github.io/Lanternist/card.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0d0a10"><link rel="icon" href="icon.svg" type="image/svg+xml"><link rel="preload" href="fonts/big-shoulders-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="page.css"></head><body>
<a class="skip" href="#films">Skip to the films</a>
<div class="hall"><canvas aria-hidden="true"></canvas><header><b>lanternist</b><a href="#films">Films</a><a href="#use">Use it</a><a href="${REPO}">GitHub</a></header>
<div class="words"><h1>Point it at a project. Get a film.</h1><p>lanternist is an MCP server. Your coding agent brings the thinking, and it brings the studio, the rules, and everything ${films.length} films got right or wrong.</p><a class="go" href="#films">See all ${films.length} films</a></div>
<div class="desk"><a class="now" href="#critwall"></a><button type="button" class="next">Next slide</button><button type="button" class="pause">Stop the lantern</button></div></div>
<main>
<section class="bill" id="films"><h2>${films.length} films, and what each one taught</h2><p class="true">lanternist is how these films are made, turned into an MCP server. The first eight are where it comes from: the same steps, before there was a server for them. The ones that say so were made through it, and the two rivals without it. The flops are here too, because most of the rules come from those.</p>
<ol>${films.map((f, i) => `<li><a href="#${f.id}"><span class="n">${i + 1}</span><span class="t">${esc(f.name)}</span>${verdict(f)}<span class="d">${clock(SIZES[f.id].s)}</span></a></li>`).join('')}</ol></section>
${films.map(lesson).join('\n')}
<section class="steps" id="steps"><h2>Ten steps, and who paid for them</h2><p>An agent gets one step at a time and can’t skip any. The engine opens the files, looks at every picture and sends back what isn’t good enough.</p>
<ol>${STEPS.map(([n, t, id], i) => `<li><i>${i + 1}</i><b>${n}</b><p>${esc(t)}</p>${number(id) ? `<a href="#${id}">Learned from film ${number(id)}</a>` : ''}</li>`).join('')}</ol></section>
<section class="stills" id="stills"><h2>Six pictures that went with them</h2><p>In the order they were made. The first two list everything a tool can do. The other four say one thing. A film from the engine now comes with two pictures like that, one for a link and one for a feed.</p>
<ul>${STILLS.map(([f, name, alt]) => `<li><a href="https://github.com/Keerthivasan-Venkitajalam/${name}"><img src="stills/${f}.webp" alt="${esc(alt)}" loading="lazy"><span>${name}</span></a></li>`).join('')}</ul></section>
<section class="votes" id="votes"><h2>Does it work? Not yet, says the jury</h2><p>Claude Sonnet made each film twice, once with the engine and once without. Four judges, all of them language models, saw pictures and words of both without knowing which is which. A dot is a vote for the engine. Its invoice films are remembered, but nobody finds them more finished, and with ClearTag it lost nearly everything, three times. The last of those films came from a single sentence, and most judges understood it better with the sound off. That is what is being worked on.</p>
<div class="wide" tabindex="0" role="region" aria-label="Votes in seven rounds"><table><thead><tr><th scope="col">Votes for the engine, of four</th>${['Invoice 1', 'Invoice 2', 'Invoice 3', 'Invoice 4', 'ClearTag 1', 'ClearTag 2', 'ClearTag 3'].map((n) => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${VOTES.map(
    ([q, v]) =>
      `<tr><th scope="row">${q}</th>${v.map((n) => `<td><span class="p" aria-hidden="true">${[1, 2, 3, 4].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>${n}</td>`).join('')}</tr>`,
  ).join('')}</tbody></table></div></section>
<section class="use" id="use"><h2>Use it</h2><p>Add it to your agent, then say: make a film about this project with lanternist. It needs Node 20, ffmpeg, and Chrome or Edge.</p>
<dl>${USE.map(([n, c]) => `<dt>${n}</dt><dd><pre tabindex="0"><code>${esc(c)}</code></pre><button type="button" data-copy>Copy</button></dd>`).join('')}</dl>
<ul><li>Everything is made on your computer. The films are drawn in your browser, frame by frame.</li><li>The voice of your computer is only there for the timing. For the real one, read the words yourself or have them read, and hand over the recording.</li><li>Two projects and four judges per round show a direction. They prove nothing.</li></ul></section>
</main>
<footer><p>A lanternist showed glass slides to a room full of people and read aloud what was on them. critwall’s film is an independent review and not connected with Vercel. The companies on the invoices are made up.</p><a href="${REPO}">GitHub</a></footer>
<script type="application/json" id="slides">${JSON.stringify(hero).replace(/</g, '\\u003c')}</script><script type="module" src="page.js"></script></body></html>`,
);
console.log(`dist-site: ${films.length} films`);
