import { heights } from "../survey/land";
import { distanceTo, type P2, type P3 } from "../survey/shapes";
import { GROUND_DM } from "./ground";

/**
 * The example solar farm: an illustration drawn over one aerial photo. Metres throughout, from the middle of the part we
 * chose: x to the east, z to the south, y from a level of our own. The rows stand where the photo has them, to a few
 * centimetres, on the real ground; the frames, the posts and the power unit are our own design.
 */
export const PHOTO = { x0: -74, x1: 72, z0: -62, z1: 60 } as const;
/** How far the land is drawn: past the photo's own edges it runs on as the photo in a mirror, all of it out of focus. */
export const LAND = { x0: -118, x1: 116, z0: -106, z1: 104 } as const;
/** Toward the sun when the photo was taken: the rows' own shadows give it. */
export const SUN: P3 = [0.485, 0.738, -0.468];

/** The border, from the corner in the north west, round by the east. */
export const BLOCK: P2[] = [[-29.4, -40.3], [29, -39.6], [30.2, 31.5], [28.6, 36.6], [24.4, 39.9], [-33.4, 39.1], [-32.7, 33], [-28.6, 31.4]];

const measured = heights(GROUND_DM, PHOTO.x0, PHOTO.z0, 5);
export const groundAt = (x: number, z: number) => measured(x, z) / 10;
export const edgeAt = (x: number, z: number) => distanceTo(BLOCK, x, z);
export const insideBlock = (x: number, z: number, by: number) => edgeAt(x, z) < -by;
/** The level the heights of the flight are counted from: the open grass where the trailer stands. */
export const G0 = 12.7;

/* ---- the rows' own frame ---- */

/** The rows stand a hair off east: u runs along them to the east, v across them to the south. */
const [C, S] = [Math.cos(0.01295), Math.sin(0.01295)];
export const TURN = { cos: C, sin: S } as const;
export const toWorld = (u: number, v: number): P2 => [u * C - v * S, u * S + v * C];
export const toFrame = (x: number, z: number): P2 => [x * C + z * S, -x * S + z * C];

/* ---- the tables ---- */

/** A table is 27 by 2 standard panels, tilted to the north. */
export const TILT = (21 * Math.PI) / 180;
export const PANEL = { wide: 27.31 / 27, long: 1.965 } as const;
export const TABLE = { long: 27.31, up: 3.93, step: 27.55 } as const;
/** How far the low edge of a table stands over the ground. */
export const LIFT = 1.5;
const [COS, SIN] = [Math.cos(TILT), Math.sin(TILT)];

/** Each row by its west end, its low edge and how many tables stand in it, from the north to the south. */
const PLACES: readonly (readonly [u: number, v: number, tables: number])[] = [
  [-28.78, -36.55, 2], [-28.6, -30.1, 2], [-28.45, -23.75, 2], [-28.18, -17.32, 2], [-28.04, -10.9, 2], [-27.8, -4.47, 2],
  [-27.64, 1.91, 2], [-27.36, 8.37, 2], [-27.2, 14.71, 2], [-26.96, 21.16, 2], [-26.96, 27.59, 1], [-30.47, 33.95, 1],
];
export type Table = { row: number; /** Which one of its row, from the west. */ at: number; u: number; v: number; /** The height of its low edge at its west end and at its east end. */ y: readonly [number, number] };
export type Row = { u: number; v: number; long: number; tables: Table[] };
export const ROWS: Row[] = PLACES.map(([u, v, many], row) => ({
  u, v, long: (many - 1) * TABLE.step + TABLE.long,
  tables: Array.from({ length: many }, (_, at): Table => {
    const from = u + at * TABLE.step;
    // It follows the ground along its length, as straight as its beams are.
    const level = (along: number) => groundAt(...toWorld(along, v + (TABLE.up * COS) / 2)) + LIFT;
    const [a, b, c, d] = [0.12, 0.37, 0.63, 0.88].map((k) => level(from + TABLE.long * k));
    const [mean, rise] = [(a + b + c + d) / 4, ((d - a) * 0.38 + (c - b) * 0.13) / (2 * (0.38 ** 2 + 0.13 ** 2))];
    return { row, at, u: from, v, y: [mean - rise / 2, mean + rise / 2] };
  }),
}));
export const TABLES = ROWS.flatMap((r) => r.tables);

