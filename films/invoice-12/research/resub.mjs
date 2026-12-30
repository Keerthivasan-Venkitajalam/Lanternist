const call = async (args) => (await fetch('http://127.0.0.1:47122', { method: 'POST', body: JSON.stringify({ name: 'submit', args }) })).text();
const seen = {
 open: 'The invoice lies on dark blue; a dark leaf reading 1 January 2027 drops over its corner, the room turns wine red and the .pdf file name gets a red ring.',
 break: 'The invoice slides off, comes back, a red stamp saying a PDF is not an e-invoice lands on it, and 2,468.56 unpaid appears beside it in a red room.',
 name: 'The invoice becomes a dark block of invoice.json with its two lines under the headline eu-einvoice writes the e-invoice.',
 turn: 'Two typed lines on a white slip; the amounts jump into a column that sums to 2,468.56 in green, which turns to grains and becomes the XML file with Every rule passes.',
 part: 'A received invoice claims 2,486.56 in red; the column sums to 2,468.56, the digits 86 fall out and the invoice total becomes a green 2,468.56.',
 whole: 'A JSON in card turns into light and six format cards come forward one by one, then stand in a row.',
 studio: 'The real Studio fills the width, the light goes onto Every rule passes, then onto 1 problem found in the received file.',
 trust: 'Six cards with the names of their rule sets get green ticks one after another.',
 return: 'The invoice gets a green stamp beside the 2027 leaf, then logo, eu-einvoice, one line and the address.' };
for (const scene of Object.keys(seen)) {
  let t = await call({ scene, data: { seen: seen[scene] } });
  if (!t.includes(`"${scene}" is kept`)) console.log(scene, '=>', t.split('\n').filter(l => /✗|Take|kept|error/.test(l) && !l.includes('never higher')).slice(0, 8).join('\n'));
  else console.log(scene, 'kept');
}
