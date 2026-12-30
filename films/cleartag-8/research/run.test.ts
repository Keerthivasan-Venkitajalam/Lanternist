import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { autoTag } from '../../src/core/autotag';
import { announcements } from '../../src/core/html';
import { sameDrawing } from '../../tests/draw';
import { check, fixture, openPdf } from '../../tests/helpers';

it('one file in, what comes out', async () => {
  const out: string[] = ['$ npx vitest run film/research/run.test.ts', 'input: tests/fixtures/untagged-rich.pdf'];
  const bytes = fixture('untagged-rich.pdf');
  const before = await check(bytes);
  const fails = (a: typeof before) => a.audit.results.filter((r) => r.status === 'fail').map((r) => r.title);
  out.push(`BEFORE failed checks: ${fails(before).length}`, ...fails(before).map((t) => '  - ' + t));
  out.push(`BEFORE a screen reader is given ${announcements(before.model, before.text).length} tagged items`);
  const tagged = await autoTag(bytes, openPdf);
  out.push('summary: ' + JSON.stringify(tagged.summary));
  out.push('same drawing as the original: ' + (await sameDrawing(bytes, tagged.bytes)));
  const after = await check(tagged.bytes);
  out.push(`AFTER failed checks: ${fails(after).length}`, ...fails(after).map((t) => '  - ' + t));
  const said = announcements(after.model, after.text);
  out.push(`AFTER a screen reader is given ${said.length} items:`, ...said.map((i) => `  ${i.label}: ${i.text}`));
  writeFileSync('film/research/run.txt', out.join('\n') + '\n');
});
