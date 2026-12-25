import type { Built } from "../survey/build";
import { hitsOf } from "../survey/cloud";
import { buildGarden } from "../survey/garden";
import { meshOf } from "../survey/land";
import { buildMarks } from "../survey/marks";
import { buildSuburb } from "../survey/suburb";
import { buildShape, meshOfShape, type Mesh3 } from "./building";
import { FLIGHT, foundAt } from "./course";
import { ITEMS, LEAVES } from "./items";
import { MAP } from "./map";
import { G0, HEDGES, SUN, TREES, edgeAt, toWorld } from "./site";
import { buildCloud, buildFaces, landOf, type Faces } from "./solids";
import { sprayOf } from "./spray";

/** The example apartment block, with every face of its building and the picture of its leaves. */
export type BlockBuilt = Built & { solid: Mesh3; faces: Faces; spray: Uint8Array };

export function build(density: number): BlockBuilt {
  const land = landOf(density);
  const shape = buildShape();
  const cloud = buildCloud(land, shape, density);
  const first = (x: number, z: number) => FLIGHT.seenAt(x, z, 0);
  return {
    land: { xs: land.xs, zs: land.zs, y: land.y },
    mesh: meshOf(land, first, edgeAt),
    cloud,
    garden: buildGarden(land, density, { trees: TREES.map((t) => ({ ...t, r: t.r * 0.91, h: t.h * 0.975 })), hedges: HEDGES, sun: SUN, seenAt: (x, z, up) => (up ? foundAt(x, G0 + up, z) : first(x, z)) }),
    marks: buildMarks(ITEMS, LEAVES),
    suburb: buildSuburb(MAP, edgeAt),
    hits: hitsOf(cloud),
    solid: meshOfShape(shape, toWorld, foundAt),
    faces: buildFaces(shape, land, density),
    spray: sprayOf(),
  };
}
