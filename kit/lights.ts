// The ways to light a room. A look starts with one of them and may change every part.
export interface Lamp {
  yaw: number;
  pitch: number;
  size: number;
  power: number;
  colour: string;
}
export interface Light {
  /** The one of the list it began as. */
  from?: string;
  key: Lamp;
  rim: Lamp;
  sky: { power: number; colour: string };
  shine: number;
  exposure: number;
  haze: number;
  /** How much the light falls off around the subject: 0 is an even light. */
  pool?: number;
  /** The light comes through the panes of a window, and they lie on the table. */
  panes?: number;
}
const lamp = (yaw: number, pitch: number, size: number, power: number, colour: string): Lamp => ({ yaw, pitch, size, power, colour });
export const LIGHTS: Record<string, Light & Record<string, unknown>> = {
  window: {
    key: lamp(-58, 34, 0.32, 1.4, '#fff1dc'),
    rim: lamp(140, 25, 0.3, 0.25, '#cfe0ff'),
    sky: { power: 0.5, colour: '#dbe6f7' },
    shine: 0.55,
    exposure: 1,
    haze: 0,
    pool: 0.75,
    panes: 1,
  },
  noon: {
    key: lamp(35, 58, 0.03, 1.5, '#fff6e6'),
    rim: lamp(-150, 30, 0.2, 0.1, '#ffffff'),
    sky: { power: 0.5, colour: '#cfe2ff' },
    shine: 0.6,
    exposure: 0.95,
    haze: 0,
    pool: 0.3,
  },
  studio: {
    key: lamp(-35, 48, 0.55, 0.95, '#ffffff'),
    rim: lamp(150, 35, 0.4, 0.55, '#ffffff'),
    sky: { power: 0.4, colour: '#eef2f7' },
    shine: 0.8,
    exposure: 1,
    haze: 0,
    pool: 0.6,
  },
  overcast: {
    key: lamp(-20, 70, 1.2, 0.45, '#f2f5f8'),
    rim: lamp(160, 30, 0.6, 0.1, '#ffffff'),
    sky: { power: 0.95, colour: '#eaf0f6' },
    shine: 0.5,
    exposure: 1,
    haze: 0,
    pool: 0.3,
  },
  evening: {
    key: lamp(-72, 14, 0.12, 1.4, '#ffb56b'),
    rim: lamp(115, 20, 0.3, 0.5, '#6f8fd6'),
    sky: { power: 0.2, colour: '#7f90c4' },
    shine: 0.6,
    exposure: 1.05,
    haze: 0,
    pool: 0.85,
  },
  night: {
    key: lamp(50, 52, 0.35, 0.42, '#bcd2ff'),
    rim: lamp(-140, 22, 0.25, 1.1, '#8fb4ff'),
    sky: { power: 0.05, colour: '#5b73a8' },
    shine: 0.7,
    exposure: 1.1,
    haze: 0.4,
    pool: 0.9,
  },
  lamp: {
    key: lamp(20, 64, 0.16, 1.7, '#ffd8a0'),
    rim: lamp(-150, 20, 0.3, 0.18, '#a9c1ff'),
    sky: { power: 0.07, colour: '#8c7a64' },
    shine: 0.5,
    exposure: 1,
    haze: 0,
    pool: 1,
  },
  stage: {
    key: lamp(-12, 66, 0.08, 1.9, '#fff3df'),
    rim: lamp(165, 40, 0.15, 1.3, '#cfdcff'),
    sky: { power: 0.05, colour: '#9fb0d0' },
    shine: 0.7,
    exposure: 1,
    haze: 0.7,
    pool: 1,
  },
};
