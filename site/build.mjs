// Puts the website together in dist-site. No framework: one page, one stylesheet, one script.
import { cpSync, existsSync, linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { FILMS, STEPS, VERDICTS, VOTES, STILLS } from './films.mjs';
import SIZES from './sizes.json' with { type: 'json' };
import TONES from './tones.json' with { type: 'json' };
import { REEL } from './loops.mjs';
import { ROUNDS, SENT_BACK, JURY, FIRST } from './films.mjs';
const OUT = 'dist-site',
  REPO = 'https://github.com/Keerthivasan-Venkitajalam/Lanternist',
  esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/fonts`, { recursive: true });
mkdirSync(`${OUT}/films`, { recursive: true });
cpSync('node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2', `${OUT}/fonts/archivo.woff2`);
cpSync('node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', `${OUT}/fonts/mono.woff2`);
cpSync('site/slides', `${OUT}/slides`, { recursive: true });
cpSync('site/page.css', `${OUT}/page.css`);
cpSync('site/icon.svg', `${OUT}/icon.svg`);
cpSync('site/stills', `${OUT}/stills`, { recursive: true });
cpSync('site/loops', `${OUT}/loops`, { recursive: true, filter: (f) => !f.endsWith('.mjs') });
if (existsSync('site/card.jpg')) cpSync('site/card.jpg', `${OUT}/card.jpg`);
await build({ entryPoints: ['site/page.ts'], outfile: `${OUT}/page.js`, bundle: true, format: 'esm', target: 'es2022', minify: true, logLevel: 'warning' });

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const films = FILMS.filter((f) => f.url || existsSync(`films/${f.id}/film.mp4`)),
  number = (id) => films.findIndex((f) => f.id === id) + 1,
  clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
for (const f of films) {
  if (f.url) continue;
  // The same file under a second name: half a gigabyte of films does not have to lie on the disk twice.
  try {
    linkSync(`films/${f.id}/film.mp4`, `${OUT}/films/${f.id}.mp4`);
  } catch {
    cpSync(`films/${f.id}/film.mp4`, `${OUT}/films/${f.id}.mp4`);
  }
  if (existsSync(`films/${f.id}/film.vtt`)) cpSync(`films/${f.id}/film.vtt`, `${OUT}/films/${f.id}.vtt`);
}
const verdict = (f) => `<span class="v ${f.verdict}">${VERDICTS[f.verdict]}</span>`,
  by = (id) => films.find((f) => f.id === id),
  // The room takes the colour of the film in the gate: its mean, dark, and stronger than it was.
  tone = (id) => {
    const c = TONES[id] ?? [60, 50, 60],
      m = (c[0] + c[1] + c[2]) / 3,
      s = c.map((x) => Math.max(4, m + (x - m) * 2.1)),
      top = Math.max(...s);
    return `rgb(${s.map((x) => Math.round(16 + (x / top) * 46)).join(' ')})`;
  };
const page = (f) => {
  const { w, h, s } = SIZES[f.id],
    src = f.url ?? `films/${f.id}.mp4`,
    vtt = f.vtt ?? (existsSync(`films/${f.id}/film.vtt`) ? `films/${f.id}.vtt` : null),
    links = [`<a href="${f.source ?? `${REPO}/tree/main/films/${f.id}`}">Everything it was made of</a>`];
  if (f.why) links.push(`<a href="${f.why}">Why it looks like this</a>`);
  if (f.blind) links.push(`<a href="${REPO}/tree/main/docs/blind-${f.blind}">How the judges voted</a>`);
  return `<dialog id="${f.id}" aria-labelledby="h-${f.id}" style="--tone:${tone(f.id)}"><button type="button" class="shut" aria-label="Close">Close</button>
<div class="play${h > w ? ' tall' : ''}"><video controls playsinline preload="none"${f.url ? ' crossorigin="anonymous"' : ''} poster="slides/${f.id}-1.webp" width="${w}" height="${h}" src="${src}" aria-label="${esc(f.name)}">${vtt ? `<track kind="captions" srclang="en" label="English" src="${vtt}">` : ''}</video>
<div class="about"><h2 id="h-${f.id}">${esc(f.name)}</h2><p>${esc(f.about)}.</p><p class="meta">${verdict(f)} ${f.day} 2026, ${clock(s)}</p><p class="moral">${esc(f.lesson)}</p><p class="links">${links.join('')}</p></div></div>
<ol class="slides">${f.slides
    .map(
      ([at, title, text, engine], n) =>
        `<li><img src="slides/${f.id}-${n + 1}.webp" alt="" loading="lazy" width="1280" height="800"><h3>${typeof at === 'number' ? `<span>${clock(at)}</span> ` : ''}${esc(title)}</h3><p>${esc(text)}</p>${engine ? `<p class="engine">${['lost', 'won', 'rival', 'redrawn'].includes(f.verdict) ? 'What came of it' : 'Now a rule'}: ${esc(engine)}</p>` : ''}</li>`,
    )
    .join('')}</ol></dialog>`;
};
const run = 'npx -y https://github.com/Keerthivasan-Venkitajalam/Lanternist/releases/latest/download/lanternist.tgz',
  [cmd, ...args] = `${run} mcp`.split(' '),
  json = JSON.stringify({ mcpServers: { lanternist: { command: cmd, args } } }, null, 2),
  logo = (n) =>
    readFileSync(`site/logos/${n}.svg`, 'utf8')
      .replace(/<title>.*?<\/title>/, '')
      .replace(/ style="[^"]*"/, '')
      .replace('<svg', '<svg aria-hidden="true"'),
  USE = [
    ['Claude Code', 'claudecode', 'Run this once in a terminal.', `claude mcp add --scope user lanternist -- ${run} mcp`],
    [
      'Codex',
      'codex',
      'Goes into ~/.codex/config.toml',
      `[mcp_servers.lanternist]\ncommand = "${cmd}"\nargs = ${JSON.stringify(args)}\ntool_timeout_sec = 180`,
    ],
    ['Cursor', 'cursor', 'Goes into ~/.cursor/mcp.json', json],
    ['Kiro', 'kiro', 'Goes into ~/.kiro/settings/mcp.json', json],
    ['No agent', null, 'The command line shows the same steps.', `${run} start path/to/project`],
  ];
let sum = 0;
const reel = REEL.map(([id, , s]) => {
  const at = sum;
  sum += s;
  return { at: +at.toFixed(2), id, title: by(id).name };
});
const title = 'lanternist. Point it at a project, get a film',
  text = 'An MCP server that lets your coding agent make films about software. Watch every film that taught it how, the flops too.',
  dots = (n) => `<span class="p" aria-hidden="true">${[1, 2, 3, 4].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`,
  last = VOTES[0][1].length - 1,
  total = VOTES.reduce((a, [, v]) => a + v[last], 0);
writeFileSync(
  `${OUT}/index.html`,
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${text}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${text}"><meta property="og:image" content="https://keerthivasan-venkitajalam.github.io/Lanternist/card.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#050305"><link rel="icon" href="icon.svg" type="image/svg+xml"><link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="page.css">
<noscript><style>.hall{height:auto}.hall video{opacity:1}.hall canvas,.stop{display:none}dialog{display:block;position:static;margin:4rem auto}.strip{overflow:auto}.strip li{position:static!important}.strip ol{display:flex}</style></noscript></head><body>
<a class="skip" href="#films">Skip to the films</a>
<header><a class="brand" href="#top"><img src="icon.svg" alt="" width="30" height="30">lanternist</a><nav><a href="#films">Films</a><a href="#how">How it works</a><a href="#vote">Vote</a><a href="#use">Use it</a><a href="${REPO}">GitHub</a></nav></header>
<div class="hall" id="top"><div class="stage"><video src="loops/reel.mp4" poster="loops/reel.webp" muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1"></video><canvas aria-hidden="true"></canvas>
<div class="words"><h1>Point it at a project. Get a film.</h1><div><p>An MCP server for your coding agent. You say one sentence. It reads the code, finds the story, builds the set, films it and scores it.</p><p class="go"><a class="big" href="#use">Add it to your agent</a><a href="#films">Watch the films</a></p></div></div>
<p class="desk"><span>On screen: <a class="now" href="#${reel[0].id}">${esc(reel[0].title)}</a></span><button type="button" class="stop">Pause the reel</button></p></div></div>
<main>
<section class="films" id="films" style="--tone:${tone(FIRST)}"><div class="intro"><h2>${films.length} films. Pull the strip.</h2><p>The first eight were made by hand, and their steps became the server. So was “The 00:00”, and it gave the engine its printing press. ${films.filter((f) => f.engine).length} came out of the engine, ${COUNT[films.filter((f) => f.verdict === 'rival').length]} rivals were made without it. Flops stay in, because they wrote most of the rules.</p></div>
<div class="strip"><ol>${films
    .map((f, i) => {
      const { w, h } = SIZES[f.id];
      return `<li data-tone="${tone(f.id)}"${f.id === FIRST ? ' data-first' : ''}><a href="#${f.id}" aria-label="${esc(`${f.name}, ${VERDICTS[f.verdict]}. Watch it and see how it was made`)}"><span class="no">${i + 1}</span><video src="loops/${f.id}.mp4" poster="loops/${f.id}.webp" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"${h >= w ? ' class="tall"' : ''}></video><span class="no r">${i + 1}A</span></a></li>`;
    })
    .join('')}</ol></div>
