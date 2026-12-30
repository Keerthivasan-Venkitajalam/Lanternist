// The hero: one A4 invoice, and behind it the same lines as data.
export default async (kit) => {
  const ubl = (await kit.text('invoice.ubl.xml')).split('\n');
  const json = await kit.text('invoice.json');
  const data = JSON.parse(json);

  const paper = `<div class="a4">
    <i class="fold"></i><i class="ear"></i>
    <div class="top"><div><b class="from">Atelier Lumière BV</b><p>Rue de la Loi 16<br>1000 Brussel</p></div>
    <div class="meta"><b class="inv">Invoice</b><p>INV-2026-0042<br>28 Dec 2026<br>Due 27 Jan 2027</p></div></div>
    <p class="to">BILL TO<br><b>Brouwerij De Kroon NV</b></p>
    
    <div class="row l1"><span>Brand identity workshop</span><span>2</span><span>21%</span><span>1 900.00</span></div>
    <div class="row l2"><span>Design books</span><span>4</span><span>6%</span><span>159.96</span></div>
    <div class="sum s1"><span>Without VAT</span><span>2 059.96</span></div>
    <div class="sum s2"><span>VAT</span><span>408.60</span></div>
    <div class="due"><span>Amount due</span><b>2 468.56 EUR</b></div>
  </div>`;

  // real lines of the UBL the engine wrote, by their line number in the file
  const grab = (re, n = 0) => ubl.filter((l) => re.test(l))[n].trim().replace(/ currencyID="EUR"/, '').replace(/</g, '&lt;');
  const x = [['id', grab(/<cbc:ID>INV/)], ['b', grab(/RegistrationName|<cbc:Name>Brouwerij/, 1)], ['l1', grab(/LineExtensionAmount.*1900\.00/)],
    ['l2', grab(/LineExtensionAmount.*159\.96/)], ['s1', grab(/LineExtensionAmount.*2059\.96/)], ['due', grab(/PayableAmount/)]];
  const split = (s) => { const m = s.match(/^(&lt;[^>]*>)(.*?)(&lt;\/.*)$/); return m ? `<small>${m[1].replace(/cbc:/g, '')}</small><b>${m[2]}</b>` : `<b>${s}</b>`; };
  const xml = `<div class="blue"><p class="xh">UBL · Peppol BIS 3.0</p>${x.map(([c, s]) => `<div class="x x-${c}">${split(s)}</div>`).join('')}</div>`;

  const css = `
  :host{--sheet:#fbfbf8}
  .stage{background:#12352f;color:#f2f5f1;font-family:var(--body)}
  .a4{position:relative;width:700px;height:940px;box-sizing:border-box;padding:40px 44px;background:#fbfbf8;color:#17202b;box-shadow:0 2px 0 #d8d8d0,0 5px 0 #c4c6bc,0 40px 70px rgba(0,0,0,.45);font-family:var(--body);font-size:28px;line-height:1.3}
  .a4 p{margin:8px 0 0}
  .a4 .fold{position:absolute;left:0;right:0;top:745px;height:3px;background:linear-gradient(rgba(0,0,0,.07),rgba(255,255,255,.9));transform:rotate(.35deg)}
  .a4 .ear{position:absolute;right:0;bottom:0;width:52px;height:52px;background:linear-gradient(135deg,#dfe0d8 50%,#12352f 50%)}
  .a4 .top{display:flex;justify-content:space-between}
  .a4 .from{font:700 36px var(--head)} .a4 .inv{font:700 54px var(--head);color:#2a62d8} .a4 .meta{text-align:right}
  .a4 .to{margin:28px 0 22px;color:#4d5761} .a4 .to b{color:#17202b;font-size:32px}
  .row{display:grid;grid-template-columns:1fr 30px 70px 138px;gap:8px;padding:13px 0;border-bottom:2px solid #e1e1da;font-size:28px;white-space:nowrap} .row span+span{text-align:right}
  .row.head{font-size:27px;color:#4d5761;padding:6px 0}
  .sum{display:flex;justify-content:flex-end;gap:36px;padding:8px 0 0;font-size:29px;color:#4d5761} .sum span+span{width:150px;text-align:right;color:#17202b}
  .due{display:flex;justify-content:space-between;align-items:center;margin-top:22px;padding:18px 22px;background:#2a62d8;color:#fff;font-size:30px;white-space:nowrap} .due b{font:700 48px var(--head)}
  .a4 .pay{margin-top:34px;color:#4d5761;font-size:27px}
  .blue{width:700px;height:940px;box-sizing:border-box;padding:34px 44px;background:#2253bd;color:#fff;font-family:var(--code);box-shadow:0 30px 60px rgba(0,0,0,.4)}
  .blue .xh{margin:0 0 8px;font:700 36px var(--head)}
  .blue .x{height:134px;display:flex;flex-direction:column;justify-content:center;border-bottom:2px solid rgba(255,255,255,.22);white-space:nowrap;line-height:1.3}
  .blue .x small{font-size:28px;color:#fff} .blue .x b{font-size:42px;font-weight:600}
  `;
  return { css, sheet: paper, data: xml, _ubl: ubl, _json: json, _d: data };
};
