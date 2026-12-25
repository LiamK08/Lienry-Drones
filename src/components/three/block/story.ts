import { makeBorder } from "../survey/border";
import { blend, type Camera, type Shots } from "../survey/camera";
import { glide, smooth } from "../survey/ease";
import type { Story } from "../survey/place";
import { FLIGHT } from "./course";
import { ITEMS } from "./items";
import { BLOCK, G0 } from "./site";

const FLAT = G0;
const flat = { y: FLAT, pol: 0.0012, az: 0, sx: 0, sy: 0 };
/** From the whole suburb to the building, up beside it as the laps climb, and close in for the clean. */
const wide: Shots = {
  far: { ...flat, x: -120, z: 26, dist: 1560 },
  map: { ...flat, x: -4.6, z: -0.6, dist: 146 },
  model: { x: 1, z: 0.6, y: 22.6, dist: 101, pol: 1.17, az: 1.36, sx: 0, sy: 0 },
  clean: { x: 2.6, z: 0, y: 23.4, dist: 86, pol: 1.22, az: 1.5, sx: 0, sy: 0 },
  report: { x: 1, z: 0.6, y: 22, dist: 128, pol: 1.12, az: 1.62, sx: -0.58, sy: 0 },
};
const tall: Shots = {
  far: { ...flat, x: -60, z: 40, dist: 1420 },
  map: { ...flat, x: -4.6, z: -0.6, dist: 140 },
  model: { x: 1, z: 0.6, y: 22.8, dist: 110, pol: 1.17, az: 1.36, sx: 0, sy: 0 },
  clean: { x: 2, z: 0, y: 23.4, dist: 97, pol: 1.22, az: 1.5, sx: 0, sy: 0 },
  report: { x: 1, z: 0.6, y: 22, dist: 170, pol: 1.12, az: 1.62, sx: 0, sy: 0.62 },
};
const camera: Camera = {
  wide, tall,
  scan(map, shots, s) {
    // One long move: down from the map to the foot of the walls, then up beside them as the laps climb, turning slowly all the way.
    const tilt = glide(s, 0.3, 5);
    const low = { ...shots.model, y: shots.model.y - 5.6, dist: shots.model.dist * 0.9, pol: shots.model.pol - 0.05, az: shots.model.az - 0.2 };
    const near = blend(low, shots.model, glide(s, 2.6, 8.4));
    const at = blend(map, near, tilt);
    at.az += 0.03 * Math.max(0, s - 4.4) * smooth(s, 4.4, 8);
    return { ...at, tilt };
  },
};
const border = makeBorder(BLOCK);

/** The example apartment block: what the window needs of it before its 3D is there. */
export const APARTMENTS: Story = {
  address: "Example apartment block, Sydney",
  photo: "/software/example-apartment-block.webp",
  flat: FLAT,
  camera, border,
  sides: [{ id: "north", from: 0, to: 0 }, { id: "street", from: 1, to: 3 }, { id: "south", from: 4, to: 4 }, { id: "back", from: 5, to: 8 }],
  acres: [6, 18.6],
  items: ITEMS,
  minor: ["lift"],
  flight: FLIGHT,
  dirty: [2.2, 2.9],
  wash: [3.4, 6.65],
  clean(c, panel) {
    const share = Math.round(100 * smooth(c, 0, 1.75));
    panel.say("clean-title", share < 100 ? "Building the 3D map" : "3D map ready");
    panel.track("clean", share / 100);
  },
  pack: {
    close: () => ({ x: 4, z: 0, y: 24, dist: 50, pol: 1.2, az: 1.5 }),
    above: { x: 0, z: 0, y: FLAT, dist: 90, pol: 0.0012, az: 0 },
    lapse: { x: 1, z: 0, y: 23, dist: 90, pol: 1.15, az: 1.5 },
  },
  place: () => import("./place").then((m) => m.PLACE),
};
