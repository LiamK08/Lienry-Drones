import { makeBorder } from "../survey/border";
import { blend, type Camera, type Shots } from "../survey/camera";
import { glide, smooth, through } from "../survey/ease";
import type { Story } from "../survey/place";
import { clockOf } from "../survey/steps";
import { FLIGHT } from "./course";
import { DIRTY, SIDES, STRIPS, TURNS, WASH, washReading } from "./dirt";
import { drawMap } from "./elevations";
import { ITEMS } from "./items";
import { BLOCK, G0, toWorld } from "./site";

const FLAT = G0;
const flat = { y: FLAT, pol: 0.0012, az: 0, sx: 0, sy: 0 };
/** From the whole suburb to the building, up beside it as the laps climb, and close in for the clean. */
const wide: Shots = {
  far: { ...flat, x: -120, z: 26, dist: 1560 },
  map: { ...flat, x: -4.6, z: -0.6, dist: 146 },
  model: { x: 1, z: 0.6, y: 22.6, dist: 101, pol: 1.17, az: 1.36, sx: 0, sy: 0 },
  clean: { x: 2.6, z: 0, y: 23.4, dist: 86, pol: 1.22, az: 1.5, sx: 0, sy: 0 },
  report: { x: 1, z: 0.6, y: 22, dist: 128, pol: 1.12, az: 1.62 - 2 * Math.PI, sx: -0.58, sy: 0 },
};
const tall: Shots = {
  far: { ...flat, x: -60, z: 40, dist: 1420 },
  map: { ...flat, x: -4.6, z: -0.6, dist: 140 },
  model: { x: 1, z: 0.6, y: 22.8, dist: 119, pol: 1.17, az: 1.36, sx: 0, sy: 0 },
  clean: { x: 2, z: 0, y: 23.4, dist: 105, pol: 1.22, az: 1.5, sx: 0, sy: 0 },
  report: { x: 1, z: 0.6, y: 23, dist: 350, pol: 1.12, az: 1.62 - 2 * Math.PI, sx: 0, sy: 0.77 },
};
/**
 * Once round the building while it is washed. The view all but rests on a side while its strips go down, drifting with
 * them, and turns to the next one as the drone goes round the corner. How far round it has gone, at each side's start and end.
 */
const [NORTH, EAST, SOUTH, WEST] = TURNS;
const ROUND: [number, number][] = [
  [0.4, 0], [SOUTH[0] + 0.1, -0.46], [SOUTH[1] - 0.2, -1], [WEST[0] + 0.25, -1.95], [WEST[1] - 0.2, -2.42],
  [NORTH[0] + 0.25, -3.42], [NORTH[1] - 0.2, -4], [EAST[0] + 0.25, -5], [EAST[1] - 0.1, -5.72], [EAST[1] + 2.2, -6.4],
];
const camera: Camera = {
  wide, tall, narrow: 0.72,
  scan(map, shots, s) {
    // One long move: down from the map to the foot of the walls, then up beside them as the laps climb, turning slowly all the way.
    const tilt = glide(s, 0.3, 5);
    const low = { ...shots.model, y: shots.model.y - 5.6, dist: shots.model.dist * 0.9, pol: shots.model.pol - 0.05, az: shots.model.az - 0.2 };
    const near = blend(low, shots.model, glide(s, 2.6, 8.4));
    const at = blend(map, near, tilt);
    at.az += 0.03 * Math.max(0, s - 4.4) * smooth(s, 4.4, 8);
    return { ...at, tilt };
  },
  clean: (shot, c) => ({ ...shot, az: shot.az + through(ROUND, c) }),
};
const whole = (n: number) => Math.round(n).toLocaleString("en-AU");
/** Hours and minutes, as the panel shows them. */
const clock = (minutes: number) => `${Math.floor(Math.round(minutes) / 60)}:${String(Math.round(minutes) % 60).padStart(2, "0")}`;
const border = makeBorder(BLOCK);

/** The example apartment block: what the window needs of it before its 3D is there. */
export const APARTMENTS: Story = {
  address: "Example apartment block, Sydney",
  photo: "/software/example-apartment-block.webp",
  flat: FLAT,
  // Four sides to wash, one after another.
  clock: clockOf({ clean: 18.4, still: 4.55, read: 5.5 }),
  camera, border,
  sides: [{ id: "north", from: 0, to: 0 }, { id: "street", from: 1, to: 3 }, { id: "south", from: 4, to: 4 }, { id: "back", from: 5, to: 8 }],
  acres: [10.5, 14.4],
  items: ITEMS,
  minor: ["lift", "air", "solar", "hedges"],
  flight: FLIGHT,
  dirty: DIRTY,
  wash: WASH,
  clean(c, { say, track }) {
    const wash = washReading(c);
    const on = c >= WASH[0] && c < WASH[1];
    const found = c >= DIRTY[0] + 0.25;
    say("clean-title", c < DIRTY[0] ? "Building the 3D map" : c < WASH[0] ? "Dirt found on every side" : on ? `Cleaning the ${SIDES[wash.side].toLowerCase()} side` : "Clean finished");
    track("clean", wash.share);
    say("strip", on ? `Strip ${wash.strip} of ${STRIPS}` : c < WASH[0] ? found ? `${STRIPS} strips planned` : "Then the dirt, and the strips" : `${STRIPS} strips washed`);
    say("cleaned", whole(wash.area));
    say("minutes", clock(wash.minutes));
    say("litres", whole(wash.litres));
    wash.left.forEach((m, i) => say(`dirt-${i}`, found ? `${whole(m)} m²` : "Not mapped yet"));
    wash.floors.forEach((floors, side) => {
      floors.forEach((share, k) => track(`floor-${side}-${k}`, share));
      say(`side-${side}`, `${Math.floor(floors.reduce((s, x) => s + (x > 0.995 ? 1 : 0), 0))} of ${floors.length}`);
    });
  },
  pack: {
    // Square on to the sunny wall between the two wings.
    close: () => { const [x, z] = toWorld(5.45, 5.7); return { x, z, y: 16.6, dist: 20, pol: 1.5, az: 2.16 }; },
    map: drawMap,
    lapse: (share) => ({ x: 1, z: 0, y: 23, dist: 90, pol: 1.15, az: 1.4 + through(ROUND, WASH[0] + (WASH[1] - WASH[0]) * share) }),
  },
  place: () => import("./place").then((m) => m.PLACE),
};
