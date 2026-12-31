#!/usr/bin/env node
// The command line. The same steps as the MCP server, for people, scripts, and agents without MCP.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIENTS, connect, type Client } from './connect.ts';
import * as flow from './flow.ts';
import { pathOf } from './tools.ts';

// Windows looks for programs in the current folder first. A git.exe in somebody's project must never be the one that runs.
process.env.NoDefaultCurrentDirectoryInExePath = '1';

declare const __VERSION__: string;
const HELP = `lanternist: a film about your project, made by your coding agent

  lanternist connect claude | codex | kiro | cursor | other    how to give it to your agent
  lanternist mcp                                               the server itself

The same steps by hand:
  lanternist start <project> ["what you want"] [--free] [--form posters|pages|solid|print]
  lanternist next <project>
  lanternist submit <project> [answer.json] [--scene id] [--seen "…"] [--because "…"]
  lanternist look <project> [--scene id] [--film] [seconds …]
  lanternist guide ${flow.TOPICS.join(' | ')}
  lanternist film <project> draft | final                      films it here, and waits
  lanternist status <project>

It needs Chrome or Edge, and ffmpeg. No account, no key.`;
const print = (a: flow.Answer) => {
  // The cards speak to an agent with tools. Here the same thing has another name.
  console.log(
    a.text
      .replace(/Call `render` with quality "(\w+)", then `status` until it is done/g, 'Run `lanternist film <project> $1`; it waits until it is done')
      .replace(/render the final once more/g, 'run `lanternist film <project> final` once more'),
  );
  for (const p of a.pictures ?? []) console.log(`\nPicture: ${p.file}`);
  if (a.failed) process.exitCode = 1;
};
async function main() {
  const [command, ...rest] = process.argv.slice(2),
    flag = (n: string) => {
      const i = rest.indexOf(`--${n}`);
      return i < 0 ? undefined : rest.splice(i, 2)[1];
    },
    has = (n: string) => {
      const i = rest.indexOf(`--${n}`);
      if (i >= 0) rest.splice(i, 1);
      return i >= 0;
    },
    folder = () => resolve(pathOf(rest[0] ?? '.'));
  switch (command) {
    case 'mcp':
      return (await import('./mcp.ts')).serve();
    case 'connect': {
      const c = (rest[0] ?? 'other') as Client;
      if (!CLIENTS.includes(c)) throw new Error(`One of: ${CLIENTS.join(', ')}`);
      return console.log(connect(c, fileURLToPath(import.meta.url)));
    }
    case 'start': {
      const hand = has('free') ? ('free' as const) : undefined,
        form = flag('form') as flow.How['form'];
      if (form && !['posters', 'pages', 'solid', 'print'].includes(form)) throw new Error('--form is one of: posters, pages, solid, print');
      return print(flow.start(folder(), rest[1], false, { ...(hand ? { hand } : {}), ...(form ? { form } : {}) }));
    }
    case 'next':
      return print(flow.next(folder()));
    case 'submit': {
      const scene = flag('scene'),
        seen = flag('seen'),
        because = flag('because'),
        file = rest[1] ?? '',
        text = /\.(mjs|js)$/.test(file)
          ? '{}'
          : file
            ? readFileSync(file === '-' ? 0 : existsSync(file) ? file : resolve(folder(), file), 'utf8').replace(/^\ufeff/, '')
            : '{}';
      return print(await flow.submit(folder(), { ...JSON.parse(text), ...(seen ? { seen } : {}), ...(because ? { because } : {}) }, scene));
    }
    case 'photograph':
      return print(await flow.photograph(folder(), JSON.parse(readFileSync(resolve(rest[1] ?? ''), 'utf8').replace(/^\ufeff/, ''))));
    case 'look': {
      const scene = flag('scene'),
        film = has('film'),
        large = has('large'),
        seconds = rest.slice(1).map(Number).filter(Number.isFinite);
      return print(await flow.look(folder(), { film, large, ...(scene ? { scene } : {}), ...(seconds.length ? { seconds } : {}) }));
    }
    case 'guide':
      return print(flow.guide(rest[0] ?? 'kit'));
    case 'film': {
      const q = rest[1] === 'final' ? 'final' : 'draft';
      const r = await flow.ready(folder(), q);
      if (r.failed) return print(r);
      if (r.text) console.log(r.text.trim());
      let last = '',
        tenth = 0;
      const files = await flow.filming(folder(), q, (p) => {
        const l = `${p.what} ${Math.round(p.share * 100)} %`;
        if (l !== last && process.stdout.isTTY) process.stdout.write(`\r${l.padEnd(50)}`);
        // In a log file, a line for every tenth, so that somebody who waits can see it move.
        else if (Math.floor(p.share * 10) > tenth) {
          tenth = Math.floor(p.share * 10);
          console.log(`${l}${p.left ? `, about ${Math.ceil(p.left / 60)} min left` : ''}`);
        }
        last = l;
      });
      return console.log(`\n${files.join('\n')}`);
    }
    case 'status':
      return print(await flow.status(folder()));
    case '--version':
    case '-v':
      return console.log(typeof __VERSION__ === 'string' ? __VERSION__ : 'dev');
    default:
      console.log(HELP);
      if (command && !/^(-h|--help|help)$/.test(command)) process.exitCode = 1;
  }
}
main()
  .catch((e: Error) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.argv[2] === 'mcp') return;
    await flow.closeStage();
    process.exit();
  });
