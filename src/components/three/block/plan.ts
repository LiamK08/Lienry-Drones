import { FLOORS, OUTLINE } from "./site";
import type { P2 } from "../survey/shapes";

/** One floor of the building: its walls, what is cut into them, and its balconies. In the building's frame, u and v. */

/** The way a wall looks: v less, u more, v more, u less. The panel calls them north, east, south and west. */
export type Side = 0 | 1 | 2 | 3;
/** `from`, `to`: along the wall's own axis (u or v). `sill` and `head`: over the floor. `panes`: how many it is divided into. */
export type Opening = { from: number; to: number; sill: number; head: number; panes: number; kind: "window" | "door" | "stair" | "lobby" };
/** From a corner to the next, clockwise as seen from above. `in`: it stands inside a balcony. */
export type Wall = { a: P2; b: P2; side: Side; in: boolean; open: Opening[] };
/** A balcony cut into the outline. `open`: the sides it is open on, each with its rail. */
export type Balcony = { u: [number, number]; v: [number, number]; open: [P2, P2, Side][] };

const w = (from: number, to: number, sill = 0.9, panes = Math.max(1, Math.round((to - from) / 0.95))): Opening => ({ from, to, sill, head: 2.52, panes, kind: "window" });
const door = (from: number, to: number): Opening => ({ from, to, sill: 0.06, head: 2.52, panes: Math.max(2, Math.round((to - from) / 1.05)), kind: "door" });
const stair = (from: number, to: number): Opening => ({ from, to, sill: 0, head: 2.72, panes: 2, kind: "stair" });

/** Each corner of a floor, with the wall that runs on from it. */
const RING: [P2, inside: boolean, open: Opening[]][] = [
  [[-14, -6.8], false, []],
  [[-12.6, -6.8], true, []],
  [[-12.6, -5], true, [door(-12.2, -9.2)]],
  [[-8.8, -5], true, []],
  [[-8.8, -6.8], false, [w(-7.9, -6.2), w(-4.9, -3.4)]],
  [[-2.35, -6.8], false, []],
  [[-2.35, -8.1], false, [stair(-0.95, 0.35)]],
  [[1.75, -8.1], false, []],
  [[1.75, -6.8], false, [w(2.9, 4.5), w(6.1, 8.2, 0.5)]],
  [[9.5, -6.8], true, []],
  [[9.5, -5], true, [door(9.9, 13.1)]],
  [[13.5, -5], true, []],
  [[13.5, -6.8], false, [w(14.3, 15.4)]],
  [[16.15, -6.8], false, [w(-5.75, -3.35, 0.5)]],
  [[16.15, -2.3], true, []],
  [[13.4, -2.3], true, [door(-1.95, 1.35)]],
  [[13.4, 1.9], false, [w(11.65, 12.75)]],
  [[11, 1.9], true, []],
  [[11, 0], true, [door(7.55, 10.65)]],
  [[7.2, 0], true, []],
  [[7.2, 1.9], false, []],
  [[5.45, 1.9], false, [stair(2.45, 4.55), w(5.7, 7.5)]],
  [[5.45, 8.3], false, []],
  [[6.65, 8.3], false, [w(8.75, 9.75)]],
  [[6.65, 10.2], true, []],
  [[4, 10.2], true, [door(10.65, 14.1)]],
  [[4, 14.6], false, [w(1.35, 3.1), w(-1.6, 0.2)]],
  [[-2.4, 14.6], true, [door(11.3, 14.1)]],
  [[-2.4, 10.9], true, [w(-4.6, -3.1)]],
  [[-5.3, 10.9], false, [w(9.05, 10.15)]],
  [[-5.3, 8.4], false, []],
  [[-4.3, 8.4], false, [w(5.6, 7.2), w(2.8, 4.3)]],
  [[-4.3, 1.7], false, [w(-6.3, -5), w(-8.9, -7.2)]],
  [[-9.6, 1.7], true, [door(-0.25, 1.35)]],
  [[-9.6, -0.6], true, [door(-13.5, -10.2)]],
  [[-14, -0.6], false, [w(-2.9, -1.5), w(-5.7, -4.1)]],
];

export const WALLS: Wall[] = RING.map(([a, inside, open], i) => {
  const b = RING[(i + 1) % RING.length][0];
  const side: Side = b[0] > a[0] ? 0 : b[1] > a[1] ? 1 : b[0] < a[0] ? 2 : 3;
  return { a, b, side, in: inside, open };
});
/** The ground floor: the lobby's glass where the stair is, and higher sills in the walls beside the path. */
export const GROUND: Wall[] = WALLS.map((wall) => ({
  ...wall,
  open: wall.open.map((o) => (o.kind === "stair" && wall.side === 1 ? { from: 2.25, to: 5.05, sill: 0, head: 2.62, panes: 3, kind: "lobby" as const } : o.kind === "window" ? { ...o, sill: 1.3 } : o)),
}));

export const BALCONIES: Balcony[] = [
  { u: [-12.6, -8.8], v: [-6.8, -5], open: [[[-12.6, -6.8], [-8.8, -6.8], 0]] },
  { u: [9.5, 13.5], v: [-6.8, -5], open: [[[9.5, -6.8], [13.5, -6.8], 0]] },
  { u: [13.4, 16.15], v: [-2.3, 1.9], open: [[[16.15, -2.3], [16.15, 1.9], 1], [[16.15, 1.9], [13.4, 1.9], 2]] },
  { u: [7.2, 11], v: [0, 1.9], open: [[[11, 1.9], [7.2, 1.9], 2]] },
  { u: [4, 6.65], v: [10.2, 14.6], open: [[[6.65, 10.2], [6.65, 14.6], 1], [[6.65, 14.6], [4, 14.6], 2]] },
  { u: [-5.3, -2.4], v: [10.9, 14.6], open: [[[-2.4, 14.6], [-5.3, 14.6], 2], [[-5.3, 14.6], [-5.3, 10.9], 3]] },
  { u: [-14, -9.6], v: [-0.6, 1.7], open: [[[-9.6, 1.7], [-14, 1.7], 2], [[-14, 1.7], [-14, -0.6], 3]] },
];

/** Cells of the plan between every corner's lines, so a floor or a roof can be laid without a seam. */
export function cells(inside: (u: number, v: number) => boolean, more: { u?: number[]; v?: number[] } = {}): { u: [number, number]; v: [number, number] }[] {
  const lines = (list: number[]) => [...new Set(list)].sort((p, q) => p - q);
  const us = lines([...OUTLINE.map((p) => p[0]), ...(more.u ?? [])]);
  const vs = lines([...OUTLINE.map((p) => p[1]), ...(more.v ?? [])]);
  return us.slice(1).flatMap((u, i) => vs.slice(1).flatMap((v, j) => (inside((us[i] + u) / 2, (vs[j] + v) / 2) ? [{ u: [us[i], u] as [number, number], v: [vs[j], v] as [number, number] }] : [])));
}
export const floorOf = (y: number, base: number, storey: number) => Math.max(0, Math.min(FLOORS - 1, Math.floor((y - base) / storey)));
