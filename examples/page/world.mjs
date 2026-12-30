export default async () => {
  const rows = [['Pill', 'Dose', 'When'], ['Warfarin', '3 mg', '18:00'], ['Metformin', '500 mg', '08:00'], ['Atenolol', '50 mg', '08:00'], ['Zopiclone', '7.5 mg', '22:00']];
  return {
    slip: `<div class="sheet slip" data-hero><p class="shop">Harbour Pharmacy, 4 Pier Road</p><h3>Your medicines</h3><table>${rows.map((r, i) => `<tr class="r${i}">${r.map((c, j) => `<${i ? 'td' : 'th'} class="c${j}"><span class="cell k${j}${i}">${c}</span></${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table><p class="note">Do not take Warfarin in the morning.</p></div>`,
    css: `.slip{position:absolute;padding:56px 64px;width:900px;font-family:var(--body)} .slip h3{font:600 64px/1.1 var(--head);margin:8px 0 26px} .shop{font-size:28px;color:#69707c} table{width:100%} th,td{text-align:left;padding:15px 0;font-size:40px;border-bottom:2px solid #d9d6cc} th{font-size:30px;color:#69707c;font-weight:600} .cell{display:inline-block} .note{margin-top:30px;font-size:32px;font-weight:700}`,
  };
};
