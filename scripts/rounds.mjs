// Writes the table of all blind rounds into the README, from the same numbers the website shows.
import { readFileSync, writeFileSync } from 'node:fs';
import { ROUNDS, VOTES } from '../site/films.mjs';

const projects = {
    Invoice: 'invoice checker',
    ClearTag: 'PDF tool',
    Chat2PDF: 'chat exporter',
    Wicketgate: 'gate for crawlers',
    vaultlint: 'checker for contracts',
    critwall: 'design reviewer',
    'hgc-jepa': 'research project',
    ATSS: 'cleaning robot',
  },
  makers = { 26: 'Haiku, against Sonnet', 28: 'Opus, against Opus' },
  publish = VOTES.find(([q]) => q === 'Would publish it')[1],
  rows = ROUNDS.map((name, i) => {
    const n = i + 1,
      sum = VOTES.reduce((a, [, v]) => a + v[i], 0);
    return `| [${n}](docs/blind-${n}/README.md) | ${projects[name.replace(/ \d+$/, '')] ?? name} | ${makers[n] ?? (n > 20 ? 'Sonnet' : '')} | ${sum > 12 && publish[i] > 2 ? `**${sum}**` : sum} | ${publish[i]} |`;
  }),
  head = '| Round | A film about a | Made by | Votes for lanternist, of 24 | Would publish it, of 4 |\n|--:|---|---|--:|--:|\n',
  text = `<!-- rounds: written by scripts/rounds.mjs -->\n${head}${rows.slice(20).reverse().join('\n')}\n\n<details><summary>Rounds 1 to 20</summary>\n\n${head}${rows.slice(0, 20).reverse().join('\n')}\n\n</details>\n<!-- /rounds -->`,
  file = new URL('../README.md', import.meta.url),
  old = readFileSync(file, 'utf8');
if (!/<!-- rounds:[\s\S]*<!-- \/rounds -->/.test(old)) throw new Error('README.md has no place for the rounds');
writeFileSync(
  file,
  old.replace(/<!-- rounds:[\s\S]*<!-- \/rounds -->/, () => text),
);
