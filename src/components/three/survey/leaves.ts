import { canopyOf, lumpOf, type Hedge, type Tree } from "./garden";
import type { Land } from "./land";
import { seeded } from "./random";
import type { P3 } from "./shapes";

/** Sprays of leaves on every canopy and hedge: the middle of each, its corners from there, the way out of the canopy, and its place in the picture of a spray with a chance of its own. */
export type Leafage = { position: Float32Array; corner: Float32Array; out: Float32Array; spray: Float32Array; seen: Float32Array; index: Uint32Array };

/** `seenAt`: when the scan finds a canopy; `clear`: whether a spray stands clear of what it hangs beside. */
export function buildLeaves(land: Land, density: number, { trees, hedges, seenAt, clear }: { trees: readonly Tree[]; hedges: readonly Hedge[]; seenAt: (x: number, z: number, up?: number) => number; clear: (x: number, z: number) => boolean }): Leafage {
  const rnd = seeded(61);
  const sprays: { at: P3; out: P3; size: number; seen: number; low: number }[] = [];
  const many = density < 1 ? 0.6 : 1;
  for (const tree of trees) {
    const { high, mid } = canopyOf(tree);
    const base = land.at(tree.x, tree.z) + (tree.up ?? 0);
    const lump = lumpOf(tree);
    const size = tree.up ? 0.24 : tree.full ? 0.5 : 0.72 + tree.r * 0.08;
    const seen = seenAt(tree.x, tree.z, tree.up);
    const n = Math.round(((12.6 * tree.r * ((tree.r + high) / 2)) / (size * size)) * 3.4 * many);
    for (let i = 0; i < n; i++) {
      const up = 1 - ((i + rnd()) / n) * (tree.full ? 1.9 : 1.78);
      const turn = i * 2.39996 + rnd() * 0.4;
      const flat = Math.sqrt(Math.max(0, 1 - up * up));
      const k = lump(turn, up) * (0.93 + rnd() * 0.13);
      const [dx, dz] = [Math.cos(turn) * flat, Math.sin(turn) * flat];
      const out: P3 = [dx / tree.r, up / high, dz / tree.r];
      const l = Math.hypot(...out);
      const at: P3 = [tree.x + dx * tree.r * k, base + mid + high * up * k, tree.z + dz * tree.r * k];
      if (!tree.up && !clear(at[0], at[2])) continue;
      sprays.push({ at, out: [out[0] / l, out[1] / l, out[2] / l], size: size * (0.75 + rnd() * 0.5), seen, low: (1 - up) / 2 });
    }
  }
  for (const h of hedges) {
    const [hx, hz] = [h.to[0] - h.from[0], h.to[1] - h.from[1]];
    const long = Math.hypot(hx, hz);
    const round = h.wide + 2 * h.h;
    for (let i = 0, n = Math.round(long * round * 15 * many); i < n; i++) {
      const s = rnd() * round;
      const side = s < h.h ? -1 : s > h.h + h.wide ? 1 : ((s - h.h) / h.wide) * 2 - 1;
      const y = s < h.h ? s : s > h.h + h.wide ? round - s : h.h;
      const t = rnd();
      const x = h.from[0] + hx * t - (hz / long) * side * h.wide * 0.5;
      const z = h.from[1] + hz * t + (hx / long) * side * h.wide * 0.5;
      const top = y / h.h;
      const out: P3 = [-(hz / long) * side, 0.25 + top * top * 1.2, (hx / long) * side];
      const l = Math.hypot(...out);
      sprays.push({ at: [x, land.at(x, z) + y, z], out: [out[0] / l, out[1] / l, out[2] / l], size: 0.34 + rnd() * 0.16, seen: seenAt(x, z), low: 1 - top });
    }
  }
  const n = sprays.length;
  const leaves: Leafage = { position: new Float32Array(n * 12), corner: new Float32Array(n * 12), out: new Float32Array(n * 12), spray: new Float32Array(n * 16), seen: new Float32Array(n * 4), index: new Uint32Array(n * 6) };
  sprays.forEach(({ at, out, size, seen, low }, i) => {
    // Each lies nearly along the canopy, turned and tipped by its own chance.
    const m: P3 = [out[0] + (rnd() - 0.5) * 1.7, out[1] + (rnd() - 0.5) * 1.7, out[2] + (rnd() - 0.5) * 1.7];
    const turn = rnd() * 6.283;
    const a: P3 = [Math.cos(turn), rnd() - 0.5, Math.sin(turn)];
    const d = (a[0] * m[0] + a[1] * m[1] + a[2] * m[2]) / (m[0] ** 2 + m[1] ** 2 + m[2] ** 2);
    const e: P3 = [a[0] - m[0] * d, a[1] - m[1] * d, a[2] - m[2] * d];
    const f: P3 = [m[1] * e[2] - m[2] * e[1], m[2] * e[0] - m[0] * e[2], m[0] * e[1] - m[1] * e[0]];
    const [le, lf] = [Math.hypot(...e), Math.hypot(...f)];
    const chance = rnd();
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, t], c) => {
      const k = i * 4 + c;
      leaves.position.set(at, k * 3);
      leaves.corner.set([0, 1, 2].map((q) => ((e[q] / le) * s + (f[q] / lf) * t) * size * 0.5), k * 3);
      leaves.out.set(out, k * 3);
      leaves.spray.set([(s + 1) / 2, (t + 1) / 2, chance, low], k * 4);
      leaves.seen[k] = seen;
    });
    leaves.index.set([0, 1, 2, 0, 2, 3].map((q) => q + i * 4), i * 6);
  });
  return leaves;
}
