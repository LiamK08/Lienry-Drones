import { makeBorder } from "../survey/border";
import { blend, type Camera, type Shots } from "../survey/camera";
import { glide, smooth, through } from "../survey/ease";
import type { Story } from "../survey/place";
import { clockOf } from "../survey/steps";
import { FLIGHT } from "./course";
import { AWAY, DIRTY, ROUTE, WASH, washReading } from "./dirt";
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
  clean: { x: 3, z: -22, y: 11.4, dist: 62, pol: 1.17, az: -2.72, sx: 0, sy: 0 },
  report: { x: 0, z: -3, y: 11, dist: 226, pol: 0.94, az: -3.5, sx: -0.56, sy: 0 },
};
const tall: Shots = {
  far: { ...flat, x: -80, z: 30, dist: 1700 },
  map: { ...flat, x: -1, z: -0.4, dist: 206 },
  model: { x: -2, z: -3, y: 11, dist: 190, pol: 0.86, az: -2.36, sx: 0, sy: 0 },
  clean: { x: 1.5, z: -23.5, y: 11.4, dist: 73, pol: 1.14, az: -2.72, sx: 0, sy: 0 },
  report: { x: 0, z: -1, y: 11, dist: 640, pol: 0.94, az: -3.5, sx: 0, sy: 0.745 },
};
/** When the last long row is done, and the drone goes on to the short ones. */
const SHORT = ROUTE[20].t[0];
const FIRST = ROUTE[1].t[1];
/**
 * The clean's own move: low beside the first row while its two strips are washed, then up and back while the others go
 * by, turning with them to the east until the trailer stands in the view for the landing.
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
    const up = through([[FIRST - 0.7, 0], [FIRST + 2.6, 0.72], [SHORT, 1], [AWAY[1] + 0.6, 1]], c);
    const on = through([[2.6, 0], [FIRST, 0.16], [SHORT, 0.86], [AWAY[1] + 1, 1]], c);
    return { ...shot, x: shot.x - 0.5 * up, z: shot.z + 18.5 * up, y: shot.y + 0.6 * up, dist: shot.dist * (1 + 1.38 * up), pol: shot.pol - 0.27 * up, az: shot.az - 0.92 * on };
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
  clock: clockOf({ clean: Math.round((AWAY[1] + 0.35) * 10) / 10, still: 6.5, read: 5.5 }),
  camera, border,
  sides: [{ id: "north", from: 0, to: 0 }, { id: "east", from: 1, to: 3 }, { id: "south", from: 4, to: 4 }, { id: "west", from: 5, to: 7 }],
  acres: [14, 36],
  items: ITEMS,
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
