// Serves the real Invoice Studio page, answered by the real engine (validate, UBL, CII, KPD).
import { createServer } from 'node:http';
import { load } from './engine.mjs';

const { STUDIO_HTML } = await load('studio');
const { validateInvoice } = await load('validate');
const { computeTotals } = await load('calc');
const { toUbl } = await load('ubl');
const { toCii } = await load('cii');
const { searchKpd } = await load('croatia');

const { formatCents } = await load('decimal');
// Same as totalsJson in src/app.ts (app.ts itself needs hono, which is not installed here).
const totalsJson = (t) => {
  return {
    lineExtension: formatCents(t.lineExtension),
    allowanceTotal: formatCents(t.allowanceTotal),
    chargeTotal: formatCents(t.chargeTotal),
    taxExclusive: formatCents(t.taxExclusive),
    taxTotal: formatCents(t.taxTotal),
    taxInclusive: formatCents(t.taxInclusive),
    prepaid: formatCents(t.prepaid),
    payable: formatCents(t.payable),
    vatBreakdown: t.breakdown.map((b) => ({
      category: b.vat.category,
      rate: b.vat.rate ?? null,
      taxable: formatCents(b.taxable),
      tax: formatCents(b.tax),
    })),
    lines: t.lines.map((l) => ({ id: l.id, net: formatCents(l.net) })),
  };
};

export function start(port = 0) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    let body = '';
    for await (const chunk of req) body += chunk;
    const send = (status, data, type = 'application/json') => {
      res.writeHead(status, { 'content-type': type });
      res.end(typeof data === 'string' ? data : JSON.stringify(data));
    };
    try {
      if (url.pathname === '/studio') return send(200, STUDIO_HTML, 'text/html; charset=utf-8');
      if (url.pathname === '/health') return send(200, { ok: true, transport: 'sandbox' });
      if (url.pathname === '/v1/codes/kpd') return send(200, { items: searchKpd(url.searchParams.get('q') ?? '', url.searchParams.get('date'), 12) });
      if (url.pathname === '/v1/invoices') return send(200, { invoices: [], items: [] });
      const inv = body ? JSON.parse(body) : null;
      if (url.pathname === '/v1/invoices/validate') {
        const r = validateInvoice(inv);
        let t;
        try { t = totalsJson(computeTotals(inv)); } catch {}
        return send(200, r.valid ? { ...r, totals: t } : { ...r, draftTotals: t });
      }
      if (url.pathname === '/v1/invoices/ubl') return send(200, toUbl(inv).xml, 'application/xml');
      if (url.pathname === '/v1/invoices/cii') return send(200, toCii(inv).xml, 'application/xml');
      send(404, { error: 'Not found' });
    } catch (e) {
      console.error(url.pathname, e.message);
      send(500, { error: e.message });
    }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}
