import { makeFlight } from "../survey/flight";
import { DOCK } from "./roof";
import { G0, ROOF, STOREY, TREES, groundAt, toWorld } from "./site";

/** Two floors a lap, from the lowest up. */
export const LAPS = 4;
const [px, pz] = toWorld(DOCK.home[0], DOCK.home[1]);
/** The deck of the dock, where the drone stands. */
export const DECK = ROOF + 0.32;

/** Off the dock on the roof, down beside the stem, and up round the building in four laps four metres and more from its walls, well inside the border. */
export const FLIGHT = makeFlight({
  track: ([[12.4, 7.4], [11.6, 13.6], [7.8, 19], [-1.5, 19.6], [-9.2, 16.2], [-10.6, 8.4], [-17.4, 5.2], [-18.1, -3.2], [-15.4, -9.6], [-4.5, -11.9], [7, -10.9], [19.6, -10.8], [21, -3.4], [19.8, 3.6]] as [number, number][]).map(([u, v]) => toWorld(u, v)),
  middle: toWorld(1, 3),
  heights: [5.5, 13, 19.5, 26.5],
  base: G0,
  // Beside the trees the lowest lap goes over them.
  clear: (x, z) => TREES.reduce((h, t) => (t.up || Math.hypot(t.x - x, t.z - z) > t.r + 1.4 ? h : Math.max(h, groundAt(t.x, t.z) - G0 + t.h + 0.9)), 0),
  home: [px, DECK - G0 + 0.42, pz],
  up: [0.45, 1.5],
  out: [0, 1.15],
  fly: [0.95, 7.8],
  down: [7.9, 9.3],
  done: 8.05,
  coming: "Coming home to the dock",
  points: 4_962_300,
  battery: [97, 31],
});

/** When the scan finds a place on the building: on the lap that passes its floors, the lower one a moment before the one over it. */
export function foundAt(x: number, y: number, z: number): number {
  const up = Math.max(0, y - G0);
  const lap = Math.min(LAPS - 1, Math.floor(up / (2 * STOREY)));
  return FLIGHT.seenAt(x, z, lap) + 0.34 * Math.min(1.7, up / (2 * STOREY) - lap);
}
