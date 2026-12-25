import { noise } from "../survey/dirt";
import { clamp, smooth } from "../survey/ease";
import type { Land } from "../survey/land";
import { seeded } from "../survey/random";
import type { P2 } from "../survey/shapes";
import { firstSeen } from "./course";
import { DEEP, POWER, ROWS, SUN, TILT, TRAILER, insideBlock, inRow, placeOn, toFrame, turned } from "./site";

/** Tufts of grass where a mower does not reach: at the posts, under the low edge of a row where the rain runs off, and along the border. */
export type Turf = { /** The foot of each blade. */ position: Float32Array; /** From there to the corner, and how green it is. */ blade: Float32Array; /** How much sun reaches it, and when the scan finds it. */ info: Float32Array };

const [su, sv] = toFrame(SUN[0], SUN[2]);
const SLOPE = Math.tan(TILT);
/** Whether a row stands between a place on the ground and the sun. */
function inShade(u: number, y: number, v: number): boolean {
  return ROWS.some((r, row) => {
    const mid = clamp(u - r.u, 0, r.long);
    const { table, along } = inRow(row, mid);
    const low = placeOn(table, along, 0)[1];
    const t = (low - y + (v - r.v) * SLOPE) / (SUN[1] - sv * SLOPE);
    const [pu, pv] = [u + su * t - r.u, v + sv * t - r.v];
    return t > 0 && pv > 0 && pv < DEEP && pu > 0 && pu < r.long;
  });
}
const inside = (ring: readonly P2[], x: number, z: number) => ring.every(([ax, az], i) => {
  const [bx, bz] = ring[(i + 1) % ring.length];
  return (bx - ax) * (z - az) - (bz - az) * (x - ax) >= 0;
});
const round = (ring: P2[]) => (inside(ring, (ring[0][0] + ring[2][0]) / 2, (ring[0][1] + ring[2][1]) / 2) ? ring : [...ring].reverse());
const KEEP = [round(turned({ ...POWER, long: POWER.long + 0.5, wide: POWER.wide + 0.5 })), round(turned({ ...TRAILER, long: 4, wide: 2.3 }))];

const BLADES = 5;
export function buildTurf(land: Land, density: number): Turf {
  const rnd = seeded(83);
  const [position, blade, info]: number[][] = [[], [], []];
  const step = 0.27 / Math.sqrt(density);
  for (let x = -34; x < 31; x += step) {
    for (let z = -41; z < 41; z += step) {
      const [px, pz] = [x + rnd() * step, z + rnd() * step];
      const rim = insideBlock(px, pz, 1.3) ? 0 : 1;
      if (!insideBlock(px, pz, 0.12) || KEEP.some((ring) => inside(ring, px, pz))) continue;
      const [u, v] = toFrame(px, pz);
      let drip = 0;
      let under = 0;
      for (const r of ROWS) {
        const d = v - r.v;
        if (d < -1.2 || d > DEEP || u < r.u - 0.2 || u > r.u + r.long + 0.2) continue;
        drip = Math.exp(-(((d - 0.35) / 0.6) ** 2));
        under = smooth(d, 0.9, 1.6);
      }
      const patch = noise(px * 0.5 + 9, pz * 0.5 + 4) * 0.6 + noise(px * 1.7, pz * 1.7) * 0.4;
      const wild = Math.max(drip * (0.5 + patch * 0.7), rim * (0.35 + patch * 0.6), smooth(patch, 0.5, 0.75) * 0.42) * (1 - 0.75 * under);
      if (rnd() > wild * 1.05) continue;
      const y = land.at(px, pz) - 0.02;
      const sun = inShade(u, y + 0.1, v) ? 0 : 1;
      const high = (0.06 + 0.17 * wild) * (0.7 + rnd() * 0.7);
      const green = clamp(0.25 + drip * 0.55 + (rnd() - 0.5) * 0.5);
      const seen = firstSeen(px, pz);
      for (let k = 0; k < BLADES; k++) {
        const turn = rnd() * 6.283;
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        const out = high * (0.25 + rnd() * 0.65);
        const wide = 0.011 + high * 0.055;
        const foot = 0.05 * rnd();
        for (const [dx, dy, dz] of [[c * foot - s * wide, 0, s * foot + c * wide], [c * foot + s * wide, 0, s * foot - c * wide], [c * (foot + out), high * (0.7 + rnd() * 0.4), s * (foot + out)]]) {
          position.push(px, y, pz);
          blade.push(dx, dy, dz, green);
          info.push(sun, seen);
        }
      }
    }
  }
  return { position: new Float32Array(position), blade: new Float32Array(blade), info: new Float32Array(info) };
}
