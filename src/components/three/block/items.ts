import { insideLeaves, type Item, type Leaves } from "../survey/marks";
import { areaOf, distanceTo, middleOf, type P2 } from "../survey/shapes";
import { DOCK, PANELS, UNITS } from "./roof";
import { FOOT, HEDGES, PLANTERS, TREES, edgeAt, toWorld } from "./site";

const rect = ([u0, u1]: readonly number[], [v0, v1]: readonly number[]): P2[] => ([[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as P2[]).map(([u, v]) => toWorld(u, v));
const metres = (n: number) => `${Math.round(n)} m²`;
const LIFT = rect([-2.7, 4.7], [-2, 3.2]);
const AIR = UNITS.v.flatMap((v) => Array.from({ length: UNITS.count }, (_, i) => rect([UNITS.u + i * UNITS.step, UNITS.u + i * UNITS.step + UNITS.wide], [v, v + UNITS.deep])));
const SOLAR = Array.from({ length: PANELS.rows }, (_, r) => rect([PANELS.u + r * PANELS.step[0], PANELS.u + r * PANELS.step[0] + PANELS.long], [PANELS.v, PANELS.v + PANELS.each * PANELS.step[1]]));
/** The drive, from the street round the lawn to the door and out again. */
export const DRIVE: P2[] = [[13.4, -20.4], [15, -21.4], [15.4, -16.6], [15.2, -11.6], [16.4, -8.8], [16.4, 3.8], [15, 4.6], [12.4, 2.2], [10, 1.4], [8.4, -0.4], [11.4, -3.2], [12.4, -6], [12.6, -9.6], [9.2, -15.2], [8.6, -16.4], [12.6, -17.6]];
/** Its other end, along the south of the block to the street. */
const LOOP: P2[] = [[18, 5.5], [20.2, 5.5], [20.6, 8], [20.6, 14], [21.3, 15], [22.6, 16.3], [22.9, 20], [18.5, 20.2], [16, 21], [14, 21.7], [9, 21.9], [3.6, 21.3], [3.8, 18], [4.4, 16.2], [6.6, 17.6], [9, 18.1], [14.4, 18.4], [16, 17.6], [17.2, 16], [17.7, 14], [17.7, 8]];
/** The buildings beside the border, as the photo has them out of focus. */
const NEAR: P2[][] = [
  [[-21, -30.5], [-12.6, -21.4], [-29.6, -4.6], [-38.6, -13.2]],
  [[-42, -51], [-33.4, -45], [-51.6, -27], [-59.6, -35.4]],
  [[-5, 26.8], [5.4, 26.4], [7.4, 29.6], [20.4, 28.8], [19.8, 37], [14.4, 40.4], [16.6, 47.4], [9.4, 49.4], [0.4, 40.6]],
  [[-43.6, 29.4], [-37.6, 34.8], [-59.4, 54.6], [-66, 48.6]],
];
/** The two hedges the photo has; the low ones along the walls are our own planting. */
const GROWN = HEDGES.slice(0, 2);
const OURS = TREES.slice(0, -PLANTERS.length);

/** What the software finds on the block, in the order it lights up. */
export const ITEMS: Item[] = [
  { id: "roof", name: "Roof", detail: metres(areaOf(FOOT)), kind: "house", at: 0.3, label: toWorld(1, 7.2), ring: FOOT },
  { id: "lift", name: "Lift room", detail: metres(areaOf(LIFT)), kind: "house", at: 0.6, label: middleOf(LIFT), ring: LIFT },
  { id: "air", name: "Air conditioning", detail: `${AIR.length} units`, kind: "plant", at: 0.85, label: toWorld(-9.6, -3.8), rings: AIR },
  { id: "solar", name: "Solar panels", detail: metres(PANELS.rows * PANELS.each * PANELS.long * PANELS.wide), kind: "plant", at: 1.1, label: toWorld(11.4, -2.6), rings: SOLAR },
  { id: "drive", name: "Driveway", detail: metres(areaOf(DRIVE) + areaOf(LOOP)), kind: "road", at: 1.35, label: [14.4, -1], rings: [DRIVE, LOOP] },
  { id: "trees", name: "Trees", detail: String(OURS.length), kind: "tree", at: 1.6, label: [-21.2, 14.2] },
  { id: "hedges", name: "Hedges", detail: `${Math.round(GROWN.reduce((s, h) => s + Math.hypot(h.to[0] - h.from[0], h.to[1] - h.from[1]), 0))} m`, kind: "tree", at: 1.8, label: [6.8, 22] },
  { id: "near", name: "Neighbours", detail: "Left out", kind: "near", at: 1.95, label: middleOf(NEAR[0]), rings: NEAR },
];
export const DOCK_RING = rect(DOCK.u, DOCK.v);

export const LEAVES: Leaves = {
  inside(x, z) {
    let best = insideLeaves(OURS, x, z);
    for (const h of GROWN) {
      const [dx, dz] = [h.to[0] - h.from[0], h.to[1] - h.from[1]];
      const k = Math.min(1, Math.max(0, ((x - h.from[0]) * dx + (z - h.from[1]) * dz) / (dx * dx + dz * dz)));
      best = Math.max(best, h.wide / 2 - Math.hypot(h.from[0] + dx * k - x, h.from[1] + dz * k - z));
    }
    return Math.min(best, -edgeAt(x, z), distanceTo(FOOT, x, z) - 0.2);
  },
  when: (x, z) => ITEMS.find((i) => i.id === "trees")!.at + Math.hypot(x, z) * 0.0085,
  box: [-34, -27, 58.5, 53.25],
};
