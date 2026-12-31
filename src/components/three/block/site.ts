import type { Hedge, Tree } from "../survey/garden";
import { heights } from "../survey/land";
import { distanceTo, grown, type P2, type P3 } from "../survey/shapes";
import { GROUND_DM } from "./ground";

/**
 * The example apartment block: an illustration drawn over one aerial photo. Metres throughout, from the middle of the
 * roof: x to the east, z to the south, y from a level of our own. The outline of the roof and the ground are the
 * photo's and the public heights'; the walls, the balconies and everything on the roof are our own design. The photo's
 * own shadows give the sun and the height of the building.
 */
export const PHOTO = { x0: -70, x1: 50, z0: -50, z1: 52 } as const;
/** How far the land is drawn: past the photo's own edges it runs on as the photo in a mirror, all of it out of focus. */
export const LAND = { x0: -110, x1: 92, z0: -92, z1: 94 } as const;
/** Toward the sun when the photo was taken. */
export const SUN: P3 = [0.549, 0.799, -0.247];

/** The border, from the corner beside the street in the north, round by the east. */
export const BLOCK: P2[] = [[6.1, -25.8], [21.4, -19.1], [23.1, 21], [19.4, 21.1], [19.6, 24.5], [-20.5, 19.6], [-22.2, 21.2], [-28.4, 14.4], [-32.5, 9.9]];

/* ---- the building's own frame ---- */

/** The building stands turned: u runs along its long wing toward the street, v across it. */
const [C, S] = [Math.cos(0.74), Math.sin(0.74)];
export const TURN = { cos: C, sin: S } as const;
export const toWorld = (u: number, v: number): P2 => [u * C + v * S, -u * S + v * C];
export const toFrame = (x: number, z: number): P2 => [x * C - z * S, x * S + z * C];

/** The roof as the photo has it: a wing and a stem. In the building's frame, u and v. */
export const OUTLINE: P2[] = [[-14, -6.8], [-2.35, -6.8], [-2.35, -8.1], [1.75, -8.1], [1.75, -6.8], [16.15, -6.8], [16.15, 1.9], [5.45, 1.9], [5.45, 8.3], [6.65, 8.3], [6.65, 14.6], [-5.3, 14.6], [-5.3, 8.4], [-4.3, 8.4], [-4.3, 1.7], [-14, 1.7]];
export const FOOT = OUTLINE.map(([u, v]) => toWorld(u, v));

/** The level the building stands on, its floors and the height of each, the parapet, and the lift room over the roof. */
export const G0 = 11;
export const FLOORS = 8;
export const STOREY = 3;
export const ROOF = G0 + FLOORS * STOREY;
export const PARAPET = 0.95;

/* ---- the ground ---- */

const smooth = (t: number) => t * t * (3 - 2 * t);
const measured = heights(GROUND_DM, PHOTO.x0, PHOTO.z0, 5);
/** The land between the measured heights, level where the building and the path round it stand. */
export function groundAt(x: number, z: number): number {
  const land = measured(x, z) / 10;
  const out = distanceTo(FOOT, x, z);
  const k = smooth(Math.min(1, Math.max(0, (out - 1.6) / 4)));
  return G0 + (land - G0) * k;
}
export const edgeAt = (x: number, z: number) => distanceTo(BLOCK, x, z);
export const insideBlock = (x: number, z: number, by: number) => edgeAt(x, z) < -by;
/** The foot of the walls, a little way out. */
export const beside = (by: number) => grown(FOOT, by);

/* ---- what grows there ---- */

const planter = (u: number, v: number, floor: number, r: number): Tree => {
  const [x, z] = toWorld(u, v);
  return { x, z, r, h: r * 2.1, squash: 1.1, up: floor * STOREY + 0.4, full: true };
};
/** The few planters on the balconies: where they stand and on which floor. */
export const PLANTERS: { u: number; v: number; floor: number; r: number }[] = [
  { u: 15.6, v: 1.35, floor: 3, r: 0.34 }, { u: 15.6, v: 0.55, floor: 3, r: 0.3 }, { u: 10.5, v: 1.4, floor: 5, r: 0.3 }, { u: 6.1, v: 14.05, floor: 2, r: 0.36 }, { u: 6.1, v: 11, floor: 6, r: 0.33 }, { u: -2.95, v: 14.05, floor: 4, r: 0.32 }, { u: 14, v: 1.35, floor: 6, r: 0.36 },
];
/** Low enough to see the lowest floors over, and for the first lap to pass above. */
const low = (t: { x: number; z: number; r: number; h: number }): Tree => {
  const h = t.h * 0.62;
  return { ...t, h, squash: (h - 1.3) / 2 / t.r };
};
export const TREES: Tree[] = [
  low({ x: 6.8, z: -20.9, r: 3.7, h: 9.8 }), low({ x: 1.4, z: -17.4, r: 3.4, h: 9.4 }), low({ x: 11, z: -21.6, r: 2.2, h: 8.5 }), low({ x: -3.4, z: -13.4, r: 2.4, h: 8.4 }),
  low({ x: -10.6, z: -10, r: 2.4, h: 9.2 }), low({ x: -15.8, z: -5.4, r: 3.5, h: 9.8 }), low({ x: -14.2, z: -0.6, r: 1.9, h: 8.2 }), low({ x: -20.6, z: 1.4, r: 3, h: 10 }), low({ x: -25.6, z: 5, r: 2.4, h: 11 }),
  low({ x: -24, z: 9, r: 3.4, h: 13.5 }), low({ x: -25, z: 14.4, r: 3.3, h: 13 }), low({ x: -18.8, z: 13.6, r: 3.6, h: 10.4 }), low({ x: -13.2, z: 16.4, r: 3.4, h: 10 }), low({ x: -20.8, z: 17.2, r: 2.2, h: 9.5 }),
  { x: 17.6, z: -18.9, r: 1.6, h: 3, full: true }, { x: 16.4, z: -13.8, r: 1.6, h: 2.8, full: true }, { x: 7.2, z: 15.6, r: 1.8, h: 2.7, full: true }, { x: 21, z: 8.6, r: 1.2, h: 2.1, full: true }, { x: 21.2, z: 13.4, r: 1.2, h: 2.2, full: true },
  ...PLANTERS.map((p) => planter(p.u, p.v, p.floor, p.r)),
];
const hedge = (a: P2, b: P2, wide: number, h: number): Hedge => ({ from: toWorld(...a), to: toWorld(...b), wide, h, round: true });
export const HEDGES: Hedge[] = [
  hedge([-1.6, 16.5], [7.9, 16.5], 1.9, 1.7),
  { from: [-5, 20.7], to: [18.4, 23.3], wide: 1.3, h: 1.6, round: true },
  hedge([10.4, 3], [16, 3], 0.9, 0.8),
  hedge([17.3, -6.2], [17.3, 1.4], 0.9, 0.8),
];

/* ---- where we stand for the day ---- */

/**
 * Our trailer on the driveway, drawn in from the street: the middle of its axle and the way it is drawn, in the
 * building's own frame. The hose leaves it at the back, and the drone lifts off from the drive behind it.
 */
export const TRAILER = { at: [13.57, 7.66] as P2, way: [0.744, -0.668] as P2 } as const;
export const HOME: P2 = [11.1, 11.5];
/** The level of the ground at a place in the building's frame. */
export const floorAt = (u: number, v: number) => groundAt(...toWorld(u, v));
