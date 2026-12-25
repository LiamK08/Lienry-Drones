import { clamp } from "./ease";
import { triangulate, type P2 } from "./shapes";

/** What the software finds on the block, in the order it lights up. */
export type Item = {
  id: string;
  name: string;
  /** What the panel and the map say beside the name. */
  detail: string;
  kind: ItemKind;
  /** When it lights up, in the step's own seconds. */
  at: number;
  /** Where its name stands on the map. */
  label: P2;
  /** What the pointer finds out on top of that. */
  more?: string;
  ring?: P2[];
  /** The rest of its shapes, where it has more than one. */
  rings?: P2[][];
};
/** In the order the shader has their colours. */
const KINDS = ["house", "water", "tree", "plant", "road", "near"] as const;
export type ItemKind = (typeof KINDS)[number];
export const ringsOf = (item: Item) => [...(item.ring ? [item.ring] : []), ...(item.rings ?? [])];

export type Marks = { /** x, z, when and its kind, corner by corner. */ patch: Float32Array; /** x, z, x, z, from when, to when and its kind, piece by piece. */ line: Float32Array };

/** How far a place is inside the leaves of any tree. */
export function insideLeaves(trees: readonly { x: number; z: number; r: number }[], x: number, z: number): number {
  let best = -9;
  for (const t of trees) {
    const d = Math.hypot(x - t.x, z - t.z);
    if (d > t.r * 1.2) continue;
    const turn = Math.atan2(z - t.z, x - t.x);
    best = Math.max(best, t.r * (0.95 + 0.055 * Math.sin(turn * 5 + t.x) + 0.04 * Math.sin(turn * 9 + t.z)) - d);
  }
  return best;
}

/** The leaves as one shape on the map: how far a place is inside them, clear of what they hang beside; when they light up there; and the box they lie in. */
export type Leaves = { inside: (x: number, z: number) => number; when: (x: number, z: number) => number; box: [x: number, z: number, wide: number, deep: number] };

/** The lit patch and the outline of every item, flat on the map. */
export function buildMarks(items: readonly Item[], leaves: Leaves): Marks {
  const patch: number[] = [];
  const line: number[] = [];
  for (const item of items) {
    const kind = KINDS.indexOf(item.kind);
    for (const ring of ringsOf(item)) {
      for (const t of triangulate(ring)) for (const i of t) patch.push(...ring[i], item.at, kind);
      const all = ring.reduce((s, p, i) => s + Math.hypot(ring[(i + 1) % ring.length][0] - p[0], ring[(i + 1) % ring.length][1] - p[1]), 0);
      let run = 0;
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        line.push(...p, ...q, item.at + (run / all) * 0.32, item.at + ((run + l) / all) * 0.32, kind);
        run += l;
      });
    }
  }
  // The leaves as one shape: each small square of the block is cut where the leaves end.
  const g = 0.75;
  const [x0, z0, wide, deep] = leaves.box;
  const [nx, nz] = [Math.round(wide / g), Math.round(deep / g)];
  const f = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) f[j * (nx + 1) + i] = leaves.inside(x0 + i * g, z0 + j * g);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const at = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      const v = at.map(([a, b]) => f[b * (nx + 1) + a]);
      if (v.every((n) => n < 0)) continue;
      const inside: P2[] = [];
      const cut: P2[] = [];
      for (let k = 0; k < 4; k++) {
        const [p, q] = [at[k], at[(k + 1) % 4]];
        const [a, b] = [v[k], v[(k + 1) % 4]];
        if (a >= 0) inside.push([x0 + p[0] * g, z0 + p[1] * g]);
        if (a >= 0 !== b >= 0) {
          const s = clamp(a / (a - b));
          const c: P2 = [x0 + (p[0] + (q[0] - p[0]) * s) * g, z0 + (p[1] + (q[1] - p[1]) * s) * g];
          inside.push(c);
          cut.push(c);
        }
      }
      const when = leaves.when(x0 + i * g, z0 + j * g);
      for (let k = 1; k + 1 < inside.length; k++) for (const p of [inside[0], inside[k], inside[k + 1]]) patch.push(...p, when, 2);
      if (cut.length === 2) line.push(...cut[0], ...cut[1], when, when, 2);
    }
  }
  return { patch: new Float32Array(patch), line: new Float32Array(line) };
}

