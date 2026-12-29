// Time. Everything on screen is worked out from the second it is shown at, so a picture can be made again at any moment.
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before `a`, 1 after `b`, a straight line between. */
export const ramp = (t: number, a: number, b: number) => (b > a ? clamp((t - a) / (b - a)) : t >= b ? 1 : 0);
export const smooth = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
/** 0 before `a`, 1 after `b`, soft at both ends. The one to use for nearly everything. */
export const ease = (t: number, a: number, b: number) => smooth(ramp(t, a, b));
/** Fast at first, then settles. For things that arrive. */
export const arrive = (t: number, a: number, b: number) => 1 - (1 - ramp(t, a, b)) ** 3;
/** Slow at first, then gone. For things that leave. */
export const leave = (t: number, a: number, b: number) => ramp(t, a, b) ** 3;
/** Comes in between a and b, stays, and goes between c and d. */
export const during = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) * (1 - ease(t, c, d));
/** Up and down again between a and b. */
export const pulse = (t: number, a: number, b: number) => Math.sin(Math.PI * ramp(t, a, b));
/** Falls to 1 like something with weight: past it, back, and still. `bounce` 0 is dead, 0.5 is lively. */
export const settle = (t: number, a: number, seconds = 0.7, bounce = 0.25) => {
  const k = (t - a) / seconds;
  if (k <= 0) return 0;
  return 1 - Math.exp(-6 * k) * Math.cos((3 + 9 * bounce) * k) * (1 - clamp(k - 1));
};
/** Dropped at `a`, lands `seconds` later and bounces a little: 0 is up, 1 is on the ground. */
export const drop = (t: number, a: number, seconds = 0.45, bounce = 0.3) => {
  let k = (t - a) / seconds;
  if (k <= 0) return 0;
  if (k < 1) return k * k;
  k -= 1;
  let high = bounce * bounce,
    long = 2 * bounce;
  for (let i = 0; i < 4 && high > 0.001; i++) {
    if (k < long) return 1 - high * (1 - ((2 * k) / long - 1) ** 2);
    k -= long;
    high *= bounce * bounce;
    long *= bounce;
  }
  return 1;
};
/** The same number for the same seed, between 0 and 1. Never use Math.random: the picture would flicker. */
export const chance = (seed: number, salt = 0) => {
  let h = (Math.imul(Math.floor(seed) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(Math.floor(salt) + 0x7f4a7c15, 0xc2b2ae35)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
/** A wandering number between -1 and 1, soft in time. */
export const wander = (t: number, seed = 0) => {
  const i = Math.floor(t),
    k = smooth(t - i);
  return mix(chance(i, seed), chance(i + 1, seed), k) * 2 - 1;
};
/** Held for a moment, like animation drawn by hand. `step(t, 12)` changes twelve times a second. */
export const step = (t: number, fps = 12) => Math.floor(t * fps + 1e-6) / fps;
export const degrees = (d: number) => (d * Math.PI) / 180;
