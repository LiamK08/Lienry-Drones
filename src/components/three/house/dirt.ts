import { smooth } from "../survey/ease";
import { triangles, type P2 } from "../survey/shapes";
import { HOUSES } from "./site";

/**
 * The clean of the main house's roof: where the dirt lies, tile by tile, and the strips the drone flies over it.
 * One plan, turned an eighth of a turn as the house stands: u runs toward the garden court, v along each strip.
 */
const S = Math.SQRT1_2;
export const toU = (x: number, z: number) => (x + z) * S;
export const toV = (x: number, z: number) => (z - x) * S;
const back = (u: number, v: number): P2 => [(u - v) * S, (u + v) * S];

const ROOF = HOUSES[0];
const TILES = ROOF.faces.flatMap((face, n) => triangles(face).map((t) => ({ n, at: t.map((i) => face[i]) })));

/** The roof's height at a place, and which of its faces is there. */
export function roofAt(x: number, z: number): { y: number; face: number } | null {
  for (const { n, at: [a, b, c] } of TILES) {
    const det = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
    if (Math.abs(det) < 1e-6) continue;
    const l = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / det;
    const m = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / det;
    if (l < -0.001 || m < -0.001 || l + m > 1.001) continue;
    return { y: ROOF.eaves + a[1] * l + b[1] * m + c[1] * (1 - l - m), face: n };
  }
  return null;
}

/* ---- the dirt ---- */

export const CELLS = 48;
/** The side of a tile in metres, and where the first one lies. */
export const TILE = 0.75;
export const FROM = { u: -16, v: -11 } as const;
/** A roof pitched like this one has more face than plan. */
const SLOPE = 1.0925;

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, y: number): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [smooth(x - i, 0, 1), smooth(y - j, 0, 1)];
  const top = hash(i, j) * (1 - a) + hash(i + 1, j) * a;
  return top * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}

/** The dirt's score, 0 to 100: heavier where the trees hang over the roof and low down by the gutters. */
function score(u: number, v: number): number {
  const [x, z] = back(u, v);
  const at = roofAt(x, z);
  if (!at) return 0;
  const low = 1 - Math.min(1, (at.y - ROOF.eaves) / 2.6);
  const shade = Math.max(0, 1 - Math.hypot(x + 9, z - 10) / 13);
  const n = noise(u * 0.2 + 7, v * 0.2 + 3) * 0.62 + noise(u * 0.52 + 20, v * 0.52 + 11) * 0.38;
  return Math.max(0, Math.min(100, (n - 0.31) * 128 + low * 17 + shade * 40 + (hash(u * 3.1, v * 2.7) - 0.5) * 13));
}

/** Every tile's score, for the shader and the panel alike. */
export const SCORES: Uint8Array = (() => {
  const list = new Uint8Array(CELLS * CELLS);
  const on = new Uint8Array(CELLS * CELLS);
  for (let j = 0; j < CELLS; j++) {
    for (let i = 0; i < CELLS; i++) {
      const [u, v] = [FROM.u + (i + 0.5) * TILE, FROM.v + (j + 0.5) * TILE];
      on[j * CELLS + i] = roofAt(...back(u, v)) ? 1 : 0;
      list[j * CELLS + i] = Math.round(score(u, v) * 2.55);
    }
  }
  // A tile that only its corner puts on the roof is as dirty as the ones beside it.
  for (let j = 1; j + 1 < CELLS; j++) {
    for (let i = 1; i + 1 < CELLS; i++) {
      const k = j * CELLS + i;
      if (on[k]) continue;
      const beside = [k - 1, k + 1, k - CELLS, k + CELLS, k - CELLS - 1, k - CELLS + 1, k + CELLS - 1, k + CELLS + 1].filter((n) => on[n]);
      if (beside.length) list[k] = Math.round(beside.reduce((s, n) => s + list[n], 0) / beside.length);
    }
  }
  return list;
})();

/** The bands the software names, from its own key. */
export const BANDS = [
  { name: "Very dirty", from: 60, ink: "#4a2b15" },
  { name: "Dirty", from: 35, ink: "#b1752f" },
  { name: "A little", from: 15, ink: "#ecc77a" },
  { name: "Clean", from: 0, ink: "#dfe9e7" },
] as const;

/* ---- the strips ---- */

/** The clean's own seconds: the points settle into faces, the clean model stands a moment, the dirt comes up over it, and
 *  the wash runs. */
export const SETTLE: [number, number] = [-0.1, 1.15];
export const DIRTY: [number, number] = [1.5, 2.1];
export const WASH: [number, number] = [2.75, 6.65];
export const STRIPS = 7;
const U0 = Math.min(...ROOF.outline.map(([x, z]) => toU(x, z)));
const U1 = Math.max(...ROOF.outline.map(([x, z]) => toU(x, z)));
export const WIDE = (U1 - U0) / STRIPS;
export const STRIP_FROM = U0;

