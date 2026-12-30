// The one thing of the film: the school bus notice, drawn exactly as film/research/make-bus.mjs draws the PDF.
export default async (kit) => {
  const items = [
    ['school', 'Elm Street School', 50, 450, 12, 0, 'Text'],
    ['head', 'School bus: new times from Monday', 50, 410, 24, 1, 'Heading 1'],
    ['early', 'Please be at your stop five minutes early.', 50, 378, 14, 0, 'Text'],
  ];
  const cols = [[60, ['Stop', 'Mill Lane', 'Station Road', 'Church Green', 'Orchard End']], [260, ['Bus', '4', '7', '9', '12']], [400, ['Leaves at', '7:05', '7:20', '7:35', '7:50']]];
  for (let r = 0; r < 5; r++) cols.forEach(([x, c], n) => items.push([`r${r}c${n}`, c[r], x, 330 - r * 34, 15, r ? 0 : 1, r === 0 ? 'Column header' : n === 0 ? 'Row header' : 'Cell']));
  items.push(['old', 'The old times end on Friday.', 50, 135, 14, 0, 'Text']);
  // The sheet in page points times k. Each word carries its own (hidden) blue tag.
  const sheet = (cls = '', k = 2, extra = '') => `<div data-hero class="sheet ${cls}" style="width:${595 * k}px;height:${390 * k}px">
    ${[0, 1, 2, 3, 4, 5].map((i) => `<div class="rule" style="left:${50 * k}px;top:${(475 - 350 + i * 34) * k}px;width:${495 * k}px"></div>`).join('')}
    ${items.map(([id, text, x, y, size, bold, tag]) => `<span class="it ${id}" style="left:${x * k}px;top:${(475 - y - size * 0.8) * k}px;font-size:${size * k}px;font-weight:${bold ? 700 : 400}">${text}<i class="tg"></i><b class="chip">${tag}</b></span>`).join('')}
    ${extra}</div>`;
  const css = `
    .stage{background:var(--busyellow);color:var(--printink)}
    .sheet{position:absolute;background:var(--paper);box-shadow:0 3px 0 rgba(0,0,0,.12),0 26px 60px rgba(60,40,0,.28)}
    .rule{position:absolute;height:2px;background:#dededa}
    .it{position:absolute;white-space:nowrap;line-height:1;font-family:Arial,Helvetica,sans-serif;color:var(--printink)}
    .tg{position:absolute;left:-7px;right:-7px;top:-5px;bottom:-5px;border:4px solid var(--tagblue);background:rgba(47,69,224,.09);opacity:0}
    .chip{position:absolute;right:-7px;bottom:calc(100% + 1px);font:700 25px var(--body);background:var(--tagblue);color:#fff;padding:0 7px;opacity:0;font-style:normal}
  `;
  return { items, sheet, css };
};