<div class="under"><div class="caption" aria-live="polite">${films
    .map(
      (f) =>
        `<div${f.id === FIRST ? '' : ' hidden'}><h3>${esc(f.name)}</h3><p class="meta">${verdict(f)} ${esc(f.about)}, ${clock(SIZES[f.id].s)}</p><p class="moral">${esc(f.lesson)}</p><a class="big" href="#${f.id}">Watch it, and see how it was made</a></div>`,
    )
    .join('')}</div>
<div class="pull"><button type="button" class="back" aria-label="Film before">←</button><div class="ticks">${films.map((f, i) => `<button type="button" class="${f.verdict}" aria-label="Film ${i + 1}, ${esc(f.name)}"></button>`).join('')}</div><button type="button" class="on" aria-label="Next film">→</button></div></div></section>

<section class="how" id="how"><div class="say rise"><p class="me">Make a film about this project with lanternist.</p><p class="then">That was all anybody typed for the film below. Everything after it is the agent and the server talking: six steps, one at a time, none can be skipped. The server opens the files, looks at every picture, and says no a lot.</p></div>
<ol class="ten">${STEPS.map(
    ([n, t, id], i) =>
      `<li class="rise"><i>${i + 1}</i><div><h3>${n}</h3><p>${esc(t)}</p>${number(id) ? `<a href="#${id}">Learned from “${esc(by(id).name)}”</a>` : ''}</div>${SENT_BACK[n] ? `<p class="no">${esc(SENT_BACK[n])}</p>` : ''}</li>`,
  ).join('')}</ol>
