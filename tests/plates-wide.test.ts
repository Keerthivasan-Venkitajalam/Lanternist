import { expect, it } from 'vitest';
import { faults } from './plates.ts';

it('has no fault of its own in any ready picture, wide', async () => {
  expect(await faults({ aspect: '16:9', journey: 'sea', palette: 'riviera', press: 'stone' })).toEqual([]);
}, 240_000);
