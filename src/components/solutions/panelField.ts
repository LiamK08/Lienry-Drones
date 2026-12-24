import { DRONE_AT, hoseAt, reelAt } from "@/components/drawings/kit";

// The hundred panels of /solar's dust drawing (PanelArray): ten rows of ten on flat ground, put into perspective
// here once for the server's svg, the canvas over it and the drone's flight, so all three agree to the pixel.

export type Point = readonly [number, number];

export type FieldSpec = {
  /** The drawing's box, and where the horizon lies in it. */
  w: number;
  h: number;
  horizon: number;
  /** The middle of the array, half its front row's width, and how far under the horizon that row stands. */
  cx: number;
  half: number;
  drop: number;
  /** The front row's distance in row pitches: the smaller, the harder the rows converge. */
  near: number;
  /** A panel's depth in row pitches, its share of its column, how high its lower rail stands on its legs, and how
   *  far its back edge is lifted above that (px, front row). */
  depth: number;
  fill: number;
  raise: number;
  lift: number;
  /** Where the last light stands on the horizon, the trailer beside the array (its foot and scale), and the drone's
   *  rest: on its skids beside the trailer. */
  sun: number;
  trailer: { x: number; y: number; scale: number };
  rest: { x: number; y: number; s: number };
  /** The drone's scale over the front row and over the back one. */
  reach: readonly [number, number];
};

/** A drone standing on the ground: its middle, from where its skids are. */
const stand = (x: number, y: number, s: number) => ({ x, y: Math.round((y - DRONE_AT.feet * s) * 10) / 10, s });

export const WIDE: FieldSpec = {
  w: 1440, h: 580, horizon: 214, cx: 720, half: 652, drop: 350, near: 5.1, depth: 0.5, fill: 0.93, raise: 13, lift: 21, sun: 1080,
  trailer: { x: 1336, y: 372, scale: 0.86 }, rest: stand(1154, 374, 0.84), reach: [1.12, 0.62],
};

export const PHONE: FieldSpec = {
  w: 390, h: 386, horizon: 110, cx: 195, half: 184, drop: 266, near: 5, depth: 0.52, fill: 0.9, raise: 8, lift: 15, sun: 292,
  trailer: { x: 339, y: 187, scale: 0.42 }, rest: stand(262, 188, 0.35), reach: [0.56, 0.34],
};

export const ROWS = 10;
export const COLS = 10;

const round = (n: number) => Math.round(n * 10) / 10;

/** A point on a panel: `u` across it from the left, `v` up it from its lower edge (0 to 1 each). Row 0 is the front. */
export function at(f: FieldSpec, r: number, c: number, u: number, v: number): Point {
  const inset = (1 - f.fill) / 2;
  const x = (c - COLS / 2 + inset + u * f.fill) / (COLS / 2);
  const z = f.near / (f.near + r + v * f.depth);
  // The lift falls off faster than the distance does, so no row ever hides the one behind it: all hundred count.
  return [f.cx + x * f.half * z, f.horizon + (f.drop - f.raise - v * f.lift * z) * z];
}

/** The part of a panel from `u0` to `u1` across and up to `v1`, as a path. */
export function patch(f: FieldSpec, r: number, c: number, u0 = 0, u1 = 1, v1 = 1, v0 = 0) {
  const p = [at(f, r, c, u0, v0), at(f, r, c, u1, v0), at(f, r, c, u1, v1), at(f, r, c, u0, v1)];
  return `M${p.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;
}

/** Every panel some test lets through (or the top of each, from `v0` up), as one path. */
export function panels(f: FieldSpec, test: (r: number, c: number) => boolean = () => true, v0 = 0) {
  let d = "";
  for (let r = ROWS - 1; r >= 0; r--) for (let c = 0; c < COLS; c++) if (test(r, c)) d += patch(f, r, c, 0, 1, 1, v0);
  return d;
}

/** A steady pseudo-random number for a panel, 0 to 1: the same on the server and in the browser. */
export const grain = (r: number, c: number, k = 1) => {
  const n = Math.sin((r + 1) * 12.9898 * k + (c + 1) * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

/** The panels that take dust, in the order they are drawn on. */
export const DUST: readonly (readonly [r: number, c: number])[] = [
  [1, 6],
  [2, 2],
  [4, 7],
  [5, 3],
  [0, 3],
  [3, 5],
  [1, 0],
  [7, 5],
  [2, 8],
];

/**
 * How much of each of those panels is dull for a cited range, as the reader counts it: the range's low end in
 * whole panels, and the rest of the way to its high end in halves (a panel the range may or may not reach).
 */
export function cover(low: number, high: number) {
  return DUST.map((_, i) => (i < low ? 1 : i < high ? 0.5 : 0));
}

/**
 * The hose: straight up off the trailer's reel, over towards the drone, then hanging under it before it joins from
 * below, its belly under where the drone last was (`sag`), so it never hooks back on itself, however near or low the
 * drone flies.
 */
export function hose(f: FieldSpec, { x, y, s }: { x: number; y: number; s: number }, sag?: number) {
  const [hx, hy] = hoseAt({ x, y, scale: s });
  const [rx, ry] = reelAt(f.trailer);
  const far = Math.hypot(hx - rx, hy - ry);
  const up = Math.min(f.h * 0.24, Math.max(14 * s, far * 0.36));
  const under = Math.min(f.h * 0.22, Math.max(10 * s, far * 0.26));
  const belly = (sag ?? hx) + (rx - hx) * 0.22;
  return `M${round(rx)} ${round(ry)}C${round(rx)} ${round(ry - up)} ${round(belly)} ${round(hy + under)} ${round(hx)} ${round(hy)}`;
}
