// What every page of the film is made of: the invoice, the calendar leaf, the two lines and the styles they share.
export default async () => {
  const sheet = ({ cls = '', total = '€2,468.56', stamp = '', tag = 'INV-2026-0042.pdf' } = {}) => `
  <div class="sheet inv ${cls}" data-hero>
    <div class="top"><div><b>Atelier Lumière BV</b><span>Rue de la Loi 16, 1000 Brussel</span></div><div class="r"><b>Invoice</b><span>INV-2026-0042</span></div></div>
    <p class="to">Bill to <b>Brouwerij De Kroon NV</b>, Gent</p>
    <table><tr><th>Description</th><th>Qty</th><th>Price</th><th>VAT</th><th>Amount</th></tr>
      <tr><td>Brand identity workshop</td><td>2</td><td>€950.00</td><td>21 %</td><td class="a1">€1,900.00</td></tr>
      <tr><td>Design books</td><td>4</td><td>€39.99</td><td>6 %</td><td class="a2">€159.96</td></tr></table>
    <div class="pay"><span>To pay</span><b class="total">${total}</b></div>
    <p class="file">${tag}</p><i class="fold"></i><i class="curl"></i>${stamp ? `<div class="stamp">${stamp}</div>` : ''}
  </div>`;
  const css = `
  .stage{background:var(--night);color:var(--ink);font-family:var(--body)}
  .mid{position:absolute;left:0;right:0;text-align:center}
  h2.title,h1.display{position:absolute;left:0;right:0;top:64px;margin:0;text-align:center;font-family:var(--head)}
  h2.title{font-size:84px;line-height:1.05}
  [data-voice]{position:absolute;left:200px;right:200px;bottom:44px;margin:0;text-align:center;font-size:40px;line-height:1.3}
  .inv{position:absolute;box-sizing:border-box;width:1040px;height:640px;padding:44px 56px;background:var(--sheet);color:#131a26;border-radius:3px;box-shadow:0 30px 70px rgba(0,0,0,.55),0 4px 0 #c9d3de}
  .inv .top{display:flex;justify-content:space-between;font-size:26px} .inv .top b{display:block;font:700 40px/1.2 var(--head)} .inv .top span{color:#414b5c} .inv .r{text-align:right}
  .inv .to{margin:22px 0 14px;font-size:26px;color:#414b5c} .inv .to b{color:#131a26}
  .inv table{width:100%;border-collapse:collapse} .inv th{font-size:24px;color:#414b5c;text-align:right;padding:8px 0;border-bottom:2px solid #c9d3de} .inv td{font-size:32px;text-align:right;padding:16px 0;border-bottom:2px solid #c9d3de}
  .inv th:first-child,.inv td:first-child{text-align:left}
  .inv .pay{display:flex;justify-content:flex-end;align-items:baseline;gap:40px;margin-top:30px;font-size:34px} .inv .pay b{font:700 84px/1 var(--head)}
  .inv .file{position:absolute;left:56px;bottom:40px;margin:0;font:28px var(--code);color:#414b5c}
  .inv .fold{position:absolute;left:0;right:0;top:56%;height:3px;background:linear-gradient(90deg,rgba(19,26,38,.02),rgba(19,26,38,.09),rgba(19,26,38,.02))}
  .inv .curl{position:absolute;right:0;bottom:0;width:54px;height:54px;background:linear-gradient(315deg,#0b1526 0 50%,#d9dee6 50%,#f7f8f6 100%);box-shadow:-6px -6px 12px rgba(0,0,0,.12)}
  .inv .stamp{position:absolute;left:250px;top:250px;border:10px solid currentColor;border-radius:14px;padding:18px 34px;font:700 58px/1.15 var(--head);color:#c92a31;background:rgba(247,248,246,.88);text-align:center;transform:rotate(-7deg)}
  .inv .stamp.ok{color:#157a4b}
  .code{font-family:var(--code)}
  `;
  const leaf = `<div class="glass leaf" style="--c:#c9d3de"><small>from</small><b>1</b><span>January 2027</span></div>`;
  return { sheet, css, leaf };
};