${JURY.result ?? ''}</section>

<section class="vote" id="vote"><div class="head rise"><h2>Now you are the jury.</h2><p>Same model, same project, two films. One was made with lanternist, one without. Which one would you put your name on?</p></div>
<div class="jury"><div class="pair">${[
    ['engine', JURY.engine],
    ['plain', JURY.plain],
  ]
    .map(
      ([who, id]) =>
        `<figure data-who="${who}"><div class="shot"><video src="films/${id}.mp4" muted loop playsinline preload="metadata" aria-label="One of the two films, without sound"></video><b class="letter">A</b></div><figcaption><button type="button" class="big">This one</button><span class="who">${who === 'engine' ? 'Made with lanternist' : 'Made without it'} <a href="#${id}">Watch it with sound</a></span></figcaption></figure>`,
    )
    .join('')}</div>
<div class="answer" tabindex="-1" hidden><h3 class="you"></h3><p>${JURY.said}</p>
<dl>${VOTES.map(([q, v]) => `<div><dt>${q}</dt><dd>${dots(v[JURY.round - 1])}<b>${v[JURY.round - 1]} of 4</b></dd></div>`).join('')}</dl></div></div>
<p class="after">${JURY.after}</p>
<details><summary>Every round so far, also the ones it lost</summary><p>Claude Sonnet made each film twice, with the engine and without. Four judges per round, all of them language models, saw pictures and words of both and didn’t know which was which. A dot is a vote for the engine. The newest round comes first.</p><div class="wide" tabindex="0" role="region" aria-label="Votes in all rounds"><table><thead><tr><th scope="col">Votes for the engine, of four</th>${[
    ...ROUNDS,
  ]
    .reverse()
    .map((n) => `<th scope="col">${n}</th>`)
    .join('')}</tr></thead><tbody>${VOTES.map(
    ([q, v]) =>
      `<tr><th scope="row">${q}</th>${[...v]
        .reverse()
        .map((n) => `<td>${dots(n)}${n}</td>`)
        .join('')}</tr>`,
  ).join('')}</tbody></table></div></details></section>

<section class="posters"><div class="head rise"><h2>And two pictures with every film.</h2><p>One for a link, one for a feed. These six came first and set the bar: the first two list everything a tool can do, the other four say one thing.</p></div>
<ul>${STILLS.map(([f, name, alt]) => `<li><a href="https://github.com/Keerthivasan-Venkitajalam/${name}"><img src="stills/${f}.webp" alt="${esc(alt)}" loading="lazy"></a></li>`).join('')}</ul></section>

<section class="use" id="use"><h2>Lights up. Now yours.</h2><div class="agents"><div role="tablist" aria-label="Your agent">${USE.map(([n, l], i) => `<button type="button" role="tab" id="t${i}" aria-controls="p${i}">${l ? logo(l) : ''}${n}</button>`).join('')}</div>
${USE.map(([, , where, c], i) => `<div role="tabpanel" id="p${i}" aria-labelledby="t${i}"><p>${esc(where)}</p><pre tabindex="0"><code>${esc(c)}</code></pre><button type="button" class="big" data-copy>Copy</button></div>`).join('')}</div>
<div class="notes"><p><b>Then say:</b> make a film about this project with lanternist.</p><p><b>It needs</b> Node 20, ffmpeg, and Chrome or Edge. The films are drawn on your computer, frame by frame, and nothing is uploaded.</p><p><b>The voice</b> of your computer is only there for the timing. Read the words yourself or have them read, hand over the recording, and the film moves to fit it.</p></div></section>
</main>
<footer><p>A lanternist showed glass slides to a room full of people and read aloud what was on them.</p><p>critwall’s film is an independent review and not connected with Vercel. The companies on the invoices and the clinics on the letters are made up.</p><a href="${REPO}">GitHub</a></footer>
${films.map(page).join('\n')}
<script type="application/json" id="reel">${JSON.stringify(reel).replace(/</g, '\\u003c')}</script><script type="module" src="page.js"></script></body></html>`,
);
console.log(`dist-site: ${films.length} films, ${total} of 24 in the last round`);
