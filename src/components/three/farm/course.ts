import { smooth } from "../survey/ease";
import { makeFlight } from "../survey/flight";
import type { P2 } from "../survey/shapes";
import { G0, HOME, groundAt } from "./site";

/** Up beside the trailer and round the farm in two laps, well inside the border: a wide one, and a smaller one higher up. */
export const FLIGHT = makeFlight({
  track: [[4, 31.5], [-9, 32.6], [-20, 29], [-24, 18], [-24.4, 2], [-24.2, -14], [-21, -28], [-9, -33.4], [6, -33.6], [19, -30], [23.6, -17], [24, -2], [23.6, 13], [19.4, 25.4]] as P2[],
  middle: [0, -1],
  heights: [10, 16],
  base: G0,
  home: [HOME[0], groundAt(...HOME) - G0 + 0.42, HOME[1]],
  up: [0.2, 1.35],
  out: [0.35, 1.5],
  fly: [0.95, 7.7],
  down: [7.75, 9.2],
  done: 8.0,
  coming: "Coming back to the trailer",
  points: 6_180_400,
  battery: [96, 9],
});

/** How far out of the middle a place is, 1 at the border. */
const outer = (x: number, z: number) => Math.hypot(x / 30, (z + 1) / 40);
/** When the scan finds a place: the first lap has the outside of the farm, the second the middle of it. */
export const seenAt = (x: number, z: number, rnd: () => number): number => FLIGHT.seenAt(x, z, rnd() < 0.22 + 0.7 * smooth(outer(x, z), 0.2, 0.75) ? 0 : 1);
/** The faces under the points: with the first of them. */
export const firstSeen = (x: number, z: number): number => FLIGHT.seenAt(x, z, 0);
