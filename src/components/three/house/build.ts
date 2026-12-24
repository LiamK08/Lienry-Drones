import { Land, buildBodies, buildCloud, type Bodies, type Cloud } from "./cloud";
import { seenAt } from "./flight";
import { buildMarks, type Marks } from "./items";
import { edgeAt } from "./site";
import { buildSuburb, type Drawn } from "./suburb";

/** Everything the stage draws, as plain lists of numbers: made beside the page, in a worker, and handed over. */
export type Built = {
  land: { xs: number[]; zs: number[]; y: Float32Array };
  mesh: { position: Float32Array; seen: Float32Array; edge: Float32Array; steep: Float32Array; index: Uint32Array };
  cloud: Cloud;
  bodies: Bodies;
  marks: Marks;
  suburb: Drawn;
  /** Some of the points in the order they are seen, for the beams: time, x, ground, z, height. */
  hits: Float32Array;
};

export function build(density: number): Built {
  const land = Land.of(density < 1 ? 0.8 : 0.55);
  const cloud = buildCloud(land, density);
  return { land: { xs: land.xs, zs: land.zs, y: land.y }, mesh: meshOf(land), cloud, bodies: buildBodies(land), marks: buildMarks(), suburb: buildSuburb(), hits: pickHits(cloud) };
}

/** What can be handed over without a copy. */
export const handed = (b: Built): Transferable[] =>
  [b.land.y, ...Object.values(b.mesh), b.cloud.position, b.cloud.info, ...Object.values(b.bodies), ...Object.values(b.marks), ...Object.values(b.suburb), b.hits].map((a) => a.buffer);

function pickHits(cloud: Cloud): Float32Array {
  const list: number[][] = [];
  for (let i = 0; i < cloud.count; i += 41) list.push([cloud.info[i * 4 + 1] + (cloud.info[i * 4 + 3] % 1) * 0.3, cloud.position[i * 3], cloud.position[i * 3 + 1], cloud.position[i * 3 + 2], cloud.info[i * 4]]);
  list.sort((p, q) => p[0] - q[0]);
  return new Float32Array(list.flat());
}

function meshOf(land: Land): Built["mesh"] {
  const [cols, rows] = [land.xs.length, land.zs.length];
  const n = cols * rows;
  const position = new Float32Array(n * 3);
  const seen = new Float32Array(n);
  const edge = new Float32Array(n);
  const steep = new Float32Array(n);
  const index = new Uint32Array((cols - 1) * (rows - 1) * 6);
  let w = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const x = land.xs[i];
      const z = land.zs[j];
      position.set([x, land.y[k], z], k * 3);
      seen[k] = seenAt(x, z, 0);
      // The rocks and the water show further out than the neighbours do.
      edge[k] = edgeAt(x, z) * (land.y[k] < 3 ? 0.4 : land.y[k] < 6 ? 0.7 : 1);
      steep[k] = edge[k] < 1 ? Math.min(1, Math.max(0, (land.steep(x, z) - 0.6) / 0.9)) : 0;
      if (!i || !j) continue;
      // Each square is halved along its more level diagonal, so a step in the ground keeps a clean edge.
      const [a, b, c, d] = [k - cols - 1, k - cols, k - 1, k];
      const level = Math.abs(land.y[a] - land.y[d]) < Math.abs(land.y[b] - land.y[c]);
      index.set(level ? [a, c, d, a, d, b] : [a, c, b, b, c, d], w++ * 6);
    }
  }
  return { position, seen, edge, steep, index };
}