export type Strip = { u: number; v: [number, number]; t: [number, number] };
/** Each strip from its first end to its last, there and back, with the moments it starts and ends. */
export const ROUTE: Strip[] = (() => {
  const turn = 1.1;
  const list = Array.from({ length: STRIPS }, (_, i) => {
    const u = U0 + (i + 0.5) * WIDE;
    let [a, b] = [Infinity, -Infinity];
    for (const du of [-0.45, -0.2, 0, 0.2, 0.45]) {
      for (let v = -12; v <= 24; v += 0.25) {
        if (!roofAt(...back(u + du * WIDE, v))) continue;
        a = Math.min(a, v);
        b = Math.max(b, v);
      }
    }
    return { u, v: (i % 2 ? [b + 0.4, a - 0.4] : [a - 0.4, b + 0.4]) as [number, number] };
  });
  const long = list.reduce((s, r) => s + Math.abs(r.v[1] - r.v[0]) + turn, -turn);
  const pace = (WASH[1] - WASH[0]) / long;
  let at = WASH[0];
  return list.map((r) => {
    const end = at + Math.abs(r.v[1] - r.v[0]) * pace;
    const strip = { ...r, t: [at, end] as [number, number] };
    at = end + turn * pace;
    return strip;
  });
})();

/** When a place on the roof is washed. */
function washedAt(u: number, v: number): number {
  const r = ROUTE[Math.min(STRIPS - 1, Math.max(0, Math.floor((u - U0) / WIDE)))];
  return r.t[0] + Math.min(1, Math.max(0, (v - r.v[0]) / (r.v[1] - r.v[0]))) * (r.t[1] - r.t[0]);
}

/** Over the roof's plan at a moment of the wash. */
function along(t: number): P2 {
  let i = ROUTE.findIndex((r) => t <= r.t[1]);
  if (i < 0) i = STRIPS - 1;
  const r = ROUTE[i];
  if (t >= r.t[0]) return back(r.u, r.v[0] + (r.v[1] - r.v[0]) * Math.min(1, (t - r.t[0]) / (r.t[1] - r.t[0])));
  if (!i) return back(r.u, r.v[0]);
  const p = ROUTE[i - 1];
  const k = (t - p.t[1]) / (r.t[0] - p.t[1]);
  return back(p.u + (r.u - p.u) * k, p.v[1] + (r.v[0] - p.v[1]) * k);
}
/** The same, with its corners rounded as a drone flies them. */
export function washAt(t: number): P2 {
  let [x, z] = [0, 0];
  for (let i = -3; i <= 3; i++) {
    const p = along(Math.min(WASH[1], Math.max(WASH[0], t + i * 0.016)));
    x += p[0] / 7;
    z += p[1] / 7;
  }
  return [x, z];
}
/** How high the drone holds over the roof, smooth over its ridges. */
export function holdAt(t: number): number {
  let y = 0;
  for (let i = -4; i <= 4; i++) y += (roofAt(...along(Math.min(WASH[1], Math.max(WASH[0], t + i * 0.045))))?.y ?? ROOF.eaves) / 9;
  return y + 2;
}

/* ---- the panel's numbers ---- */

const TICKS = 120;
/** Square metres washed by each moment, all of it and band by band. */
const DONE: Float32Array[] = (() => {
  const list = Array.from({ length: 5 }, () => new Float32Array(TICKS + 1));
  const area = TILE * TILE * SLOPE;
  for (let j = 0; j < CELLS; j++) {
    for (let i = 0; i < CELLS; i++) {
      const [u, v] = [FROM.u + (i + 0.5) * TILE, FROM.v + (j + 0.5) * TILE];
      if (!roofAt(...back(u, v))) continue;
      const s = SCORES[j * CELLS + i] / 2.55;
      const band = BANDS.findIndex((b) => s >= b.from);
      const at = Math.ceil(((washedAt(u, v) - WASH[0]) / (WASH[1] - WASH[0])) * TICKS);
      for (const k of [0, band + 1]) list[k][Math.min(TICKS, Math.max(0, at))] += area;
    }
  }
  for (const sum of list) for (let i = 1; i <= TICKS; i++) sum[i] += sum[i - 1];
  return list;
})();
const readAt = (list: Float32Array, t: number) => {
  const x = Math.min(1, Math.max(0, (t - WASH[0]) / (WASH[1] - WASH[0]))) * TICKS;
  const i = Math.min(TICKS - 1, Math.floor(x));
  return x <= 0 ? 0 : list[i] + (list[i + 1] - list[i]) * (x - i);
};

export const ROOF_AREA = Math.round(DONE[0][TICKS]);
/** Demo figures in the proportions our planner works to: about 0.62 litres and 5.1 seconds a square metre. */
export const LITRES = Math.round(ROOF_AREA * 0.62);
export const MINUTES = Math.round((ROOF_AREA * 5.1) / 60);

export type WashReading = { strip: number; share: number; area: number; minutes: number; litres: number; left: number[] };
export function washReading(t: number): WashReading {
  const area = readAt(DONE[0], t);
  const share = area / DONE[0][TICKS];
  const strip = Math.min(STRIPS, ROUTE.filter((r) => t >= r.t[0]).length);
  return { strip, share, area, minutes: share * MINUTES, litres: share * LITRES, left: [1, 2, 3].map((k) => DONE[k][TICKS] - readAt(DONE[k], t)) };
}
