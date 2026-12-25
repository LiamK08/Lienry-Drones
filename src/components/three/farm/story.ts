import { makeBorder } from "../survey/border";
import { blend, type Camera, type Shots } from "../survey/camera";
import { clamp, glide, smooth, through } from "../survey/ease";
import type { Story } from "../survey/place";
import type { P2 } from "../survey/shapes";
import { clockOf } from "../survey/steps";
import { FLIGHT } from "./course";
import { AWAY, DIRTY, ROUTE, WASH, flightAt, washReading } from "./dirt";
import { ITEMS } from "./items";
import { drawRows } from "./rows";
import { BLOCK, G0, ROWS } from "./site";

const FLAT = G0;
const flat = { y: FLAT, pol: 0.0012, az: 0, sx: 0, sy: 0 };
/** From the country round it to the farm, round by the west to the face of its rows, and down beside the first of them for the clean. */
const wide: Shots = {
  far: { ...flat, x: -150, z: 20, dist: 1900 },
  map: { ...flat, x: 0.4, z: -0.4, dist: 214 },
  model: { x: -2.5, z: -4, y: 11, dist: 172, pol: 0.98, az: -2.36, sx: 0, sy: 0 },
  clean: { x: 0, z: -23, y: 11.4, dist: 66, pol: 1.15, az: -2.76, sx: 0, sy: 0 },
  report: { x: 0, z: -3, y: 11, dist: 292, pol: 0.94, az: -3.5, sx: -0.57, sy: 0 },
};
const tall: Shots = {
  far: { ...flat, x: -80, z: 30, dist: 1700 },
  map: { ...flat, x: -1, z: -0.4, dist: 206 },
  model: { x: -2, z: -3, y: 11, dist: 262, pol: 0.84, az: -2.36, sx: 0, sy: 0 },
  clean: { x: 0, z: -24, y: 11.4, dist: 78, pol: 1.12, az: -2.76, sx: 0, sy: 0 },
  report: { x: 0, z: -1, y: 11, dist: 800, pol: 0.94, az: -3.5, sx: 0, sy: 0.745 },
};
/** The end of the first row's second strip, and when the drone goes on from the last long row to the short ones. */
const FIRST = ROUTE[1].t[1];
const SHORT = ROUTE[20].t[0];
/** Where the drone is up to the end of the first row, softly: the camera has its own weight. */
const followed = (c: number): P2 => {
  let [u, v] = [0, 0];
  for (let i = -6; i <= 6; i++) {
    const at = flightAt(clamp(c + i * 0.07, AWAY[0], FIRST));
    u += (at.u * (7 - Math.abs(i))) / 49;
    v += (at.v * (7 - Math.abs(i))) / 49;
  }
  return [u, v];
};
/**
 * The clean's own move: over the whole farm while its dirt comes up, down to the trailer as the drone lifts off beside it,
 * with the drone round the open end and along the first row, then up and back while the others go by, turning with them to
 * the east until the trailer stands in the view for the landing.
 */
