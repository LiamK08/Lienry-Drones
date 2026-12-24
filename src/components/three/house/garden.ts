import type { Land } from "./cloud";
import { seenAt } from "./flight";
import { HEDGE, HOUSES, STEPS_IN_LAND, SUN, TREES, distanceTo, groundAt, grown, insideBlock, type P2 } from "./site";

/* ---- the garden's stone walls ---- */

/** A length of stone wall that holds up a level place: its two lines in plan, its top at either end and its foot. */
export type Stone = {
  near: [P2, P2];
  far: [P2, P2];
  top: [number, number];
  foot: number;
  /** Out of the level place it stands round. */
  n: P2;
  /** The level place behind it, right up to the wall, over the slope that the land's mesh has there. */
  behind: { at: [P2, P2, P2, P2]; y: number };
  ends: [boolean, boolean];
};
const THICK = 0.4;

export const STONES: Stone[] = (() => {
  const list: Stone[] = [];
  const made: { x: number; z: number; top: number; of: number }[] = [];
  STEPS_IN_LAND.forEach((level, of) => {
    const ring: (Stone & { rise: number; joined: boolean })[] = [];
    const [near, far] = [grown(level.at, level.flat), grown(level.at, level.flat + THICK)];
    near.forEach((a, i) => {
      const [b, a2, b2] = [near[(i + 1) % near.length], far[i], far[(i + 1) % far.length]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const count = Math.max(1, Math.round(l / 0.8));
      const [mx, mz] = [(a2[0] + b2[0] - a[0] - b[0]) / 2, (a2[1] + b2[1] - a[1] - b[1]) / 2];
      const m = Math.hypot(mx, mz) || 1;
      const n: P2 = [mx / m, mz / m];
      const on = (p: P2, q: P2, s: number): P2 => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
      const step = (p: P2, by: number): P2 => [p[0] + n[0] * by, p[1] + n[1] * by];
      const posts = Array.from({ length: count + 1 }, (_, k) => {
        const [p, q] = [on(a, b, k / count), on(a2, b2, k / count)];
        const [low, high] = [step(p, -1.05), step(q, 1.15)];
        const [yi, yo] = [groundAt(...low), groundAt(...high)];
        const top = yi + 0.12;
        const clear = [p, q, low, high].every((o) => insideBlock(...o, -0.4) && HOUSES.every((h) => distanceTo(h.outline, ...o) > -0.4));
        const twice = made.some((o) => o.of !== of && Math.hypot(o.x - p[0], o.z - p[1]) < 1.7 && Math.abs(o.top - top) < 1.3);
        return { p, q, yi, yo, top, good: clear && !twice && Math.abs(yi - level.y) < 0.2 && yi - yo > 0.5 };
      });
      for (let k = 0; k < count; k++) {
        const [u, v] = [posts[k], posts[k + 1]];
        if (!u.good || !v.good) continue;
        ring.push({
          joined: k > 0 ? posts[k - 1].good : (ring.at(-1)?.far[1] ?? a)[0] === a2[0], rise: Math.max(u.yi - u.yo, v.yi - v.yo),
          near: [u.p, v.p], far: [u.q, v.q], top: [u.top, v.top], foot: Math.min(u.yo, v.yo) - 0.7, n,
          behind: { at: [step(u.p, -0.95), step(v.p, -0.95), v.p, u.p], y: level.y },
          ends: [!posts[k - 1]?.good, !posts[k + 2]?.good],
        });
      }
    });
    // A wall stands where the ground drops by more than a person's height or so along it; a small step stays a bank.
    const runs: (typeof ring)[] = [];
    for (const w of ring) {
      if (w.joined && runs.length) runs[runs.length - 1].push(w);
      else runs.push([w]);
    }
    for (const run of runs) {
      if (Math.max(...run.map((w) => w.rise)) < 1.5) continue;
      list.push(...run);
      for (const w of run) made.push(...w.near.map((p, i) => ({ x: p[0], z: p[1], top: w.top[i], of })));
    }
  });
  return list;
})();

/* ---- the trees and the hedge ---- */

/** How far a canopy swells in each direction: a few large lumps and the smaller ones on them, its own for every tree. */
export function lumpOf(tree: { x: number; z: number }): (turn: number, up: number) => number {
  const [a, b, c] = [tree.x * 1.7 + tree.z, tree.z * 2.3 - tree.x, tree.x + tree.z * 0.7];
  return (turn, up) => {
    const flat = Math.sqrt(Math.max(0, 1 - up * up));
    return 0.97 + (0.09 * Math.sin(turn * 3 + a) + 0.07 * Math.sin(turn * 5 + up * 6 + b) + 0.045 * Math.sin(turn * 8 - up * 9 + c)) * flat + 0.05 * Math.sin(up * 11 + c);
  };
}

export type Garden = {
  position: Float32Array;
  /** How high it stands, when it is seen, its light while the points lie on it, and 1 where the leaves end. */
  stand: Float32Array;
  /** From the settled leaves to the dark core that stands inside the points. */
  core: Float32Array;
  /** Out of the leaves. */
  out: Float32Array;
  index: Uint32Array;
};

/** The leaves the points settle into: every canopy and the hedge, in as many pieces as the machine is given. */
export function buildGarden(land: Land, density: number): Garden {
  const position: number[] = [];
  const stand: number[] = [];
  const core: number[] = [];
  const out: number[] = [];
  const index: number[] = [];
  /** One surface from a grid of places: the normals come from its own neighbours. */
  const sheet = (rows: number, cols: number, round: boolean, at: (i: number, j: number) => [number, number, number], middle: (i: number, j: number) => [number, number, number], shrink: number, seen: (x: number, z: number) => number) => {
    const first = position.length / 3;
    const wide = cols + 1;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const p = at(i, j);
        const m = middle(i, j);
        const [u0, u1] = [at(Math.max(0, i - 1), j), at(Math.min(rows, i + 1), j)];
        const [v0, v1] = [at(i, round ? j - 1 : Math.max(0, j - 1)), at(i, round ? j + 1 : Math.min(cols, j + 1))];
        const [ux, uy, uz] = [u1[0] - u0[0], u1[1] - u0[1], u1[2] - u0[2]];
        const [vx, vy, vz] = [v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]];
        let n = [vy * uz - vz * uy, vz * ux - vx * uz, vx * uy - vy * ux];
        const l = Math.hypot(...n);
        // At the very top every place is one: the way out of it is up.
        n = l < 1e-5 ? [0, 1, 0] : n.map((k) => k / l);
        if (n[0] * (p[0] - m[0]) + n[1] * (p[1] - m[1]) + n[2] * (p[2] - m[2]) < 0) n = n.map((k) => -k);
        const ground = land.at(p[0], p[2]);
        const sun = Math.max(0, n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]);
        position.push(p[0], ground, p[2]);
        stand.push(p[1] - ground, seen(p[0], p[2]), 0.5 + 0.34 * sun, i / rows);
        core.push((m[0] - p[0]) * shrink, (m[1] - p[1]) * shrink, (m[2] - p[2]) * shrink);
        out.push(n[0], n[1], n[2]);
        if (i && j) {
          const k = first + i * wide + j;
          index.push(k - wide - 1, k - 1, k, k - wide - 1, k, k - wide);
        }
      }
    }
  };
  const fine = density < 1 ? 0.7 : 1;
  for (const tree of TREES) {
    const base = land.at(tree.x, tree.z);
    const high = Math.min(tree.h * 0.5, tree.r * (tree.squash ?? 0.92));
    const mid = base + tree.h - high;
    const lump = lumpOf(tree);
    const seen = 0.1 + Math.max(...Array.from({ length: 10 }, (_, i) => seenAt(tree.x + Math.cos(i * 0.628) * tree.r, tree.z + Math.sin(i * 0.628) * tree.r, 0)));
    const size = Math.min(1, 0.55 + tree.r * 0.1) * fine;
    const [rows, cols] = [Math.round(15 * size), Math.round(28 * size)];
    sheet(rows, cols, true, (i, j) => {
      const angle = (i / rows) * Math.PI * 0.76;
      const turn = (j / cols) * Math.PI * 2;
      const [up, flat] = [Math.cos(angle), Math.sin(angle)];
      const k = lump(turn, up);
      return [tree.x + Math.cos(turn) * flat * tree.r * k, mid + high * up * k, tree.z + Math.sin(turn) * flat * tree.r * k];
    }, () => [tree.x, mid, tree.z], 0.13, () => seen);
  }
  const [hx, hz] = [HEDGE.to[0] - HEDGE.from[0], HEDGE.to[1] - HEDGE.from[1]];
  const long = Math.hypot(hx, hz);
  const lengths = Math.round(long * 1.7 * fine);
  /** Round the hedge from one foot, over its top, to the other. */
  const profile: [number, number][] = [[-1, -0.05], [-1.03, 0.45], [-0.98, 0.8], [-0.72, 0.98], [0, 1.03], [0.72, 0.98], [0.98, 0.8], [1.03, 0.45], [1, -0.05]];
  const line = (s: number): P2 => [HEDGE.from[0] + hx * s, HEDGE.from[1] + hz * s];
  sheet(lengths, profile.length - 1, false, (i, j) => {
    const [side, up] = profile[j];
    const s = i / lengths;
    const swell = 1 + 0.09 * Math.sin(i * 1.3 + j * 2.1) + 0.06 * Math.sin(i * 0.47 + j);
    const [x, z] = line(s);
    const across = side * HEDGE.wide * 0.52 * swell;
    const [px, pz] = [x - (hz / long) * across, z + (hx / long) * across];
    return [px, land.at(x, z) + HEDGE.h * up * (1 + 0.045 * Math.sin(i * 0.9)), pz];
  }, (i) => {
    const [x, z] = line(i / lengths);
    return [x, land.at(x, z) + HEDGE.h * 0.45, z];
  }, 0.3, (x, z) => seenAt(x, z, 0));
  return { position: new Float32Array(position), stand: new Float32Array(stand), core: new Float32Array(core), out: new Float32Array(out), index: new Uint32Array(index) };
}
