export default async (kit) => {
  const txt = (await kit.text('formats.txt')).replace(/\r/g, '');
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const block = (name) => txt.split('\n=== ').find((b) => b.startsWith(name)).split('\n').slice(1);
  const pick = (name, res) => { const l = block(name); return res.map((r) => (l.find((x) => r.test(x)) || '').trim()).filter(Boolean); };
  const short = (s) => esc(s).replace(/urn:un:unece:uncefact:data:standard:/g, '…:');
  const files = [
    ['Peppol BIS · UBL', 'Belgium and the Peppol network', pick('Peppol', [/<Invoice /, /CustomizationID/, /<cbc:ID>/, /IssueDate/])],
    ['XRechnung · CII', 'Germany', pick('XRechnung', [/<rsm:CrossIndustryInvoice/, /GuidelineSpecified/, /<ram:ID>urn:cen/])],
    ['Factur-X · the XML inside the PDF', 'France and Germany', pick('Factur-X', [/<rsm:CrossIndustryInvoice/, /BusinessProcess/, /<ram:ID>/])],
    ['eRačun · UBL', 'Croatia', pick('eRacun', [/<Invoice /, /CustomizationID/, /ProfileID/, /IssueTime/])],
    ['CIUS-RO · UBL', 'Romania', pick('CIUS-RO', [/<Invoice /, /CustomizationID/, /CurrencyCode/])],
    ['KSeF · FA(3)', 'Poland', pick('KSeF', [/<Faktura/, /KodFormularza/, /WariantFormularza/, /SystemInfo/])],
  ].map(([n, c, l]) => [n, c, l.slice(0, 1).map((x) => esc(x.split(' ')[0].replace(/>$/, '') + ' …>'))]);

  const sheet = (total, extra = '') => `<div class="sheet inv ${extra}" data-hero>
<div class="head"><div><b>Atelier Lumière BV</b><span>Rue de la Loi 16, 1000 Brussel</span></div><div class="r"><b>Invoice</b><span>INV-2026-0042</span></div></div>
<div class="to"><span>Bill to</span><b>Brouwerij De Kroon NV</b><span>Grote Markt 1, 9000 Gent</span></div>
<table><tr class="th"><th>Description</th><th>Qty</th><th>Price</th><th>VAT</th><th>Amount</th></tr>
<tr class="row l1"><td>Brand identity workshop</td><td>2</td><td>950.00</td><td>21 %</td><td><i class="a1">1,900.00</i></td></tr>
<tr class="row l2"><td>Design books</td><td>4</td><td>39.99</td><td>6 %</td><td><i class="a2">159.96</i></td></tr></table>
<div class="sum s0"><span>Total without VAT</span><i>2,059.96</i></div>
<div class="sum s1"><span>VAT 21 %</span><i class="v1">399.00</i></div>
<div class="sum s2"><span>VAT 6 %</span><i class="v2">9.60</i></div>
<div class="pay"><span>To pay</span><i class="total"><em>€2,4</em><em class="d d1">${total[0]}</em><em class="d d2">${total[1]}</em><em>.56</em></i></div></div>`;

  const css = `.stage{background:var(--night);color:var(--ink)}
.inv{position:absolute;width:940px;height:880px;padding:30px 52px;color:var(--print);background:var(--paper);font-family:var(--body);box-sizing:border-box;rotate:-.6deg;border-radius:3px}
.inv i,.inv em{font-style:normal}
.head{display:flex;justify-content:space-between;font-size:30px}.head b{display:block;font:700 40px var(--head)}.head span{color:#5c6270}.r{text-align:right}
.to{margin:20px 0 16px;font-size:30px}.to span{display:block;color:#5c6270}.to b{display:block;font-size:36px}
table{width:100%;border-collapse:collapse}th{font:600 29px var(--body);color:#5c6270;text-align:right;padding:8px 0;border-bottom:2px solid #c9ccd1}th:first-child,td:first-child{text-align:left}
td{font-size:33px;text-align:right;padding:15px 0;border-bottom:1px solid #d8dade}
.sum{display:flex;justify-content:space-between;margin-left:300px;font-size:32px;padding-top:12px;color:#454b57}
.pay{display:flex;justify-content:space-between;align-items:baseline;margin-top:30px;border-top:5px solid var(--print);padding-top:18px;font:700 44px var(--head)}
.total{font:700 92px var(--head);font-variant-numeric:tabular-nums;white-space:nowrap}.total em{display:inline-block}.total em.d{width:.62em;text-align:center}
.ttl{position:absolute;margin:0;font:700 72px/1.08 var(--head);color:var(--ink)}
.voice{position:absolute;z-index:3;left:0;right:0;bottom:34px;text-align:center;font:450 36px var(--body);color:var(--ink);margin:0;padding:0 80px}`;
  return { sheet, css, files };
};
