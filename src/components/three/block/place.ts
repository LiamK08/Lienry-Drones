import { beside } from "../survey/build";
import { smooth } from "../survey/ease";
import type { Place } from "../survey/place";
import type { BlockBuilt } from "./build";
import { SETTLE } from "./dirt";
import { model } from "./model";
import { hitSolid } from "./pick";
import { GLSL } from "./shaders";
import { G0, PHOTO, SUN, TREES, edgeAt } from "./site";
import { APARTMENTS } from "./story";

/** The example apartment block's 3D. */
export const PLACE: Place = {
  story: APARTMENTS,
  cover: PHOTO,
  sun: SUN,
  sunlit: { middle: [-1, G0 + 13, 0], half: 30, far: 90, deep: 180 },
  edgeAt,
  glsl: GLSL,
  grow: [0, 0.1],
  settle: SETTLE,
  beam: 1,
  // A mark on the map; beside the building the drone itself, at its true size.
  marker: (k) => 1 - smooth(k, 0.2, 0.5),
  trees: TREES,
  build: (density, stop) => beside<BlockBuilt>(() => new Worker(new URL("./block.worker.ts", import.meta.url), { type: "module" }), async () => (await import("./build")).build(density), density, stop),
  model: (kit, built) => model(kit, built as BlockBuilt),
  over: hitSolid,
};
