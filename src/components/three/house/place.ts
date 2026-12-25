import { beside } from "../survey/build";
import type { Place } from "../survey/place";
import type { HouseBuilt } from "./build";
import { SETTLE } from "./dirt";
import { model } from "./model";
import { hitSolid } from "./pick";
import { GLSL } from "./shaders";
import { PHOTO, SUN, TREES, edgeAt } from "./site";
import { HOUSE } from "./story";

/** The example property's 3D. */
export const PLACE: Place = {
  story: HOUSE,
  cover: PHOTO,
  sun: SUN,
  sunlit: { middle: [0, 26, -4], half: 58, far: 150, deep: 320 },
  edgeAt,
  glsl: GLSL,
  grow: [3.5, 7.3],
  settle: SETTLE,
  beam: 0.2,
  marker: () => 1,
  trees: TREES,
  build: (density, stop) => beside<HouseBuilt>(() => new Worker(new URL("./house.worker.ts", import.meta.url), { type: "module" }), async () => (await import("./build")).build(density), density, stop),
  model: (kit, built) => model(kit, built as HouseBuilt),
  over: hitSolid,
};
