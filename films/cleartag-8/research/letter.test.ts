import { writeFileSync } from 'node:fs';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { it } from 'vitest';
import { autoTag } from '../../src/core/autotag';
import { announcements } from '../../src/core/html';
import { sameDrawing } from '../../tests/draw';
import { check, openPdf } from '../../tests/helpers';

it('a hospital letter, made up for the film', async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const r = await doc.embedFont(StandardFonts.Helvetica);
  const b = await doc.embedFont(StandardFonts.HelveticaBold);
  const t = (s: string, x: number, y: number, size = 12, f = r) => page.drawText(s, { x, y, size, font: f });
  // Drawn in the order a layout program might leave it: what was placed last is the heading.
  t('St Anne Hospital, Ward 4, made-up letter', 60, 40, 9);
  t('If you cannot come, ring 0100 4471 before Friday.', 60, 250);
  t('Bring', 60, 340, 15, b);
  t('• Your medicines in their boxes', 60, 315);
  t('• Someone to take you home', 60, 297);
  t('The night before', 60, 470, 15, b);
  t('• Eat nothing after midnight', 60, 445);
  t('• Water is allowed until 6 am', 60, 427);
  t('• Stop taking warfarin three days before', 60, 409);
  t('Dear patient, your knee operation has been booked.', 60, 680);
  t('Please read this letter to the end before the day.', 60, 662);
  t('Arrive at 7.15 am at the main door.', 60, 590, 13, b);
  t('Your operation: Tuesday 12 January', 60, 740, 24, b);
  page.drawLine({ start: { x: 60, y: 720 }, end: { x: 535, y: 720 }, thickness: 1, color: rgb(0, 0, 0) });
  const bytes = await doc.save({ useObjectStreams: false });
  writeFileSync('film/assets/letter.pdf', bytes);
  const pdf = await openPdf(bytes.slice());
  const items = (await (await pdf.getPage(1)).getTextContent()).items as Array<{ str: string }>;
  const drawn = items.map((i) => i.str).filter((s) => s.trim());
  const tagged = await autoTag(bytes, openPdf);
  const after = await check(tagged.bytes);
  const said = announcements(after.model, after.text);
  writeFileSync('film/research/letter.txt', ['$ npx vitest run film/research/letter.test.ts', 'BEFORE: untagged, text in the order the file draws it:', ...drawn.map((s, i) => `  ${i + 1}. ${s}`), 'summary: ' + JSON.stringify(tagged.summary), 'same drawing as the original: ' + (await sameDrawing(bytes, tagged.bytes)), 'AFTER ClearTag, what a screen reader is given:', ...said.map((i, n) => `  ${n + 1}. ${i.label}: ${i.text}`)].join('\n') + '\n');
});
