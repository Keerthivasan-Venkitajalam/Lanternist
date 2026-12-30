// The camera. It is told what to look at and how wide, never where to stand: the place follows from that.
import * as THREE from 'three';
import { clamp, degrees, mix, ramp, smooth, wander } from './time.ts';

export interface View {
  /** The point it looks at: [x, y, z], or a thing. */
  at?: [number, number, number] | THREE.Object3D;
  /** How many metres fit across the picture, at that point. */
  wide?: number;
  /** Instead of `wide`: how much of the picture the thing fills, 0.1 to 1. */
  fill?: number;
  /** From which side, in degrees. 0 is straight in front, 40 is from the right, -40 from the left. */
  yaw?: number;
  /** From how high, in degrees. 0 is level, 90 is straight down. */
  pitch?: number;
  roll?: number;
  /** Where in the picture the point sits. 0 is the middle, 0.2 is right of it (room for words at the left), -0.2 left of it. */
  side?: number;
  /** 0 is the middle, 0.1 is higher in the picture. */
  lift?: number;
  /** How blurred things in front and behind are. 0 is all sharp, 1 is a normal film lens, 3 is very soft. */
  blur?: number;
}
export type Full = { at: THREE.Vector3; wide: number; yaw: number; pitch: number; roll: number; side: number; lift: number; blur: number };
export type Path = [number, View][];

/** How the camera of this film sees and moves. Set once, when the film is loaded. */
export const LENS: Record<string, number> = { macro: 12, long: 18, normal: 30, wide: 62, parallel: 1.6 };
const habit = { angle: degrees(30), sharp: false, breath: 0, even: false };
export function useWay(w: { lens: string; camera: string; clock: string }) {
  habit.angle = degrees(LENS[w.lens] ?? 30);
  habit.sharp = w.lens === 'parallel';
  habit.breath = w.camera === 'breathes' && w.clock === 'smooth' ? 1 : 0;
  habit.even = w.clock !== 'smooth';
}
const axes = (yaw: number, pitch: number) => {
  const y = degrees(yaw),
    p = degrees(pitch),
    dir = new THREE.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)),
    right = new THREE.Vector3(Math.cos(y), 0, -Math.sin(y));
  return { dir, right, up: dir.clone().cross(right) };
};
/** How big a thing is, as seen from there. */
export function extent(o: THREE.Object3D, yaw: number, pitch: number) {
  o.updateWorldMatrix(true, true);
  const { right, up } = axes(yaw, pitch),
    mid = new THREE.Vector3(),
    p = new THREE.Vector3(),
    lo = [9e9, 9e9, 9e9],
    hi = [-9e9, -9e9, -9e9];
  let any = false;
  o.traverseVisible((m) => {
    const q = m as THREE.InstancedMesh;
    if (!q.isMesh || !q.geometry) return;
    if (!q.geometry.boundingBox) q.geometry.computeBoundingBox();
    const b = q.geometry.boundingBox!,
      each: THREE.Matrix4[] = [];
    if (q.isInstancedMesh) {
      const i4 = new THREE.Matrix4();
      for (let i = 0; i < q.count; i += Math.max(1, q.count >> 7)) {
        q.getMatrixAt(i, i4);
        if (i4.elements[13]! < -900) continue;
        each.push(q.matrixWorld.clone().multiply(i4));
      }
    } else each.push(q.matrixWorld);
    for (const w of each)
      for (let i = 0; i < 8; i++) {
        p.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(w);
        any = true;
        for (const [k, v] of [p.x, p.y, p.z].entries()) {
          lo[k] = Math.min(lo[k]!, v);
          hi[k] = Math.max(hi[k]!, v);
        }
      }
  });
  if (!any) return { mid: o.getWorldPosition(mid), w: 1, h: 1, any };
  mid.set((lo[0]! + hi[0]!) / 2, (lo[1]! + hi[1]!) / 2, (lo[2]! + hi[2]!) / 2);
  let w = 0,
    h = 0;
  for (let i = 0; i < 8; i++) {
    p.set(i & 1 ? hi[0]! : lo[0]!, i & 2 ? hi[1]! : lo[1]!, i & 4 ? hi[2]! : lo[2]!).sub(mid);
    w = Math.max(w, Math.abs(p.dot(right)) * 2);
    h = Math.max(h, Math.abs(p.dot(up)) * 2);
  }
  return { mid, w, h, any };
}
export function full(v: View, aspect: number): Full {
  // From above, a sheet that lies straight is seen straight.
  const yaw = v.yaw ?? ((v.pitch ?? 0) >= 50 ? 0 : 20),
    pitch = v.pitch ?? 12;
  let at = new THREE.Vector3(0, 0.5, 0),
    wide = v.wide ?? 3;
  if (v.at instanceof THREE.Object3D) {
    const e = extent(v.at, yaw, pitch);
    at = e.mid;
    if (v.wide === undefined) {
      const f = clamp(v.fill ?? 0.5, 0.02, 4);
      wide = Math.max(e.w / f, (e.h * aspect) / Math.min(f * 1.25, Math.max(f, 0.92)));
    }
  } else if (v.at) at.set(...v.at);
  return { at, wide, yaw, pitch, roll: v.roll ?? 0, side: v.side ?? 0, lift: v.lift ?? 0, blur: v.blur ?? 1 };
}
const nums = ['yaw', 'pitch', 'roll', 'side', 'lift', 'blur'] as const;
/** Moved by hand from pose to pose: nearly even, with a short start and stop. */
const hand = (k: number) => k + 0.35 * (smooth(k) - k);
export const between = (a: Full, b: Full, k: number): Full => {
  const o = { at: a.at.clone().lerp(b.at, k), wide: Math.exp(mix(Math.log(a.wide), Math.log(b.wide), k)) } as Full;
  for (const n of nums) o[n] = mix(a[n], b[n], k);
  return o;
};
/** The view at second t. */
export function along(keys: [number, Full][], t: number, breath = habit.breath): Full {
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1]![0]) i++;
  const a = keys[i]!,
    b = keys[Math.min(i + 1, keys.length - 1)]!;
  const v = between(a[1], b[1], b[0] > a[0] ? (habit.even ? hand : smooth)(ramp(t, a[0], b[0])) : 0);
  if (!breath) return v;
  v.yaw += (wander(t * 0.35, 1) * 0.55 + Math.sin(t * 0.45) * 0.45) * breath;
  v.pitch += wander(t * 0.3, 2) * 0.35 * breath;
  return v;
}
export function stand(v: Full, aspect: number) {
  const { dir, right, up } = axes(v.yaw, v.pitch),
    dist = v.wide / 2 / Math.tan(habit.angle / 2),
    look = v.at
      .clone()
      .addScaledVector(right, -v.side * v.wide)
      .addScaledVector(up, (-v.lift * v.wide) / aspect),
    eye = look.clone().addScaledVector(dir, dist);
  return {
    eye,
    look,
    dist,
    fov: (2 * Math.atan(Math.tan(habit.angle / 2) / aspect) * 180) / Math.PI,
    lens: habit.sharp ? 0 : v.blur * v.wide * 0.0065 * Math.min(2, degrees(30) / habit.angle),
    roll: degrees(v.roll),
  };
}
