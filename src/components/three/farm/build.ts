import type { Built } from "../survey/build";
import { hitsOf } from "../survey/cloud";
import { buildGarden } from "../survey/garden";
import { meshOf } from "../survey/land";
import { buildMarks } from "../survey/marks";
import { meshOf as solidOf, type Mesh3 } from "../survey/patches";
import { buildSuburb } from "../survey/suburb";
import { firstSeen } from "./course";
import { ITEMS, LEAVES } from "./items";
import { MAP } from "./map";
import { buildGlass, buildParts, type Glass } from "./parts";
import { SUN, edgeAt, groundAt } from "./site";
import { buildCloud, landOf } from "./solids";
import { buildTurf, type Turf } from "./turf";

/** The example solar farm, with every face of its tables, its power unit and our trailer, and the grass round them. */
type Footed = { /** The ground under each corner. */ foot: Float32Array };
export type FarmBuilt = Built & { solid: Mesh3 & Footed; glass: Glass & Footed; turf: Turf };
const footed = <T extends { position: Float32Array }>(mesh: T): T & Footed => ({ ...mesh, foot: Float32Array.from({ length: mesh.position.length / 3 }, (_, i) => groundAt(mesh.position[i * 3], mesh.position[i * 3 + 2])) });

export function build(density: number): FarmBuilt {
  const land = landOf(density);
  const parts = buildParts();
  const cloud = buildCloud(land, parts, density);
  return {
    land: { xs: land.xs, zs: land.zs, y: land.y },
    mesh: meshOf(land, firstSeen, edgeAt),
    cloud,
    garden: buildGarden(land, density, { trees: [], hedges: [], sun: SUN, seenAt: firstSeen }),
    marks: buildMarks(ITEMS, LEAVES),
    suburb: buildSuburb(MAP, edgeAt),
    hits: hitsOf(cloud),
    solid: footed(solidOf(parts, (x, z) => [x, z], (x, _, z) => firstSeen(x, z))),
    glass: footed(buildGlass(firstSeen)),
    turf: buildTurf(land, density),
  };
}
