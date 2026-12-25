import type { Points } from "./cloud";
import type { Land } from "./land";
import type { P2, P3 } from "./shapes";

/** Each canopy: its middle, how far it reaches and how high it stands. */
export type Tree = { x: number; z: number; r: number; h: number; squash?: number; /** Its foot stands this high over the ground: a plant in a planter. */ up?: number; /** A shrub, whose leaves come down to its foot. */ full?: boolean };
export type Hedge = { from: P2; to: P2; wide: number; h: number; /** Its ends are closed with leaves. */ round?: boolean };

/** How far a canopy swells in each direction: a few large lumps and the smaller ones on them, its own for every tree. */
export function lumpOf(tree: { x: number; z: number }): (turn: number, up: number) => number {
  const [a, b, c] = [tree.x * 1.7 + tree.z, tree.z * 2.3 - tree.x, tree.x + tree.z * 0.7];
  return (turn, up) => {
    const flat = Math.sqrt(Math.max(0, 1 - up * up));
    return 0.97 + (0.09 * Math.sin(turn * 3 + a) + 0.07 * Math.sin(turn * 5 + up * 6 + b) + 0.045 * Math.sin(turn * 8 - up * 9 + c)) * flat + 0.05 * Math.sin(up * 11 + c);
  };
}
/** Half the height of a canopy, and how high over its foot its middle is. */
export const canopyOf = (tree: Tree) => {
  const high = Math.min(tree.h * 0.5, tree.r * (tree.squash ?? 0.92));
  return { high, mid: tree.h - high };
};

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

/** The leaves the points settle into: every canopy and hedge, in as many pieces as the machine is given. */
export function buildGarden(land: Land, density: number, { trees, hedges, sun: toSun, seenAt }: { trees: readonly Tree[]; hedges: readonly Hedge[]; sun: P3; seenAt: (x: number, z: number, up?: number) => number }): Garden {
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
        const sun = Math.max(0, n[0] * toSun[0] + n[1] * toSun[1] + n[2] * toSun[2]);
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
  for (const tree of trees) {
    const base = land.at(tree.x, tree.z) + (tree.up ?? 0);
    const { high, mid: over } = canopyOf(tree);
    const mid = base + over;
    const lump = lumpOf(tree);
    const seen = 0.1 + Math.max(...Array.from({ length: 10 }, (_, i) => seenAt(tree.x + Math.cos(i * 0.628) * tree.r, tree.z + Math.sin(i * 0.628) * tree.r, tree.up)));
    const size = Math.min(1, 0.55 + tree.r * 0.1) * fine;
    const [rows, cols] = [Math.round(15 * size), Math.round(28 * size)];
    sheet(rows, cols, true, (i, j) => {
      const angle = (i / rows) * Math.PI * (tree.full ? 0.94 : 0.76);
      const turn = (j / cols) * Math.PI * 2;
      const [up, flat] = [Math.cos(angle), Math.sin(angle)];
      const k = lump(turn, up);
      return [tree.x + Math.cos(turn) * flat * tree.r * k, mid + high * up * k, tree.z + Math.sin(turn) * flat * tree.r * k];
    }, () => [tree.x, mid, tree.z], 0.13, () => seen);
  }
  for (const hedge of hedges) {
    const [hx, hz] = [hedge.to[0] - hedge.from[0], hedge.to[1] - hedge.from[1]];
    const long = Math.hypot(hx, hz);
    const lengths = Math.round(long * 1.7 * fine);
    /** Round the hedge from one foot, over its top, to the other. */
    const profile: [number, number][] = [[-1, -0.05], [-1.03, 0.45], [-0.98, 0.8], [-0.72, 0.98], [0, 1.03], [0.72, 0.98], [0.98, 0.8], [1.03, 0.45], [1, -0.05]];
    const line = (s: number): P2 => [hedge.from[0] + hx * s, hedge.from[1] + hz * s];
    sheet(lengths, profile.length - 1, false, (i, j) => {
      const [side, up] = profile[j];
      const s = i / lengths;
      const swell = 1 + 0.09 * Math.sin(i * 1.3 + j * 2.1) + 0.06 * Math.sin(i * 0.47 + j);
      const [x, z] = line(s);
      // Toward its ends it draws in.
      const end = hedge.round ? Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - Math.min(s, 1 - s) * long / (hedge.wide * 0.5)) ** 2)) : 1;
      const across = side * hedge.wide * 0.52 * swell * end;
      const [px, pz] = [x - (hz / long) * across, z + (hx / long) * across];
      return [px, land.at(x, z) + hedge.h * up * (1 + 0.045 * Math.sin(i * 0.9)) * (0.35 + 0.65 * end), pz];
    }, (i) => {
      const [x, z] = line(i / lengths);
      return [x, land.at(x, z) + hedge.h * 0.45, z];
    }, 0.3, seenAt);
  }
  return { position: new Float32Array(position), stand: new Float32Array(stand), core: new Float32Array(core), out: new Float32Array(out), index: new Uint32Array(index) };
}

