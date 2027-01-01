import { BAYS_E, BAYS_N, BLOBS, CELL_COUNT, D, FLOORS, FLOOR_H, GLASS_H, H, LANTERN, ROOF_Y, SLAB_H, W, debrisAt, type Face } from "../software/dims";

// The scan story's own geometry, on the software's one demo building (three/software/dims.ts): its
// four faces and roof glazing as panes, when the drone washes each part of each pane, and where the
// pane sits in the finished record. No three.js here, so the maths can be read and tested on its own.

export { BAYS_E, BAYS_N, BLOBS, CELL_COUNT, D, FLOORS, FLOOR_H, GLASS_H, H, LANTERN, ROOF_Y, SLAB_H, W, debrisAt, type Face };

export type Vec3 = [x: number, y: number, z: number];

/** Each face: its left corner on the ground seen from outside, the direction it runs in, its outward normal and its length. */
export const FACES: Record<"N" | "E" | "S" | "W", { origin: Vec3; along: Vec3; normal: Vec3; length: number; bays: number }> = {
  N: { origin: [-W / 2, 0, D / 2], along: [1, 0, 0], normal: [0, 0, 1], length: W, bays: BAYS_N },
  E: { origin: [W / 2, 0, D / 2], along: [0, 0, -1], normal: [1, 0, 0], length: D, bays: BAYS_E },
  S: { origin: [W / 2, 0, -D / 2], along: [-1, 0, 0], normal: [0, 0, -1], length: W, bays: BAYS_N },
  W: { origin: [-W / 2, 0, -D / 2], along: [0, 0, 1], normal: [-1, 0, 0], length: D, bays: BAYS_E },
};

/** Our trailer on the street, off the north-east corner: the middle of it, the way its tow bar points, and the reel the hose leaves from. */
export const TRAILER = { at: [W / 2 + 5.4, 0, D / 2 + 5.6] as Vec3, way: [0.94, -0.34] as const };
export const alongside = (along: number, up: number, right: number): Vec3 => [TRAILER.at[0] + TRAILER.way[0] * along - TRAILER.way[1] * right, up, TRAILER.at[2] + TRAILER.way[1] * along + TRAILER.way[0] * right];
export const REEL: Vec3 = alongside(-1.5, 2, 0);
/** Where the drone stands behind it, before and after its work. */
export const HOME: Vec3 = alongside(-6, 0.7, 0.4);

/** A small seeded generator (Lehmer), so the cloud is the same on every visit. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/**
 * The clean's beat, 0 to 1, in three parts: the top floors are done as the camera flies in; then the
 * drone is followed close to the glass through four passes, two a floor; then the camera pulls back and
 * the rest of the plan clears from the top down.
 */
export const CLEAN = { near: 0.12, far: 0.66, closeFloors: [5, 4] as const, passes: 4 } as const;
const PASS = (CLEAN.far - CLEAN.near) / CLEAN.passes;

/** When the drone reaches a point of a face (u across it and the pass, upper or lower half of the glass), 0 to 1 in the clean's beat; 2 where it is not in the plan. */
export function washTime(face: Face, floor: number, u: number, pass: 0 | 1): number {
  if (face === "N") {
    if (floor > CLEAN.closeFloors[0]) return ((FLOORS - 1 - floor) + (1 - u) * 0.9) * (CLEAN.near / 3);
    const close = CLEAN.closeFloors.indexOf(floor as 5 | 4);
    if (close >= 0) {
      const n = close * 2 + pass;
      // From the east end first, so the last pass ends at the north-east corner.
      return CLEAN.near + (n + (n % 2 ? u : 1 - u)) * PASS;
    }
    return CLEAN.far + 0.02 + ((3 - floor) + (1 - u) * 0.8) * (0.28 / 4);
  }
  if (face === "E") return CLEAN.far - 0.02 + ((FLOORS - 1 - floor) + u * 0.8) * (0.32 / FLOORS);
  if (face === "R") return CLEAN.far + 0.02 + u * 0.06;
  return 2;
}

