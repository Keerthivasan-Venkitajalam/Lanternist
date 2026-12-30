export default async (kit) => {
  const six = JSON.parse(await kit.text('../research/six.json').catch(() => '[]'));
  const amt = (v) => (v == null ? '' : v);
  // the invoice sheet: total is either the claimed (grey) figure or the engine's own (black)
  const sheet = (cls, total, extra = '') => `<div class="sheet inv ${cls}">
    <div class="top"><div><b>Atelier Lumière BV</b><br>Rue de la Loi 16, Brussel</div><div class="no"><b>Invoice</b><br>INV-2026-0042</div></div>
    <p class="to">Bill to <b>Brouwerij De Kroon NV</b>, Gent</p>
    <table>
      <tr class="h"><td>Description</td><td>VAT</td><td>Amount</td></tr>
      <tr><td>Brand identity workshop, 2 days</td><td>21 %</td><td class="n a1">€1,900.00</td></tr>
      <tr><td>Design books, 4 pieces</td><td>6 %</td><td class="n a2">€159.96</td></tr>
    </table>
    <table class="sum">
      <tr><td>Total without VAT</td><td class="n">€2,059.96</td></tr>
      <tr><td>VAT 21 % on €1,900.00</td><td class="n v1">€399.00</td></tr>
      <tr><td>VAT 6 % on €159.96</td><td class="n v2">€9.60</td></tr>
    </table>
    <div class="pay"><span>To pay</span>${total}</div>
    <p class="acc">Account BE68 5390 0754 7034 · pay by 27 January 2027</p>
    <i class="corner"></i><i class="fold"></i>${extra}
  </div>`;
  const css = `
  .stage{background:var(--ledger);color:#f4f6f1;font-family:var(--body)}
  .inv{position:absolute;box-sizing:border-box;width:760px;height:1000px;padding:54px 52px;background:var(--sheet);color:var(--black);border-radius:4px;box-shadow:0 34px 70px rgba(0,0,0,.45),0 3px 0 #d4d6cf}
  .inv b{font-family:var(--head);font-weight:800}
  .inv .top{display:flex;justify-content:space-between;font-size:26px;line-height:1.4}
  .inv .top b{font-size:34px}.inv .no{text-align:right}
  .inv .to{font-size:27px;margin:34px 0 30px}
  .inv table{width:100%;border-collapse:collapse;font-size:29px}
  .inv td{padding:13px 0;border-bottom:2px solid #dfe0da;white-space:nowrap}
  .inv td+td{text-align:right;padding-left:22px}
  .inv tr.h td{font-size:26px;color:#47514e}
  .inv .sum{margin-top:30px;font-size:27px;color:#46504d}
  .inv .sum td{border:0;padding:8px 0}
  .inv .n{font-variant-numeric:tabular-nums}
  .inv .pay{display:flex;justify-content:space-between;align-items:baseline;border-top:5px solid var(--black);margin-top:22px;padding-top:24px}
  .inv .pay span{font:800 40px var(--head)}
  .total{font:800 96px/1 var(--head);font-variant-numeric:tabular-nums;letter-spacing:-.01em;display:inline-block;white-space:nowrap}
  .total.claimed{color:#565e5b}.total.own{color:var(--black)}
  .inv .acc{font-size:24px;color:#47514e;margin-top:30px}
  .inv .corner{position:absolute;right:0;bottom:0;width:74px;height:74px;background:linear-gradient(315deg,var(--ledger) 0 49%,#c9ccc3 50%,#eeefe9 100%);box-shadow:-6px -6px 14px rgba(0,0,0,.12)}
  .inv .fold{position:absolute;left:0;right:0;top:312px;height:3px;background:linear-gradient(90deg,transparent,rgba(0,0,0,.07),transparent)}
  .stamp{position:absolute;font:800 104px/1 var(--head);color:#c8321e;border:11px solid #c8321e;border-radius:12px;padding:12px 30px;letter-spacing:.06em;mix-blend-mode:multiply;white-space:nowrap}
  .tag{font:500 34px var(--code);color:#ff7a5c}
  `;
  const colours = { Peppol: '#8fc3ff', XRechnung: '#ffd36e', 'Factur-X': '#c7a6ff', eRacun: '#7fe0c0', 'CIUS-RO': '#ff9ec4', KSeF: '#c6e377' };
  const country = { Peppol: 'Belgium and more', XRechnung: 'Germany', 'Factur-X': 'France, Germany', eRacun: 'Croatia', 'CIUS-RO': 'Romania', KSeF: 'Poland' };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // what each file calls itself, from the engine's output in research/*.xml
  const calls = { Peppol: 'BIS Billing 3.0', XRechnung: 'XRechnung 3.0', 'Factur-X': 'EN 16931 (CII)', eRacun: 'CIUS-HR 2025', 'CIUS-RO': 'CIUS-RO 1.0.1', KSeF: 'FA (3)' };
  const cards = six.map((d) => `<div class="card" style="--c:${colours[d.name]}"><h3>${d.name === 'eRacun' ? 'eRačun' : d.name}</h3><p class="where">${country[d.name]}</p><p class="amt">${calls[d.name]}</p></div>`);
  return { sheet, css, cards, six };
};
