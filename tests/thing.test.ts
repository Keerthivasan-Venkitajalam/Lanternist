import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Theatre } from '../src/browser.ts';
import { Film } from '../src/film.ts';
import { plateFilm } from './plates.ts';

const LOOK = { aspect: '16:9', journey: 'road', palette: 'midnight', press: 'cut' };
let dir = '';
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** One picture with the thing in it: how much of it is as green as the ground the thing was photographed on. */
async function green(kind: string, ground: string) {
  dir = mkdtempSync(join(tmpdir(), 'lanternist-thing-'));
  plateFilm(dir, { ...LOOK, traveller: { kind, file: 'robot.png', is: 'the robot itself' } }, ['p-wrong']);
  mkdirSync(join(dir, 'film', 'assets'), { recursive: true });
  // A blue thing in the middle of the ground.
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    ground,
    '-vf',
    'drawbox=x=120:y=120:w=160:h=160:color=blue:t=fill',
    '-frames:v',
    '1',
    join(dir, 'film/assets/robot.png'),
  ]);
  const theatre = new Theatre(new Film(dir));
  try {
    await theatre.open();
    const shot = await theatre.shoot({ times: [4], width: 320, samples: 2 }),
      raw = execFileSync('ffmpeg', ['-v', 'error', '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { input: shot.jpeg });
    let n = 0;
    for (let i = 0; i < raw.length; i += 3) if (raw[i + 1]! > raw[i]! + 50 && raw[i + 1]! > raw[i + 2]! + 50) n++;
    return n / (raw.length / 3);
  } finally {
    await theatre.close();
  }
}

describe('a thing that travels', () => {
  it('loses the plain ground it was photographed on', async () => {
    const thing = await green('thing', 'color=lime:s=400x400');
    rmSync(dir, { recursive: true, force: true });
    expect(await green('paper', 'color=lime:s=400x400')).toBeGreaterThan(0.01);
    expect(thing).toBeLessThan(0.001);
  }, 120_000);
  it('says so when there is no plain ground', async () => {
    await expect(green('thing', 'testsrc=s=400x400')).rejects.toThrow('no plain ground');
  }, 120_000);
});
