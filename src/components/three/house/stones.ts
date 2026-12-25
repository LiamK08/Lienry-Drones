import { distanceTo, grown, type P2 } from "../survey/shapes";
import { HOUSES, STEPS_IN_LAND, groundAt, insideBlock } from "./site";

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
