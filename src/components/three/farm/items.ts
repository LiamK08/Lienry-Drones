import type { Item, Leaves } from "../survey/marks";
import { areaOf, type P2 } from "../survey/shapes";
import { BLOCK, POWER, ROWS, TABLE, ringOf, turned, toWorld } from "./site";

const metres = (n: number) => `${Math.round(n).toLocaleString("en-AU")} m²`;
const LONG = ROWS.filter((r) => r.tables.length > 1);
const SHORT = ROWS.filter((r) => r.tables.length === 1);
/** The panels themselves, as they lie on their slope. */
const glass = (rows: typeof ROWS) => rows.reduce((s, r) => s + r.tables.length * TABLE.long * TABLE.up, 0);

/** The open grass in the south east, where the track comes in: the trailer has room there. */
export const GRASS: P2[] = [toWorld(2.4, 27.3), [15.6, 27.6], [21, 27.4], [18.2, 32.2], [18.4, 38.4], [16.4, 39.4], toWorld(-0.6, 39.2), toWorld(-0.6, 33.2), toWorld(2.4, 32.6)];
/** The access track: in at the corner, up to the power unit. */
const TRACK: P2[] = [[25.7, 28.4], [29.7, 28.6], BLOCK[2], BLOCK[3], [26.2, 38.5], [23.8, 38.4], [25.3, 35.6], [27, 31.6]];
const PITS: P2[][] = [turned({ at: [25.6, 36.7], way: POWER.way, long: 1.3, wide: 0.9 }), turned({ at: [22.8, 37.3], way: POWER.way, long: 1.3, wide: 0.9 })];
/** The trees past the border in the east, and the farm's other rows in the west and the south. */
const TREES: P2[] = [[32.4, -44], [49, -47], [54, -22], [51, 2], [46, 15], [33.4, 12], [32.4, -8]];
const REST: P2[][] = [
  [[-73, -39], [-33, -39], [-32, 28], [-73, 28]],
  [[-33, 43], [14, 43.6], [6, 58], [-33, 58]],
];

/** What the software finds on the farm, in the order it lights up. */
export const ITEMS: Item[] = [
  { id: "long", name: "Long rows", detail: metres(glass(LONG)), kind: "house", at: 0.3, label: toWorld(-1, -14.9), rings: LONG.map(ringOf) },
  { id: "short", name: "Short rows", detail: metres(glass(SHORT)), kind: "house", at: 0.7, label: toWorld(-15, 32.6), rings: SHORT.map(ringOf) },
  { id: "power", name: "Power unit", detail: metres(POWER.long * POWER.wide), kind: "plant", at: 1, label: [22.2, 31.2], ring: turned(POWER) },
  { id: "pits", name: "Cable pits", detail: String(PITS.length), kind: "plant", at: 1.25, label: [22.8, 37.6], rings: PITS },
  { id: "track", name: "Access track", detail: metres(areaOf(TRACK)), kind: "road", at: 1.45, label: [28.2, 33.4], ring: TRACK },
  { id: "grass", name: "Open grass", detail: metres(areaOf(GRASS)), kind: "tree", at: 1.65, label: [8.6, 33.8], ring: GRASS },
  { id: "trees", name: "Trees", detail: "Left out", kind: "near", at: 1.85, label: [42.6, -18], ring: TREES },
  { id: "rest", name: "Other rows", detail: "Left out", kind: "near", at: 2, label: [-52, -6], rings: REST },
];

/** No tree stands inside the border. */
export const LEAVES: Leaves = { inside: () => -9, when: () => 0, box: [0, 0, 0, 0] };
