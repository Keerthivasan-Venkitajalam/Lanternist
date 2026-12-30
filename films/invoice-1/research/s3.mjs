import { writeFileSync } from 'node:fs';
const r = [
['tape','balance','balance','A tipping beam shows a wrong sum without a single word, while a printed roll is just the output.'],
['customs','balance','balance','The beam adds physically; an officer counting needs a figure the style cannot show well.'],
['customs','signaller','customs','Counting what is on the table is the real decision; levers do no sums.'],
['stereo','signaller','stereo','Two digits jumping out of identical pictures is a turn the picture forces.'],
['stereo','safety','stereo','The safety card could advertise any validator unchanged.'],
['cloakroom','safety','safety','A safety card at least orders the checks; a cloakroom has no sums or lines.'],
['cloakroom','observatory','observatory','It computes a figure and compares, which is what the engine does.'],
['type','observatory','type','Metal type on a press is a real material and the total is literally set from pieces.'],
['type','leaflet','type','Loose sorts can be seen and touched; a leaflet is only a diagram.'],
['columns','leaflet','columns','The amounts themselves move and make the sum, so nothing is a mood.'],
['columns','dock','columns','A dock is mood; the paper invoice is the product output itself.'],
['switchboard','dock','switchboard','Jacks map to fields more honestly than hull plates do.'],
['switchboard','tape','tape','The tape adds, which is the verb; the switchboard does not.'],
['signaller','tape','tape','Levers cannot add up lines.'],
['balance','stereo','balance','The beam is readable with the sound off by anyone.'],
['safety','customs','customs','Customs counts for itself; the card only forbids.'],
['signaller','cloakroom','signaller','Interlocking really is one broken rule and nothing moves.'],
['observatory','stereo','stereo','The stereoscope shows the difference itself, not a needle pointing at it.'],
['safety','type','type','Type that will not lock is a physical refusal from the invoice itself.'],
['leaflet','cloakroom','leaflet','It at least shows lines becoming a total.'],
].map(([a,b,winner,why]) => ({ a, b, winner, why }));
writeFileSync('film/research/s3.json', JSON.stringify({ results: r }));
