import { BLOCK, GROUND_DM } from "./ground";
import { triangulate } from "./shapes";

/**
 * The example property: an illustration drawn over one aerial photo. Metres throughout, from the middle of
 * the main house: x to the east, z to the south, y above the sea. The photo's own shadows give the sun, and
 * the length of the house's shadow gives the height of its eaves.
 */
export type P2 = readonly [number, number];
export type P3 = readonly [number, number, number];

/** What the photo covers. */
export const PHOTO = { x0: -80, x1: 120, z0: -64, z1: 63.5 } as const;
/** How far the land is drawn: past the photo's own edges it runs on as the photo in a mirror, all of it out of focus. */
export const LAND = { x0: -140, x1: 150, z0: -120, z1: 120 } as const;
/** Toward the sun when the photo was taken. */
export const SUN: P3 = [0.72, 0.669, -0.184];
export { BLOCK };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function cubic(a: number, b: number, c: number, d: number, k: number) {
  return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
}

/** The land itself, smoothly between the measured heights. */
function land(x: number, z: number): number {
  const u = clamp((x + 80) / 5, 0, 39.999);
  const v = clamp((z + 64) / 5, 0, 25.999);
  const i = Math.floor(u);
  const j = Math.floor(v);
  const row = (n: number) => {
    const r = GROUND_DM[clamp(n, 0, 26)];
    return cubic(r[clamp(i - 1, 0, 40)], r[i], r[i + 1], r[clamp(i + 2, 0, 40)], u - i);
  };
  return Math.max(0, cubic(row(j - 1), row(j), row(j + 1), row(j + 2), v - j)) / 10;
}

/** Level places in the slope: pools, courts, terraces and the houses' floors. Most reach a little way out (`flat`) and end
 *  at a stone wall; the lawns run out softly (`edge`). */
type Level = { y: number; at: P2[]; flat?: number; edge?: number };
const LEVELS: Level[] = [
  { y: 27.2, flat: 1, at: [[-5.6, -13], [2.9, -8], [11.4, 0], [11, 3.4], [0.9, 13.6], [-5.5, 16.4], [-11.6, 10.5], [-14.4, -1.4], [-12.6, -5.9]] },
  { y: 26.9, flat: 0.2, at: [[10.6, 2.2], [15.5, -2.4], [23, 6.4], [17.2, 10.2]] },
  { y: 27.6, flat: 0.2, at: [[1.4, 14.2], [11.4, 4.2], [17.4, 10.4], [11, 13], [6, 16]] },
  { y: 23.4, flat: 0.2, at: [[-1.2, -19], [3.5, -23.8], [6, -21.8], [8.2, -15.6], [5.4, -10], [-0.4, -9.4], [-0.6, -14.4]] },
  { y: 24.6, flat: 0.5, at: [[5.9, -10.7], [12.1, -16.7], [18.2, -10.9], [12.2, -4.8]] },
  { y: 24.2, flat: 0.2, at: [[14.9, -6.8], [18.1, -9.9], [22.8, -5.2], [19.6, -2.4]] },
  { y: 28.7, edge: 1.2, at: [[-0.8, 20.6], [0.8, 17.8], [3.4, 17], [6.2, 18.4], [7, 21], [5.8, 23.8], [3, 25], [0.4, 23.8]] },
  { y: 30.2, edge: 3, at: [[-19.6, 22], [-12, 20], [-3.4, 21], [-2, 27], [-10, 31], [-18.8, 33.6]] },
  { y: 27.8, edge: 1.4, at: [[-24.6, 8.6], [-17.4, 3], [-13.6, 7.3], [-17.4, 10.8]] },
  { y: 18.6, flat: 0.6, at: [[8, -32.6], [14.6, -39.4], [23.2, -40], [29.4, -34], [25.2, -25.4], [23.6, -17.6], [19.8, -18.2], [9, -27]] },
  { y: 16.8, flat: 0.2, at: [[13.4, -43.6], [16.8, -44], [17.4, -40.8], [15.2, -40.2]] },
];

/** The level places that end at a wall. */
export const STEPS_IN_LAND = LEVELS.flatMap(({ y, at, flat }) => (flat === undefined ? [] : [{ y, at, flat }]));