/** A place on a table, `along` it and `up` its slope, and `off` its face: in the rows' own frame. */
export const onTable = ({ u, v, y }: Table, along: number, up: number, off = 0): P3 => [u + along, y[0] + ((y[1] - y[0]) * along) / TABLE.long + up * SIN + off * COS, v + up * COS - off * SIN];
/** The same place in the world. */
export function placeOn(table: Table, along: number, up: number, off = 0): P3 {
  const [u, y, v] = onTable(table, along, up, off);
  const [x, z] = toWorld(u, v);
  return [x, y, z];
}
/** How much further south the top of a table is than its foot, and how much higher. */
export const DEEP = TABLE.up * COS;
export const RISE = TABLE.up * SIN;
/** A place along a whole row: its table and how far along that. */
export function inRow(row: number, along: number): { table: Table; along: number } {
  const { tables } = ROWS[row];
  const at = Math.min(tables.length - 1, Math.max(0, Math.floor((along + (TABLE.step - TABLE.long) / 2) / TABLE.step)));
  return { table: tables[at], along: Math.min(TABLE.long, Math.max(0, along - at * TABLE.step)) };
}
/** The outline of a row in the world, seen from above. */
export const ringOf = ({ u, v, long }: Row): P2[] => [toWorld(u, v), toWorld(u + long, v), toWorld(u + long, v + DEEP), toWorld(u, v + DEEP)];

/** How far a place is from the nearest row, seen from above; 0 under one. */
export function offRows(x: number, z: number): number {
  const [u, v] = toFrame(x, z);
  return ROWS.reduce((best, r) => Math.min(best, Math.hypot(Math.max(0, r.u - u, u - r.u - r.long), Math.max(0, r.v - v, v - r.v - DEEP))), Infinity);
}
/** Whether the photo shows a row or a row's shadow there. */
export function painted(x: number, z: number): boolean {
  const [u, v] = toFrame(x, z);
  return ROWS.some((r) => u > r.u - 2.2 && u < r.u + r.long + 0.25 && v > r.v - 0.25 && v < r.v + DEEP + 2.05 && !(u > r.u + r.long - 0.7 && v > r.v + DEEP + 0.3));
}

/* ---- the power unit, and where the trailer stands ---- */

/** The slab the power unit stands on: its middle, the way its length runs, and its size. */
export const POWER = { at: [22.9, 31.9] as P2, way: [Math.SQRT1_2, -Math.SQRT1_2] as P2, long: 8.2, wide: 3.3 } as const;
/** Our trailer for the day: the middle of its axle, the way it is drawn, and where the drone stands beside it. */
export const TRAILER = { at: [12.6, 32.4] as P2, way: [Math.cos(0.32), Math.sin(0.32)] as P2 } as const;
export const HOME: P2 = [11.2, 28.6];
/** A place beside or along the trailer: forward, to its right, in the world. */
export const byTrailer = (along: number, right: number): P2 => [TRAILER.at[0] + TRAILER.way[0] * along - TRAILER.way[1] * right, TRAILER.at[1] + TRAILER.way[1] * along + TRAILER.way[0] * right];
/** The reel on the trailer, where the hose starts. */
export const REEL = { along: -0.95, up: 1.12 } as const;
export const turned = ({ at, way, long, wide }: { at: P2; way: P2; long: number; wide: number }): P2[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): P2 => [at[0] + (way[0] * a * long - way[1] * b * wide) / 2, at[1] + (way[1] * a * long + way[0] * b * wide) / 2]);
