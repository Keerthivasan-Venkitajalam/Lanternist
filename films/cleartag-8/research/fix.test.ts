import { readFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { fixAll } from '../../src/core/autofix';
import { check, openPdf } from '../../tests/helpers';

it('checks and fixes the letter', async () => {
  const bytes = new Uint8Array(readFileSync('film/assets/letter.pdf'));
  const a = await check(bytes);
  const fixed: any = await fixAll(bytes, 'knee-operation-letter.pdf', openPdf);
  const b = await check(fixed.bytes);
  const list = (x: typeof a) => x.audit.results.filter((r) => r.status === 'fail').map((r) => '  - ' + r.title);
  writeFileSync('film/research/fix.txt', ['$ npx vitest run film/research/fix.test.ts', `before: ${list(a).length} failed checks`, ...list(a), 'applied:', ...(fixed.applied ?? []).map((s: string) => '  + ' + s), `after: ${list(b).length} failed checks`, ...list(b)].join('\n') + '\n');
});