/** A ring with every side moved out by a distance. */
export function grown(ring: readonly P2[], by: number): P2[] {
  const n = ring.length;
  const turn = Math.sign(ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * z, 0));
  const out = ring.map(([x, z], i) => {
    const [nx, nz] = ring[(i + 1) % n];
    const l = Math.hypot(nx - x, nz - z);
    return [((nz - z) / l) * turn, (-(nx - x) / l) * turn] as const;
  });
  return ring.map(([x, z], i): P2 => {
    const [a, b] = [out[(i + n - 1) % n], out[i]];
    const k = by / Math.max(0.45, 1 + a[0] * b[0] + a[1] * b[1]);
    return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
  });
}

export function distanceTo(ring: readonly P2[], x: number, z: number): number {
  let inside = false;
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j];
    const [bx, bz] = ring[i];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    const dx = bx - ax;
    const dz = bz - az;
    const k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(ax + dx * k - x, az + dz * k - z));
  }
  return inside ? -best : best;
}

/** How far a place is outside the border (negative: inside it). */
export const edgeAt = (x: number, z: number) => distanceTo(BLOCK, x, z);
export const insideBlock = (x: number, z: number, margin = 0) => distanceTo(BLOCK, x, z) < margin;

/** The ground at a place, with its level places cut in. */
export function groundAt(x: number, z: number): number {
  let y = land(x, z);
  if (x < -30 || x > 32 || z < -46 || z > 36) return y;
  for (const level of LEVELS) {
    const d = distanceTo(level.at, x, z);
    // Between the lines of the mesh a step is a slope as wide as they are apart: it lies under the wall and behind it.
    if (level.flat !== undefined) { if (d < level.flat + (y > level.y ? 0.5 : -0.1)) y = level.y; }
    else if (level.edge && d < level.edge) y += (level.y - y) * smooth(1 - clamp(d / level.edge, 0, 1));
  }
  return y;
}

/* ---- the roofs, face by face as the photo shows them ---- */

export type House = {
  id: string;
  /** The height of the eaves. */
  eaves: number;
  /** The edge of the roof, corner by corner. */
  outline: P2[];
  /** Each face as corners in plan with their height over the eaves. */
  faces: P3[][];
  storeys: number;
};

const PITCH = 0.44;

/** A hipped roof with one pitch: each face starts with the two ends of its own eave, and a corner inside the
 *  outline stands as high as its distance from that eave says. */
