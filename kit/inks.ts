// The inks of the poster films and the names of the great things. No picture code in here, because the server reads it too.
import type { Sky, Three } from './spray.ts';

export const JOURNEYS = ['rail', 'sea', 'road', 'air'] as const;
export type Journey = (typeof JOURNEYS)[number];
export type SkyName = 'night' | 'dawn' | 'noon' | 'dusk';
export interface Palette {
  /** What metal, wood, leather and the pointing colour look like in this light. */
  iron: Three;
  brass: Three;
  red: Three;
  wood: Three;
  body: Three;
  ground: Three;
  paper: string;
  gold: string;
  accent: string;
  ink: string;
  skies: Record<SkyName, Sky>;
}
const sky = (inks: Three, ink: string, more: Partial<Sky> = {}): Sky => ({ inks, ink, ...more });
export const PALETTES: Record<string, Palette> = {
  midnight: {
    iron: ['#081220', '#1d3a50', '#8fb1b8'],
    brass: ['#6d4d19', '#dca94a', '#fff0c0'],
    red: ['#6e1a10', '#c8402b', '#f5865c'],
    wood: ['#2a120a', '#7a3a1e', '#e09a5c'],
    body: ['#07101c', '#173049', '#5c8296'],
    ground: ['#0a1726', '#15304a', '#3f6c82'],
    paper: '#efe3c8',
    gold: '#f2c766',
    accent: '#c8402b',
    ink: '#0c1826',
    skies: {
      night: sky(['#071120', '#16304a', '#3c6076'], '#f6ecd2'),
      dawn: sky(['#1d4560', '#7aa5ac', '#f7dcae'], '#fff3d0'),
      noon: sky(['#1f6f97', '#7ab9c4', '#f6e2b4'], '#fff3d0'),
      dusk: sky(['#c33b22', '#e8713f', '#f8cf92'], '#fde0a4'),
    },
  },
  riviera: {
    iron: ['#0b2a33', '#1d5a63', '#9fd0c8'],
    brass: ['#7a4a18', '#eda94c', '#fff1c8'],
    red: ['#7d2413', '#ee6a3c', '#ffb48a'],
    wood: ['#4a2412', '#a8602f', '#f2b878'],
    body: ['#0a3a46', '#1d7f86', '#bfe8d8'],
    ground: ['#0a6e78', '#1fa6a3', '#c4efd6'],
    paper: '#f7ecd4',
    gold: '#ffcf7a',
    accent: '#ee6a3c',
    ink: '#07404e',
    skies: {
      night: sky(['#06252f', '#0f4f5c', '#58a39d'], '#fff0c8'),
      dawn: sky(['#f28f6a', '#fbc489', '#fff0cc'], '#fff6de'),
      noon: sky(['#0f8d9c', '#74cfc4', '#fbeecb'], '#fff8e2'),
      dusk: sky(['#f26a35', '#fbb45f', '#ffe9b4'], '#fff2c4'),
    },
  },
  alpine: {
    iron: ['#13232a', '#38575c', '#bcd0c8'],
    brass: ['#6a5320', '#cfae58', '#fbf0c4'],
    red: ['#6a1518', '#c22b33', '#f58a80'],
    wood: ['#38210f', '#8a5a30', '#e0b07a'],
    body: ['#0f2f2a', '#23685a', '#a5d2b8'],
    ground: ['#4c7f92', '#b4d2da', '#ffffff'],
    paper: '#f6f2e6',
    gold: '#f0d27a',
    accent: '#c22b33',
    ink: '#13302c',
    skies: {
      night: sky(['#0c1f33', '#2b5068', '#a9c8cf'], '#f7f6ea'),
      dawn: sky(['#5a8fae', '#c9d6d8', '#fbd9c2'], '#fff4e2'),
      noon: sky(['#1c6fae', '#7dbbdc', '#eaf5f2'], '#ffffff'),
      dusk: sky(['#3f3d73', '#c96f7a', '#fbd2a2'], '#ffe9c8'),
    },
  },
  desert: {
    iron: ['#24183a', '#4a3670', '#c5a9c8'],
    brass: ['#7a3e12', '#e08e36', '#ffe2a4'],
    red: ['#6b1c1a', '#c43f2c', '#f99a64'],
    wood: ['#3a1a12', '#8f4a2a', '#eaa468'],
    body: ['#231a40', '#4c3f86', '#c0aedb'],
    ground: ['#a4502a', '#e09a4e', '#ffe6ac'],
    paper: '#f8e8c8',
    gold: '#ffc65a',
    accent: '#c43f2c',
    ink: '#241a3e',
    skies: {
      night: sky(['#120f2c', '#38306a', '#b0688a'], '#ffeccb'),
      dawn: sky(['#5b2550', '#c2566a', '#f7b873'], '#ffe6b0'),
      noon: sky(['#2f6fa0', '#8fc0c4', '#fbe2ae'], '#fff6dc'),
      dusk: sky(['#7a1f3c', '#e0553a', '#ffc766'], '#ffe9a8'),
    },
  },
  harbour: {
    iron: ['#0d1f22', '#2f4c4e', '#a9c0b4'],
    brass: ['#6a4a1a', '#c9983f', '#f7e2ac'],
    red: ['#672312', '#c25a2a', '#f3a56c'],
    wood: ['#2c1a10', '#74492a', '#cf9a66'],
    body: ['#1a1412', '#4c3a30', '#c0a58c'],
    ground: ['#0c2f33', '#1d5a5c', '#7fb0a2'],
    paper: '#ece2c6',
    gold: '#e9bd62',
    accent: '#c25a2a',
    ink: '#10282b',
    skies: {
      night: sky(['#08191c', '#1c4144', '#6d9a90'], '#f6eccb'),
      dawn: sky(['#5f8f8c', '#c3cfb4', '#f9e0ac'], '#fff4d2'),
      noon: sky(['#3f8488', '#a3c6b4', '#f3e8c4'], '#fffaea'),
      dusk: sky(['#5c2b22', '#c25a2a', '#f6bf6c'], '#ffe6a6'),
    },
  },
  garden: {
    iron: ['#17261c', '#3f5f43', '#c3d3ac'],
    brass: ['#7a5a1a', '#dfb445', '#fff3bd'],
    red: ['#7c1c3c', '#d8476a', '#ffa9b0'],
    wood: ['#3a2212', '#8c5b34', '#e3b684'],
    body: ['#16351f', '#357a46', '#bfe0a4'],
    ground: ['#23542f', '#5f9d50', '#dcedac'],
    paper: '#f7f1dc',
    gold: '#ffd667',
    accent: '#d8476a',
    ink: '#17331f',
    skies: {
      night: sky(['#0d1f2c', '#23505a', '#8db596'], '#fdf4d0'),
      dawn: sky(['#f29aa2', '#fbcfb4', '#fff3d2'], '#fffbe8'),
      noon: sky(['#4aa3b8', '#a9d8c6', '#fdf4cf'], '#fffdf0'),
      dusk: sky(['#8c2f5c', '#ee7a6a', '#ffd68c'], '#fff0b8'),
    },
  },
  workshop: {
    iron: ['#141414', '#3b3b3a', '#c9c4b6'],
    brass: ['#5e4a22', '#bf9a52', '#f7e8be'],
    red: ['#5f0f0c', '#cf2a1e', '#ff8a6a'],
    wood: ['#2a1c12', '#6f4d30', '#cda478'],
    body: ['#121212', '#2f2f2f', '#a8a296'],
    ground: ['#3a3834', '#8a8578', '#e9e2cf'],
    paper: '#f1ead9',
    gold: '#f1d9a0',
    accent: '#cf2a1e',
    ink: '#171513',
    skies: {
      night: sky(['#0d0d0d', '#2e2b28', '#7d766a'], '#f6efdc'),
      dawn: sky(['#8d8576', '#cfc6b2', '#f6eedb'], '#fffdf2'),
      noon: sky(['#c9bfa9', '#e9e1cd', '#fbf6e8'], '#ffffff'),
      dusk: sky(['#8f140c', '#cf2a1e', '#f79a72'], '#ffd9b4'),
    },
  },
};
/** Things as large as a tower. */
export const GIANTS = {
  telephone: 'a candlestick telephone. It rings from `at` on',
  cup: 'a cup as wide as a bay, `print` goes round it',
  bell: 'a bell in its frame. It swings from `at` on',
  lighthouse: 'its beam turns, and from `at` on it stands on us',
  padlock: 'closed. It springs open at `at`',
  key: 'a key as tall as a tower; it turns at `at`',
  magnet: 'a horseshoe. From `at` on small things fly to it',
  bottle: 'with a printed label',
  horn: 'a loudspeaker horn. It calls from `at` on',
  letter: 'an envelope. It opens at `at`',
  book: 'a book standing up, `print` on its cover',
  stamp: 'a rubber stamp. It comes down at `at` and leaves `print`',
  glass: 'a magnifying glass, `print` is seen through it',
  hourglass: 'the sand runs',
  scales: 'a balance. It tips at `at`',
  lever: 'a switch as tall as a house. It is thrown at `at`',
  lantern: 'it is lit at `at`',
  coin: 'a coin standing on its edge, it turns to `print`',
} as const;
export type GiantName = keyof typeof GIANTS;