/** The drone's place through the clean (metres), with how far along the pass it is flying. */
export function washPath(t: number): { at: Vec3; close: boolean; dir: number } {
  const gap = 3.7;
  const y = (floor: number, pass: number) => floor * FLOOR_H + SLAB_H + GLASS_H * (pass ? 0.3 : 0.74);
  const z = D / 2 + gap;
  if (t < CLEAN.near) {
    const k = clamp(t / CLEAN.near);
    return { at: [W / 2 - 0.5 * k, ROOF_Y + 2.4 - (ROOF_Y + 2.4 - y(CLEAN.closeFloors[0], 0)) * k, z + (1 - k) * 2], close: false, dir: -1 };
  }
  if (t < CLEAN.far) {
    const n = Math.min(CLEAN.passes - 1, Math.floor((t - CLEAN.near) / PASS));
    const k = (t - CLEAN.near) / PASS - n;
    const u = n % 2 ? k : 1 - k;
    return { at: [-W / 2 + u * W, y(CLEAN.closeFloors[n >> 1], n % 2), z], close: true, dir: n % 2 ? 1 : -1 };
  }
  // The pull back: down the corner, a little ahead of the glass clearing behind it.
  const k = clamp((t - CLEAN.far) / (1 - CLEAN.far));
  return { at: [W / 2 + 2.6 * Math.min(1, k * 5), y(CLEAN.closeFloors[1], 1) * (1 - k) + 2.4 * k, z + 0.6], close: false, dir: 1 };
}

/** One pane: where it stands on the building, when it is washed and where it sits in the record. */
export type Pane = {
  face: Face;
  floor: number;
  centre: Vec3;
  along: Vec3;
  up: Vec3;
  width: number;
  height: number;
  /** 0 north, 1 east, 2 roof glazing, 3 shopfront; -1 not in the plan. */
  zone: number;
  /** Its left edge and foot on its face, in metres. */
  u0: number;
  v0: number;
  debris: number;
  /** The upper pass at the left and right edge, then the lower pass. */
  wash: [number, number, number, number];
  /** Its cell in the record, in cells from the middle; null when the face is not in the plan. */
  cell: [number, number] | null;
};

/** The record's gaps between its three blocks, in cells. */
export const RECORD = { gap: 1.2, cols: BAYS_N + BAYS_E + LANTERN.cols + 2.4, rows: FLOORS, tall: 1.2 } as const;
const recordX = { N: 0, E: BAYS_N + RECORD.gap, R: BAYS_N + BAYS_E + RECORD.gap * 2 } as const;
/** Each block's middle, in cells from the record's middle: for its caption. */
export const RECORD_BLOCKS = (["N", "E", "R"] as const).map((f) => {
  const cols = f === "N" ? BAYS_N : f === "E" ? BAYS_E : LANTERN.cols;
  const rows = f === "R" ? LANTERN.rows : FLOORS;
  return { face: f, x: recordX[f] - RECORD.cols / 2, y: FLOORS / 2 - rows, cols, rows };
});

export function buildPanes(): Pane[] {
  const out: Pane[] = [];
  for (const id of ["N", "E", "S", "W"] as const) {
    const f = FACES[id];
    const bay = f.length / f.bays;
    for (let floor = 0; floor < FLOORS; floor++) {
      for (let b = 0; b < f.bays; b++) {
        const u = (b + 0.5) * bay;
        const v = floor * FLOOR_H + SLAB_H + GLASS_H / 2;
        const l = b / f.bays;
        const r = (b + 1) / f.bays;
        out.push({
          face: id,
          floor,
          centre: [f.origin[0] + f.along[0] * u - f.normal[0] * 0.06, v, f.origin[2] + f.along[2] * u - f.normal[2] * 0.06],
          along: f.along,
          up: [0, 1, 0],
          width: bay - 0.12,
          height: GLASS_H - 0.08,
          zone: id === "N" ? (floor === 0 ? 3 : 0) : id === "E" ? 1 : -1,
          u0: b * bay,
          v0: floor * FLOOR_H + SLAB_H,
          debris: id === "N" || id === "E" ? debrisAt(id, u, v) : 0,
          wash: [washTime(id, floor, l, 0), washTime(id, floor, r, 0), washTime(id, floor, l, 1), washTime(id, floor, r, 1)],
          cell: id === "N" || id === "E" ? [recordX[id] + b + 0.5 - RECORD.cols / 2, floor + 0.5 - FLOORS / 2] : null,
        });
      }
    }
  }
  const cw = LANTERN.w / LANTERN.cols;
  const cd = LANTERN.d / LANTERN.rows;
  for (let row = 0; row < LANTERN.rows; row++) {
    for (let col = 0; col < LANTERN.cols; col++) {
      const t = washTime("R", FLOORS, (col + 0.5) / LANTERN.cols, 0);
      out.push({
        face: "R",
        floor: FLOORS,
        centre: [LANTERN.x - LANTERN.w / 2 + (col + 0.5) * cw, ROOF_Y + LANTERN.h, LANTERN.z + LANTERN.d / 2 - (row + 0.5) * cd],
        along: [1, 0, 0],
        up: [0, 0, -1],
        width: cw - 0.12,
        height: cd - 0.12,
        zone: 2,
        u0: col * cw,
        v0: row * cd,
        debris: 0,
        wash: [t, t, t, t],
        cell: [recordX.R + col + 0.5 - RECORD.cols / 2, FLOORS / 2 - 0.5 - row],
      });
    }
  }
  return out;
}

