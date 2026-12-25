import { type Built } from "../survey/build";
import { hitsOf } from "../survey/cloud";
import { buildGarden, type Garden } from "../survey/garden";
import { meshOf } from "../survey/land";
import { buildMarks } from "../survey/marks";
import { buildSuburb } from "../survey/suburb";
import { FLIGHT } from "./course";
import { ITEMS, LEAVES } from "./items";
import { MAP } from "./map";
import { HEDGE, SUN, TREES, edgeAt } from "./site";
import { buildBodies, buildCloud, landOf, type Bodies } from "./solids";

/** The example property, with the faces of its houses. */
export type HouseBuilt = Built & { bodies: Bodies };

export function build(density: number): HouseBuilt {
  const land = landOf(density);
  const cloud = buildCloud(land, density);
  const first = (x: number, z: number) => FLIGHT.seenAt(x, z, 0);
  const garden: Garden = buildGarden(land, density, { trees: TREES, hedges: [HEDGE], sun: SUN, seenAt: first });
  return {
    land: { xs: land.xs, zs: land.zs, y: land.y },
    // The rocks and the water show further out than the neighbours do.
    mesh: meshOf(land, first, (x, z, y) => edgeAt(x, z) * (y < 3 ? 0.4 : y < 6 ? 0.7 : 1)),
    cloud, garden, bodies: buildBodies(land), marks: buildMarks(ITEMS, LEAVES), suburb: buildSuburb(MAP, edgeAt), hits: hitsOf(cloud),
  };
}
