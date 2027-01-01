import type { Vec3 } from "./world";

/**
 * The camera's path through the story (`s` as story.ts counts it).
 * `shift` moves the subject across the frame (a share of the width to the right, of the height up), so it
 * stands beside the words on a wide screen and above them on a tall one. `follow` hands the aim to the drone.
 */
export type Shot = { s: number; target: Vec3; dist: number; az: number; pol: number; shift: number; follow: number };

export const WIDE: Shot[] = [
  { s: -1, target: [0, 16.9, 0], dist: 114, az: 1.16, pol: 1.17, shift: 0.18, follow: 0 },
  { s: 0, target: [0, 16.2, 0], dist: 105, az: 1.0, pol: 1.17, shift: 0.18, follow: 0 },
  { s: 0.95, target: [0, 15.4, 0], dist: 93, az: 0.66, pol: 1.23, shift: 0.18, follow: 0 },
  { s: 1.5, target: [0, 17.3, 0], dist: 89, az: 0.42, pol: 1.3, shift: 0.17, follow: 0 },
  { s: 1.92, target: [1, 19.6, 0], dist: 79, az: 0.5, pol: 1.3, shift: 0.17, follow: 0 },
  { s: 2.2, target: [3, 18.9, 8], dist: 27, az: 1.12, pol: 1.42, shift: 0.15, follow: 0.9 },
  { s: 2.62, target: [3, 15.4, 8], dist: 25, az: 1.02, pol: 1.45, shift: 0.15, follow: 0.9 },
  { s: 2.95, target: [0, 15.4, 0], dist: 91, az: 0.66, pol: 1.23, shift: 0.18, follow: 0 },
  { s: 3.5, target: [0, 15.4, 0], dist: 89, az: 0.96, pol: 1.19, shift: 0.18, follow: 0 },
  { s: 4, target: [0, 15.4, 0], dist: 89, az: 0.78, pol: 1.22, shift: 0.18, follow: 0 },
  { s: 5, target: [0, 15.4, 0], dist: 101, az: 0.6, pol: 1.25, shift: 0.18, follow: 0 },
];

export const TALL: Shot[] = [
  { s: -1, target: [0, 15.4, 0], dist: 160, az: 1.16, pol: 1.17, shift: 0.17, follow: 0 },
  { s: 0, target: [0, 15.4, 0], dist: 151, az: 1.0, pol: 1.17, shift: 0.17, follow: 0 },
  { s: 0.95, target: [0, 15.4, 0], dist: 138, az: 0.66, pol: 1.23, shift: 0.17, follow: 0 },
  { s: 1.5, target: [0, 16.2, 0], dist: 138, az: 0.42, pol: 1.3, shift: 0.17, follow: 0 },
  { s: 1.92, target: [0, 17.7, 0], dist: 131, az: 0.5, pol: 1.3, shift: 0.16, follow: 0 },
  { s: 2.2, target: [3, 18.9, 8], dist: 34, az: 1.12, pol: 1.42, shift: 0.15, follow: 0.96 },
  { s: 2.62, target: [3, 15.4, 8], dist: 32, az: 1.02, pol: 1.45, shift: 0.15, follow: 0.96 },
  { s: 2.95, target: [0, 15.4, 0], dist: 136, az: 0.66, pol: 1.23, shift: 0.17, follow: 0 },
  { s: 3.5, target: [0, 15.4, 0], dist: 134, az: 0.96, pol: 1.19, shift: 0.17, follow: 0 },
  { s: 4, target: [0, 15.4, 0], dist: 134, az: 0.78, pol: 1.22, shift: 0.17, follow: 0 },
  { s: 5, target: [0, 15.4, 0], dist: 146, az: 0.6, pol: 1.25, shift: 0.17, follow: 0 },
];

/** `aim` is how far the camera points at the drone: it lets go later than `follow` does, so as the shot pulls
 *  back the drone stays in frame to the foot of the building. */
export type View = { target: Vec3; dist: number; az: number; pol: number; shift: number; follow: number; aim: number };

/** The shot at a point of the story: eased from one keyframe to the next, the distance by ratio so a zoom feels even. */
export function shotAt(path: Shot[], s: number, out: View): View {
  let i = 0;
  while (i < path.length - 2 && s >= path[i + 1].s) i++;
  const a = path[i];
  const b = path[i + 1];
  const t = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s)));
  const ease = (x: number) => x * x * (3 - 2 * x);
  const k = ease(t);
  const mix = (x: number, y: number) => x + (y - x) * k;
  out.target[0] = mix(a.target[0], b.target[0]);
  out.target[1] = mix(a.target[1], b.target[1]);
  out.target[2] = mix(a.target[2], b.target[2]);
  out.dist = a.dist * Math.pow(b.dist / a.dist, k);
  out.az = mix(a.az, b.az);
  out.pol = mix(a.pol, b.pol);
  out.shift = mix(a.shift, b.shift);
  out.follow = mix(a.follow, b.follow);
  out.aim = b.follow < a.follow ? a.follow + (b.follow - a.follow) * ease(t * t) : out.follow;
  return out;
}
