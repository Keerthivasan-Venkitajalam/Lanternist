// The hero is the letter of film/research/letter.txt: a made-up hospital letter, line for line.
// d = place in the order the file draws it; r = place in the order ClearTag gives it.
const LINES = [
  { t: 'Your operation: Tuesday 12 January', y: 70, d: 13, r: 1, c: 'h' },
  { t: 'Dear patient, your knee operation has been booked.', y: 196, d: 10, r: 2 },
  { t: 'Please read this letter to the end before the day.', y: 240, d: 11, r: 2 },
  { t: 'Arrive at 7.15 am at the main door.', y: 318, d: 12, r: 3, c: 'b' },
  { t: 'The night before', y: 412, d: 6, r: 4, c: 's' },
  { t: '• Eat nothing after midnight', y: 470, d: 7, r: 5 },
  { t: '• Water is allowed until 6 am', y: 518, d: 8, r: 6 },
  { t: '• Stop taking warfarin three days before', y: 566, d: 9, r: 7 },
  { t: 'Bring', y: 654, d: 3, r: 8, c: 's' },
  { t: '• Your medicines in their boxes', y: 712, d: 4, r: 9 },
  { t: '• Someone to take you home', y: 760, d: 5, r: 10 },
  { t: 'If you cannot come, ring 0100 4471 before Friday.', y: 846, d: 2, r: 11 },
  { t: 'St Anne Hospital, Ward 4, made-up letter', y: 934, d: 1, r: 12, c: 'f' },
];
const letter = (more = '') => `<div class="letter ${more}" data-hero>
  <div class="paper"></div><div class="crease"></div><div class="corner"></div><div class="rule"></div>
  ${LINES.map((l, i) => `<div class="ln n${i} d${l.d} r${l.r} ${l.c ?? ''}" style="top:${l.y}px"><span class="txt">${l.t}</span><i class="num rn">${l.r}</i><i class="num dn">${l.d}</i></div>`).join('')}
</div>`;
const css = `
.stage{background:var(--ward);color:var(--ink);font-family:var(--body)}
.letter{position:absolute;left:90px;top:30px;width:970px;height:1020px;color:var(--print);filter:drop-shadow(0 30px 38px rgba(0,0,0,.45))}
.paper{position:absolute;inset:0;background:var(--sheet);clip-path:polygon(0 0,100% 0,100% 95.5%,95% 100%,0 100%)}
.corner{position:absolute;right:0;bottom:0;width:45px;height:46px;background:linear-gradient(315deg,transparent 49%,#d8d6cd 51%,#f4f2ea)}
.crease{position:absolute;left:0;right:0;top:372px;height:3px;background:linear-gradient(rgba(0,0,0,.07),rgba(255,255,255,.9))}
.rule{position:absolute;left:64px;right:64px;top:150px;height:3px;background:var(--print)}
.ln{position:absolute;left:56px;padding:1px 10px;font-size:34px;line-height:40px;white-space:nowrap;border:3px solid transparent;border-radius:6px}
.ln.h{font-size:50px;line-height:62px;font-weight:750;font-family:var(--head)}
.ln.b{font-weight:750}.ln.s{font-weight:750;font-size:40px;line-height:46px}
.ln.f{font-size:28px;color:#434a50}
.num{position:absolute;left:-46px;top:50%;margin-top:-22px;width:44px;height:44px;border-radius:50%;font:700 28px/44px var(--code);text-align:center;font-style:normal;color:#fff;opacity:0;z-index:5}
.rn{background:#2b3ab5}.dn{background:#a5321f}
.side{position:absolute;left:1140px;width:700px}
`;
export default async (kit) => {
  return { hero: letter(), letter, lines: LINES, css };
};