/** The points of the leaves: the outside of each canopy, uneven as leaves are, and the hedges. */
export function scatterGarden(points: Points, land: Land, density: number, kind: number, { trees, hedges, sun: toSun, clear, clearHedge = clear }: { trees: readonly Tree[]; hedges: readonly Hedge[]; sun: P3; /** Whether a leaf there is kept. */ clear: (x: number, z: number) => boolean; clearHedge?: (x: number, z: number) => boolean }) {
  const { rnd } = points;
  for (const tree of trees) {
    const base = land.at(tree.x, tree.z) + (tree.up ?? 0);
    const { high, mid } = canopyOf(tree);
    const n = Math.round((tree.r * (tree.r + high) * 3.3 * density) / 0.044);
    const shape = lumpOf(tree);
    for (let i = 0; i < n; i++) {
      const up = 1 - ((i + rnd()) / n) * 1.42;
      const turn = i * 2.39996 + rnd() * 0.3;
      const flat = Math.sqrt(Math.max(0, 1 - up * up));
      const lump = shape(turn, up) + 0.03 - rnd() * 0.1;
      const x = tree.x + Math.cos(turn) * flat * tree.r * lump;
      const z = tree.z + Math.sin(turn) * flat * tree.r * lump;
      if (!clear(x, z)) continue;
      const sun = Math.max(0, Math.cos(turn) * flat * toSun[0] + up * toSun[1] + Math.sin(turn) * flat * toSun[2]);
      points.put(x, base + Math.max(0.2, mid + high * up * lump), z, kind, 0.62 + 0.42 * sun);
    }
  }
  for (const hedge of hedges) {
    const [hx, hz] = [hedge.to[0] - hedge.from[0], hedge.to[1] - hedge.from[1]];
    const long = Math.hypot(hx, hz);
    for (let i = 0, n = Math.round((long * (hedge.wide + 2 * hedge.h) * density) / 0.036); i < n; i++) {
      const t = rnd();
      const round = rnd() * (hedge.wide + 2 * hedge.h);
      const side = round < hedge.h ? -1 : round > hedge.h + hedge.wide ? 1 : ((round - hedge.h) / hedge.wide) * 2 - 1;
      const y = round < hedge.h ? round : round > hedge.h + hedge.wide ? hedge.wide + 2 * hedge.h - round : hedge.h - rnd() * 0.16;
      const x = hedge.from[0] + hx * t - (hz / long) * side * hedge.wide * 0.5;
      const z = hedge.from[1] + hz * t + (hx / long) * side * hedge.wide * 0.5;
      if (clearHedge(x, z)) points.put(x, land.at(x, z) + y, z, kind, 0.66 + (0.36 * y) / hedge.h);
    }
  }
}
