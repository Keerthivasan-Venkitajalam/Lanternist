// A page film: the world is the letter itself, as the very lines the PDF draws (research/make-letter.py),
// each with the name ClearTag gave it (research/letter-run.txt).
export default () => {
  const H = 842;
  // drawn order: [n, size, x, y, bold, text]
  const lines = [
    [12,70,70,0,'Questions? Ring the ward on 555 0142.'], [13,70,190,0,'If these times are missed, your operation will be cancelled.'],
    [13,82,330,0,'• Stop blood thinners on Monday 11 January'], [13,82,310,0,'• Take blood pressure tablets as usual'], [13,82,290,0,'• Bring all your medicines with you'],
    [17,70,362,1,'Your medicines'], [13,70,520,1,'What'], [13,220,520,1,'Stop at'], [13,70,494,0,'Food'], [13,220,494,0,'Midnight on Wednesday'],
    [13,70,468,0,'Milk'], [13,220,468,0,'Midnight on Wednesday'], [13,70,442,0,'Water'], [13,220,442,0,'6 in the morning on Thursday'],
    [17,70,558,1,'Food and drink'], [13,70,640,0,'Your operation is on Thursday 14 January.'], [13,70,620,0,'Please read all of this letter.'],
    [11,70,780,0,'Riverside Day Surgery'], [28,70,710,1,'Before your operation'],
  ];
  // named boxes, in the order they are read: [name, x, top, width, height]
  const boxes = [
    ['Text',66,H-794,128,19], ['Heading 1',66,H-738,306,37], ['Text',66,H-655,256,42], ['Heading 2',66,H-575,128,23],
    ['Table',62,H-537,378,108], ['Heading 1',66,H-379,130,23], ['List',78,H-345,292,70], ['Text',66,H-205,384,21], ['Text',66,H-85,252,21],
  ];
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // The letter as an svg. view: "x y w h" in points of the page.
  // Html, not svg: every word is set at its real pixel size, so it can be measured and read.
  const letter = ({ width, view = '0 0 595 842', named = false, id = 'letter', style = '' }) => {
    const [vx, vy, vw, vh] = view.split(' ').map(Number), k = width / vw;
    const box = (x, y, w, h, more, cls) => `<div class="${cls}" style="position:absolute;left:${(x - vx) * k}px;top:${(y - vy) * k}px;width:${w * k}px;height:${h * k}px;${more}"></div>`;
    return `<div id="${id}" data-hero style="position:relative;overflow:hidden;width:${width}px;height:${Math.round(vh * k)}px;background:#fdfdfa;font-family:Arial,Helvetica,sans-serif;color:#14201f;${style}">
      ${lines.map(([s, x, y, b, t], i) => box(x - 4, H - y - s, t.length * s * (b ? 0.55 : 0.5) + 8, s * 1.35, 'background:#c5ccca;opacity:0;border-radius:4px', `m m${i + 1}`)).join('')}
      ${boxes.map(([n, x, y, w, h], i) => box(x, y, w, h, `background:rgba(255,207,51,.28);outline:${Math.max(3, k * 1.6)}px solid #e5a800;border-radius:6px;opacity:${named ? 1 : 0}`, `b b${i}`)).join('')}
      ${lines.map(([s, x, y, b, t]) => `<span style="position:absolute;white-space:nowrap;line-height:1;left:${(x - vx) * k}px;top:${(H - y - 0.846 * s - vy) * k}px;font-size:${s * k}px;font-weight:${b ? 700 : 400}">${esc(t)}</span>`).join('')}
      ${[H - 512, H - 432].map((y) => box(62, y, 378, 0.9, 'background:#999', 'rule')).join('')}
    </div>`;
  };
  const hero = { lines, boxes, letter };
  return { hero, lines, boxes, letter };
};
