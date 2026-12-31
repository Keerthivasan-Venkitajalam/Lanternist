import { expect, it } from 'vitest';
import { faults } from './plates.ts';

it('has no fault of its own in any ready picture, tall', async () => {
  expect(await faults({ aspect: '4:5', journey: 'road', palette: 'desert', press: 'cut' })).toEqual([]);
}, 240_000);
