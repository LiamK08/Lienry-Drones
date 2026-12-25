import { makeBorder } from "../survey/border";
import type { Camera, Shots } from "../survey/camera";
import { blend } from "../survey/camera";
import { glide, smooth } from "../survey/ease";
import type { Story } from "../survey/place";
import { clockOf } from "../survey/steps";
import { FLIGHT } from "./course";
import { DIRTY, STRIPS, WASH, washReading } from "./dirt";
import { ITEMS } from "./items";
import { BLOCK } from "./site";

const FLAT = 26.5;
const flat = { y: FLAT, pol: 0.0012, az: 0, sx: 0, sy: 0 };
/** From the whole suburb to the house, over it, close in for the clean and back out for the pack. */
const wide: Shots = {
  far: { ...flat, x: -170, z: 26, dist: 1560 },
  map: { ...flat, x: 6.4, z: 1.2, dist: 242 },
  model: { x: 8.4, z: -9.2, y: 26, dist: 117, pol: 1.02, az: 0.96, sx: 0, sy: 0 },
  clean: { x: -0.6, z: 1.6, y: 30.4, dist: 84, pol: 0.7, az: 0.98, sx: 0, sy: 0 },
  report: { x: 3, z: -3, y: 27, dist: 158, pol: 0.74, az: 1.22, sx: -0.58, sy: 0 },
};
const tall: Shots = {
  far: { ...flat, x: -86, z: 40, dist: 1420 },
  map: { ...flat, x: 7.4, z: 4.4, dist: 262 },
  model: { x: 2.4, z: -3.4, y: 26, dist: 152, pol: 0.95, az: 0.94, sx: 0, sy: 0 },
  clean: { x: -0.6, z: 1.6, y: 30.4, dist: 104, pol: 0.7, az: 0.98, sx: 0, sy: 0 },
  report: { x: 3, z: -3, y: 27, dist: 200, pol: 0.74, az: 1.22, sx: 0, sy: 0.62 },
};
const camera: Camera = {
  wide, tall, narrow: 0.98,
  scan(map, shots, s) {
    const tilt = glide(s, 1.35, 7.6);
    // After it has arrived the view drifts on round the house, picking up as the move runs out.
    const at = blend(map, shots.model, tilt);
    at.az += 0.028 * Math.max(0, s - 6.2) * smooth(s, 6.2, 9);
    at.dist *= 1 - 0.07 * smooth(s, 6.6, 12.6);
    at.y -= 3.2 * smooth(s, 7.6, 11.4);
    return { ...at, tilt };
  },
  clean: (shot, c) => ({ ...shot, az: shot.az + 0.03 * Math.max(0, c) }),
};
const whole = (n: number) => Math.round(n).toLocaleString("en-AU");
const border = makeBorder(BLOCK);

/** The example house: what the window needs of it before its 3D is there. */
export const HOUSE: Story = {
  address: "Example property, Sydney",
  photo: "/software/example-property.webp",
  flat: FLAT,
  clock: clockOf(),
  camera, border,
  sides: [{ id: "street", from: 0, to: 0 }, { id: "south", from: 1, to: 1 }, { id: "water", from: 2, to: border.sides.length - 2 }, { id: "north", from: border.sides.length - 1, to: border.sides.length - 1 }],
  acres: [-10, 26.4],
  items: ITEMS,
  sizes: "sizes on the ground",
  minor: ["garage", "small pool", "hedge"],
  flight: FLIGHT,
  dirty: DIRTY,
  wash: WASH,
  clean(c, { say, track }) {
    const wash = washReading(c);
    say("clean-title", c < DIRTY[0] ? "Building the 3D map" : c < WASH[0] ? "Dirt found on the roof" : c < WASH[1] ? `Cleaning strip ${wash.strip} of ${STRIPS}` : "Clean finished");
    track("clean", wash.share);
    say("cleaned", whole(wash.area));
    say("minutes", whole(wash.minutes));
    say("litres", whole(wash.litres));
    wash.left.forEach((m, i) => say(`dirt-${i}`, `${whole(m)} m²`));
  },
  pack: {
    close: (wideOne) => ({ x: -1.6, z: 2.4, y: 31.2, dist: wideOne ? 52 : 57, pol: 0.68, az: 1 }),
    map: { x: -1.6, z: 1.8, y: FLAT, dist: 74, pol: 0.0012, az: 0 },
    lapse: () => ({ x: -1.4, z: 1.8, y: 30.6, dist: 62, pol: 0.5, az: 0.7 }),
  },
  place: () => import("./place").then((m) => m.PLACE),
};
