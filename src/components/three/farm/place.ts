import { beside } from "../survey/build";
import { smooth } from "../survey/ease";
import type { Place } from "../survey/place";
import type { FarmBuilt } from "./build";
import { SETTLE } from "./dirt";
import { model } from "./model";
import { hitSolid } from "./pick";
import { GLSL } from "./shaders";
import { G0, PHOTO, SUN, edgeAt } from "./site";
import { FARM } from "./story";

/** The example solar farm's 3D. */
export const PLACE: Place = {
  story: FARM,
  cover: PHOTO,
  sun: SUN,
  sunlit: { middle: [0, G0, 0], half: 50, far: 90, deep: 180 },
  edgeAt,
  glsl: GLSL,
  grow: [0, 0.1],
  settle: SETTLE,
  beam: 1,
  // The frames of so many panels are thinner than a pixel there.
  fine: 2,
  // A mark on the map; over the rows the drone itself, at its true size.
  marker: (k) => 1 - smooth(k, 0.2, 0.5),
  trees: [],
  build: (density, stop) => beside<FarmBuilt>(() => new Worker(new URL("./farm.worker.ts", import.meta.url), { type: "module" }), async () => (await import("./build")).build(density), density, stop),
  model: (kit, built) => model(kit, built as FarmBuilt),
  over: hitSolid,
};
