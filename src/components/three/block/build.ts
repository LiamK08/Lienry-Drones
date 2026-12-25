import type { Built } from "../survey/build";
import { hitsOf } from "../survey/cloud";
import { buildGarden } from "../survey/garden";
import { meshOf } from "../survey/land";
import { buildMarks } from "../survey/marks";
import { meshOf as solidOf, type Mesh3 } from "../survey/patches";
import { sprayOf } from "../survey/spray";
import { buildSuburb } from "../survey/suburb";
import { buildShape } from "./building";
import { FLIGHT, foundAt } from "./course";
import { ITEMS, LEAVES } from "./items";
import { MAP } from "./map";
import { FLOORS, G0, HEDGES, STOREY, SUN, TREES, edgeAt, toWorld } from "./site";
import { buildCloud, buildFaces, landOf, type Faces } from "./solids";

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
    solid: solidOf(shape.patches, toWorld, (x, y, z, { floor }) => {
      // A face belongs to its own floor, to the last centimetre.
      const low = G0 + floor * STOREY + 0.01;
      return foundAt(x, Math.max(low, floor < FLOORS ? Math.min(y, low + STOREY - 0.02) : y), z);
    }),
    faces: buildFaces(shape, land, density),
    spray: sprayOf(),
  };
}