/** The planned route drawn on the two faces: two passes a floor, top down, north then east, as flat strips with their place along it. */
export function buildRouteStrips(width = 0.13): { position: Float32Array; along: Float32Array } {
  const pos: number[] = [];
  const s: number[] = [];
  const legs: { a: Vec3; b: Vec3; up: Vec3 }[] = [];
  const push = (id: "N" | "E", floors: number[], fromEnd: boolean) => {
    const f = FACES[id];
    let end = fromEnd;
    let last: Vec3 | null = null;
    for (const floor of floors) {
      for (const k of [0.74, 0.3]) {
        const y = floor * FLOOR_H + SLAB_H + GLASS_H * k;
        const at = (u: number): Vec3 => [f.origin[0] + f.along[0] * u + f.normal[0] * 0.3, y, f.origin[2] + f.along[2] * u + f.normal[2] * 0.3];
        const a = at(end ? f.length - 0.7 : 0.7);
        const b = at(end ? 0.7 : f.length - 0.7);
        if (last) legs.push({ a: last, b: a, up: f.along });
        legs.push({ a, b, up: [0, 1, 0] });
        last = b;
        end = !end;
      }
    }
  };
  push("N", Array.from({ length: FLOORS - 1 }, (_, i) => FLOORS - 1 - i), true);
  push("E", Array.from({ length: FLOORS }, (_, i) => FLOORS - 1 - i), false);
  const len = legs.map(({ a, b }) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const total = len.reduce((x, y) => x + y, 0);
  let run = 0;
  legs.forEach(({ a, b, up }, i) => {
    const s0 = run / total;
    run += len[i];
    const s1 = run / total;
    const w = width / 2;
    const p = (q: Vec3, sign: number): Vec3 => [q[0] + up[0] * w * sign, q[1] + up[1] * w * sign, q[2] + up[2] * w * sign];
    for (const [q, sign, at] of [
      [a, -1, s0],
      [b, -1, s1],
      [b, 1, s1],
      [a, -1, s0],
      [b, 1, s1],
      [a, 1, s0],
    ] as const) {
      pos.push(...p(q, sign));
      s.push(at, total);
    }
  });
  return { position: new Float32Array(pos), along: new Float32Array(s) };
}

/** The model's frame: the slab edges of each floor and the building's corners, as thin flat strips; the second number is how plainly a face shows (the far ones quieter). */
export function buildFrameStrips(width = 0.075): { position: Float32Array; light: Float32Array } {
  const pos: number[] = [];
  const light: number[] = [];
  const quad = (a: Vec3, b: Vec3, side: Vec3, on: number) => {
    const w = width / 2;
    const p = (q: Vec3, k: number): Vec3 => [q[0] + side[0] * w * k, q[1] + side[1] * w * k, q[2] + side[2] * w * k];
    for (const [q, k] of [[a, -1], [b, -1], [b, 1], [a, -1], [b, 1], [a, 1]] as const) {
      pos.push(...p(q, k));
      light.push(on);
    }
  };
  for (const [id, f] of Object.entries(FACES)) {
    const on = id === "N" || id === "E" ? 1 : 0.3;
    const at = (u: number, y: number): Vec3 => [f.origin[0] + f.along[0] * u + f.normal[0] * 0.05, y, f.origin[2] + f.along[2] * u + f.normal[2] * 0.05];
    for (let floor = 0; floor <= FLOORS; floor++) {
      quad(at(0, floor * FLOOR_H), at(f.length, floor * FLOOR_H), [0, 1, 0], on);
      if (floor < FLOORS) quad(at(0, floor * FLOOR_H + SLAB_H), at(f.length, floor * FLOOR_H + SLAB_H), [0, 1, 0], on * 0.7);
    }
    quad(at(0, ROOF_Y + 1.1), at(f.length, ROOF_Y + 1.1), [0, 1, 0], on);
    for (const u of [0, f.length]) quad(at(u, 0), at(u, ROOF_Y + 1.1), f.along, on);
  }
  return { position: new Float32Array(pos), light: new Float32Array(light) };
}
