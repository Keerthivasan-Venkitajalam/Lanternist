import { writeFileSync } from 'node:fs';
const why = {
 columns: 'The product\'s own sheet does the adding, the swapped digits are forced by the picture, and no other product could use it unchanged.',
 type: 'Real lead type makes a hand-set total physically wrong.',
 balance: 'The tipping beam reads with the sound off.',
 tape: 'The roll only shows the result.',
};
const order = ['columns','type','balance','tape'];
const pairs = [['balance','type'],['balance','columns'],['balance','tape'],['type','balance'],['type','columns'],['type','tape'],['columns','balance'],['columns','type'],['columns','tape'],['tape','balance'],['tape','type'],['tape','columns']];
const results = pairs.map(([a,b]) => { const winner = order.indexOf(a) < order.indexOf(b) ? a : b; return { a, b, winner, why: why[winner] }; });
writeFileSync('film/research/s4.json', JSON.stringify({ results, pick: 'columns' }));