function hipped(id: string, eaves: number, storeys: number, corners: Record<string, P2>, outline: string, faces: string[]): House {
  const sums = new Map<string, { sum: number; n: number }>();
  const rim = new Set(outline.split(" "));
  for (const face of faces) {
    const names = face.split(" ");
    const [a, b] = [corners[names[0]], corners[names[1]]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const n of names) {
      if (rim.has(n)) continue;
      const p = corners[n];
      const d = Math.abs(((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l);
      const s = sums.get(n) ?? { sum: 0, n: 0 };
      sums.set(n, { sum: s.sum + d, n: s.n + 1 });
    }
  }
  const at = (n: string): P3 => {
    const s = sums.get(n);
    return [corners[n][0], s ? (s.sum / s.n) * PITCH : 0, corners[n][1]];
  };
  return { id, eaves, storeys, outline: outline.split(" ").map((n) => corners[n]), faces: faces.map((f) => f.split(" ").map(at)) };
}

const main = hipped(
  "main", 32.9, 2,
  {
    a: [-5.6, -13.5], b: [1.2, -7], c: [2.9, -8.5], d: [11.8, 0], e: [10.1, 1.9], f: [11.5, 3.3], g: [0.9, 14.2], h: [-0.9, 12.5],
    i: [-5.5, 17], j: [-12.1, 10.5], k: [-7.6, 5.8], l: [-14.9, -1.4], m: [-11.7, -4.6], n: [-13.1, -5.9],
    p: [-5.6, -5.9], q: [-4.25, -4.6], r: [-4.2, -1.45], s: [0.9, 3.4], t: [2.9, 0.1], u: [1.2, 1.85], v: [-5.45, 10.5], w: [-0.95, 5.85],
  },
  "a b c d e f g h i j k l m n",
  ["a b u e f s r q p", "f g s", "g h w k l r s", "l m q r", "m n p q", "n a p", "c d t", "b c t u", "d e u t", "h i v w", "i j v", "j k w v"],
);

const pool = hipped("pool house", 28.1, 1, { a: [12.1, -16.9], b: [18.4, -10.9], c: [12.2, -4.6], d: [5.8, -10.7], o: [12.05, -10.8] }, "a b c d", ["a b o", "b c o", "c d o", "d a o"]);

const garage = hipped(
  "garage", 37.2, 1,
  { a: [-36.6, 31.9], b: [-29.9, 37.8], c: [-33.2, 42.1], d: [-39.9, 36.4], o: [-38.5, 34.6], q: [-31.9, 40.3] },
  "a b c d", ["a b q o", "c d o q", "b c q", "d a o"],
);

/** The second house has many small faces, read off the photo one by one. */
const E = 24.4;
const second: House = {
  id: "second",
  eaves: E,
  storeys: 2,
  outline: [[7.1, -33.1], [13.5, -34.4], [11.9, -35.6], [14.4, -39.9], [21.1, -40.2], [21.6, -38.5], [23.2, -40.7], [29.7, -36], [28.4, -33.9], [30.1, -32.2], [25.5, -25], [24.5, -25], [22.8, -21.8], [25.6, -19.7], [24.2, -17.6], [22.7, -15.9], [19.8, -17.9], [20.4, -19.3], [12.2, -24.8], [13.2, -27], [8.5, -26.5]],
  faces: [
    [[7.1, 0, -33.1], [13.5, 0, -34.4], [10.9, 1.7, -30.4]],
    [[13.5, 0, -34.4], [14.6, 0, -28.2], [10.9, 1.7, -30.4]],
    [[14.6, 0, -28.2], [8.5, 0, -26.5], [10.9, 1.7, -30.4]],
    [[8.5, 0, -26.5], [7.1, 0, -33.1], [10.9, 1.7, -30.4]],
    [[11.9, 0, -35.6], [14.4, 0, -39.9], [21.1, 0, -40.2], [17.8, 2.6, -35.3]],
    [[21.1, 0, -40.2], [21.6, 0.6, -38.5], [20, 2.6, -33.7], [17.8, 2.6, -35.3]],
    [[21.6, 0.6, -38.5], [23.2, 0, -40.7], [29.7, 0, -36], [28.4, 0.6, -33.9], [23.9, 2.6, -30.9], [20, 2.6, -33.7]],
    [[28.4, 0.6, -33.9], [30.1, 0, -32.2], [25.5, 0, -25], [23.9, 2.6, -30.9]],
    [[25.5, 0, -25], [20.4, 0.9, -28], [15.5, 0.6, -31.4], [17.8, 2.6, -35.3], [20, 2.6, -33.7], [23.9, 2.6, -30.9]],
    [[15.5, 0.6, -31.4], [11.9, 0, -35.6], [17.8, 2.6, -35.3]],
    [[13.2, 0, -27], [12.2, 0, -24.8], [20.4, 0, -19.3], [20.4, 1.6, -21.4], [19.9, 2.3, -23.9], [17.3, 2.3, -25.5]],
    [[20.4, 0, -19.3], [19.8, 0, -17.9], [22.7, 0, -15.9], [22.2, 1.1, -18], [22.5, 1.3, -19.6], [20.4, 1.6, -21.4]],
    [[16, 0.4, -30.5], [17.5, 0.4, -32], [21.1, 0.4, -29.5], [20.3, 0.7, -28], [24.5, 0, -25], [22.8, 0, -21.8], [19.9, 2.3, -23.9], [17.3, 2.3, -25.5]],
    [[22.8, 0, -21.8], [25.6, 0, -19.7], [24.2, 0, -17.6], [22.7, 0, -15.9], [22.2, 1.1, -18], [22.5, 1.3, -19.6], [20.4, 1.6, -21.4], [19.9, 2.3, -23.9]],
    [[16, 0.4, -30.5], [17.3, 2.3, -25.5], [13.2, 0, -27]],
  ],
};

export const HOUSES: House[] = [main, pool, second, garage];

/** The corners of a flat face as triangles. */
export function triangles(face: readonly P3[]): [number, number, number][] {
  return triangulate(face.map((p): P2 => [p[0], p[2]]));
}

export type Wall = { a: P2; b: P2; /** Out of the house. */ n: P2; length: number; top: number };

/** The walls stand in from the edge of the roof. */
export function wallsOf(house: House, inset = 0.55): Wall[] {
  const corner = grown(house.outline, -inset);
  const turn = Math.sign(corner.reduce((s, [x, z], i) => s + x * corner[(i + 1) % corner.length][1] - corner[(i + 1) % corner.length][0] * z, 0));
  return corner.map((a, i) => {
    const b = corner[(i + 1) % corner.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { a, b, n: [((b[1] - a[1]) / length) * turn, (-(b[0] - a[0]) / length) * turn], length, top: house.eaves };
  });
}

/** The glass in a wall, as openings along it: tall doors below and smaller windows above. */
export function windowsOf(wall: Wall, storeys: number): { from: number; to: number; low: number; high: number }[] {
  if (wall.length < 2.4) return [];
  const list: { from: number; to: number; low: number; high: number }[] = [];
  const run = (each: number, wide: (pitch: number) => number, low: number, high: number) => {
    const bays = Math.max(1, Math.floor((wall.length - 0.9) / each));
    const pitch = (wall.length - 0.9) / bays;
    for (let i = 0; i < bays; i++) {
      const mid = 0.45 + pitch * (i + 0.5);
      list.push({ from: mid - wide(pitch) / 2, to: mid + wide(pitch) / 2, low: wall.top - low, high: wall.top - high });
    }
  };
  const foot = storeys > 1 ? 5.62 : 2.85;
  run(3.4, (p) => Math.min(2.7, p - 0.8), foot, foot - 2.4);
  if (storeys > 1) run(3.4, (p) => Math.min(1.5, p - 1), 2.2, 0.7);
  return list;
}

/* ---- the garden ---- */

/** Each canopy: its middle, how far it reaches and how high it stands. */
export const TREES: { x: number; z: number; r: number; h: number; squash?: number }[] = [
  { x: -23, z: 15.6, r: 6.1, h: 9.6 }, { x: -22.6, z: 23.6, r: 4.9, h: 8.6 }, { x: -21.4, z: 37, r: 4.4, h: 8 }, { x: -22, z: 45.4, r: 6, h: 10.4 },
  { x: -27.8, z: 31.8, r: 4.3, h: 6 }, { x: -12.2, z: 15.8, r: 5.4, h: 7.6 }, { x: -4, z: 33.6, r: 6.4, h: 10.2 }, { x: -13.4, z: 38, r: 6, h: 9.4 },
  { x: 2.6, z: 29.4, r: 4.6, h: 7.8 }, { x: 10.4, z: 24.6, r: 3.7, h: 5.4 }, { x: 15.6, z: 17.2, r: 3.9, h: 4.6 }, { x: 22, z: 15.4, r: 3.8, h: 5.4 },
  { x: 31, z: 6.6, r: 3.6, h: 3.6 }, { x: 25.4, z: 11.2, r: 2.6, h: 4.2 }, { x: 32.4, z: -21.8, r: 6.6, h: 8.4 }, { x: 44, z: -10.4, r: 6.4, h: 6.8 },
  { x: 37.6, z: -12.6, r: 3.8, h: 4.8 }, { x: 51, z: -5.2, r: 4.4, h: 4.6 }, { x: 12.1, z: -41.2, r: 3.2, h: 6.4, squash: 0.4 }, { x: 24.6, z: -11.6, r: 2.4, h: 2.8 },
  { x: 24.2, z: -14.8, r: 1.9, h: 2.4 }, { x: 28.2, z: -14.4, r: 2, h: 2.4 }, { x: 28.4, z: -7.2, r: 2.8, h: 2 }, { x: -4, z: -15.8, r: 3.2, h: 4.4 },
  { x: 4.6, z: -25.4, r: 2.8, h: 2.6 }, { x: 0.4, z: -21.8, r: 1.7, h: 2.2 }, { x: 12.6, z: -22, r: 3, h: 4 }, { x: 17.4, z: -19.4, r: 1.5, h: 1.9 },
  { x: 24.4, z: -44.6, r: 4.2, h: 3.4 }, { x: 29, z: -41.6, r: 3.2, h: 3 }, { x: 20.4, z: -47.4, r: 2.6, h: 2.4 }, { x: -34.4, z: 22.6, r: 3.6, h: 6.4 },
  { x: 4.6, z: -28.2, r: 1.5, h: 2 }, { x: 6.6, z: -31.6, r: 1.5, h: 2 }, { x: -18.6, z: 0.6, r: 1.8, h: 2.4 }, { x: 25, z: 5.2, r: 1.6, h: 1.4 },
  { x: 17, z: -3, r: 1.2, h: 1.3 }, { x: 19, z: -0.4, r: 1.2, h: 1.3 }, { x: 21.4, z: 1.8, r: 1.2, h: 1.3 }, { x: 38, z: -2.4, r: 2.4, h: 1.6 },
];

/** The tall hedge along the north west side. */
export const HEDGE: { from: P2; to: P2; wide: number; h: number } = { from: [7.4, -37.2], to: [-27.6, 12.4], wide: 1.5, h: 2.9 };

/** The round court, where the drone takes off and lands. */
export const PAD: P3 = [2.2, groundAt(2.2, 20.2), 20.2];