const camera: Camera = {
  wide, tall, narrow: 0.72,
  scan(map, shots, s) {
    // One long move: down from the map, round by the west to where the panels face, and slowly on.
    const tilt = glide(s, 0.3, 5.2);
    const low = { ...shots.model, dist: shots.model.dist * 0.86, pol: shots.model.pol + 0.08, az: shots.model.az + 0.34 };
    const near = blend(low, shots.model, glide(s, 3, 8.6));
    const at = blend(map, near, tilt);
    at.az -= 0.03 * Math.max(0, s - 4.6) * smooth(s, 4.6, 8);
    return { ...at, tilt };
  },
  clean(shot, c) {
    // A tall view shows less of a row, so it goes further with the drone.
    const slim = shot.z === tall.clean.z;
    // Over the farm, then beside the trailer, then with the drone, then up and back.
    const over = through([[1.5, 1], [AWAY[0] + 0.35, 0], [WASH[0], 0]], c);
    const row = smooth(c, AWAY[0] + 0.5, WASH[0] + 0.2);
    const up = through([[FIRST - 0.5, 0], [FIRST + 2.4, 0.72], [SHORT, 1], [AWAY[1] + 0.6, 1]], c);
    const on = through([[WASH[0], 0], [FIRST, 0.1], [SHORT, 0.86], [AWAY[1] + 1, 1]], c);
    const [u, v] = followed(c);
    const by = 1 - smooth(c, FIRST, FIRST + 1.8);
    const near = { x: (slim ? 0.74 : 0.5) * (u + 1.4) + 4 * (1 - row), z: v + (slim ? 13.5 : 14.5) * row - 2 * (1 - row) };
    return {
      ...shot,
      x: near.x * by * (1 - over) + (shot.x - 2) * over + (shot.x - 0.5) * (1 - by),
      z: near.z * (1 - over) + (shot.z + 20) * over + 19.5 * up,
      y: shot.y + 0.6 * (up + over),
      dist: shot.dist * (1 + (slim ? 1.3 : 1.45) * over - 0.1 * (1 - row) * (1 - over) + (slim ? 1.42 : 1.25) * up),
      pol: shot.pol - 0.27 * over - 0.2 * (1 - row) * (1 - over) - 0.25 * up,
      az: shot.az + 0.1 * over - 0.88 * on,
    };
  },
};
const whole = (n: number) => Math.round(n).toLocaleString("en-AU");
/** Hours and minutes, as the panel shows them. */
const clock = (minutes: number) => `${Math.floor(Math.round(minutes) / 60)}:${String(Math.round(minutes) % 60).padStart(2, "0")}`;
const border = makeBorder(BLOCK);
const MANY = ROWS.length;

/** The example solar farm: what the window needs of it before its 3D is there. */
export const FARM: Story = {
  address: "Example solar farm, NSW",
  photo: "/software/example-solar-farm.webp",
  flat: FLAT,
  clock: clockOf({ clean: Math.round((AWAY[1] + 0.35) * 10) / 10, still: 8.5, read: 5.5 }),
  camera, border,
  sides: [{ id: "north", from: 0, to: 0 }, { id: "east", from: 1, to: 3 }, { id: "south", from: 4, to: 4 }, { id: "west", from: 5, to: 7 }],
  acres: [14, 36],
  items: ITEMS,
  sizes: "rows by panel area",
  minor: ["pits", "track", "short", "power"],
  flight: FLIGHT,
  dirty: DIRTY,
  wash: WASH,
  clean(c, { say, track }) {
    const wash = washReading(c);
    const on = c >= WASH[0] && c < WASH[1];
    const found = c >= DIRTY[0] + 0.25;
    say("clean-title", c < DIRTY[0] ? "Building the 3D map" : c < WASH[0] ? "Dirt found on every row" : on ? `Cleaning row ${wash.row + 1}` : "Clean finished");
    track("clean", wash.share);
    say("strip", on ? `Row ${wash.row + 1} of ${MANY}` : c < WASH[0] ? found ? `${MANY} rows planned` : "Then the dirt, and the route" : `${MANY} rows washed`);
    say("cleaned", whole(wash.area));
    say("minutes", clock(wash.minutes));
    say("litres", whole(wash.litres));
    wash.left.forEach((m, i) => say(`dirt-${i}`, found ? `${whole(m)} m²` : "Not mapped yet"));
    wash.rows.forEach((share, row) => track(`row-${row}`, share));
  },
  pack: {
    // Beside a row in the middle, where the dust is mixed.
    close: () => ({ x: -9, z: -29, y: 11.9, dist: 17, pol: 1.12, az: -2.72 }),
    map: drawRows,
    lapse: (share) => ({ x: 0, z: -1, y: 11, dist: 118, pol: 0.86, az: -2.5 - 0.8 * share }),
  },
  place: () => import("./place").then((m) => m.PLACE),
};
