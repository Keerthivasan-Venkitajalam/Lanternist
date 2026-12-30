// Real documents from the real engine, for the six cards.
import { writeFileSync } from 'node:fs';
import { load } from './engine.mjs';
const fx = await import(new URL('../../tests/fixtures.ts', import.meta.url));
const { toUbl } = await load('ubl');
const { toCii } = await load('cii');
const { toFa3 } = await load('ksef');
const { validateInvoice } = await load('validate');
const docs = {
  be: toUbl(fx.domestic).xml,
  de: toUbl(fx.xrechnung).xml,
  fr: toCii(fx.facturx).xml,
  hr: toUbl(fx.croatia).xml,
  ro: toUbl(fx.romania).xml,
  pl: toFa3(fx.poland, { now: new Date('2026-12-30T10:00:00Z') }).xml,
};
for (const k of ['domestic', 'xrechnung', 'facturx', 'croatia', 'romania']) console.log(k, validateInvoice(fx[k]).valid);
writeFileSync(new URL('../work/data.json', import.meta.url), JSON.stringify(docs));
for (const [k, v] of Object.entries(docs)) console.log(k, v.length);
