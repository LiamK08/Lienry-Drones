import { clamp } from "./ease";
import { HEDGE, HOUSES, TREES, distanceTo, edgeAt, insideBlock, type P2 } from "./site";
import { triangulate } from "./shapes";

/** What the software finds on the block, in the order it lights up. */
export type Item = {
  id: string;
  name: string;
  /** What the panel and the map say beside the name. */
  detail: string;
  kind: "house" | "water" | "tree";
  /** When it lights up, in the step's own seconds. */
  at: number;
  /** Where its name stands on the map. */
  label: P2;
  /** What the pointer finds out on top of that. */
  more?: string;
  ring?: P2[];
};

export const POOLS: { id: string; y: number; ring: P2[] }[] = [
  { id: "pool", y: 23.4, ring: [[0, -18.95], [3.4, -22.5], [4.7, -20.9], [5.7, -18.9], [6.5, -16.8], [7.1, -14.9], [6.6, -14.3], [5, -15], [2.2, -17.4]] },
  { id: "small pool", y: 16.8, ring: [[13.5, -42.7], [15.8, -43.6], [16.9, -43.9], [17.1, -40.6], [15.3, -40.2], [14.7, -41.4]] },
];

const areaOf = (ring: readonly P2[]) => Math.abs(ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0) / 2);
const metres = (n: number) => `${Math.round(n)} m²`;
const middle = (ring: readonly P2[]): P2 => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
const house = (i: number) => HOUSES[i].outline;
/** The trees that stand on the block. */
const OURS = TREES.filter((t) => insideBlock(t.x, t.z, 0));
const HEDGE_LONG = Math.hypot(HEDGE.to[0] - HEDGE.from[0], HEDGE.to[1] - HEDGE.from[1]);

export const ITEMS: Item[] = [
  { id: "main", name: "Main house", detail: metres(areaOf(house(0))), kind: "house", at: 0.15, more: "slate roof, two storeys", label: [-1.5, 1.5], ring: house(0) },
  { id: "second", name: "Second house", detail: metres(areaOf(house(2))), kind: "house", at: 0.5, more: "slate roof, two storeys", label: [19.4, -29.6], ring: house(2) },
  { id: "pool house", name: "Pool house", detail: metres(areaOf(house(1))), kind: "house", at: 0.76, more: "slate roof, one storey", label: middle(house(1)), ring: house(1) },
  { id: "garage", name: "Garage", detail: metres(areaOf(house(3))), kind: "house", at: 0.98, more: "one storey", label: middle(house(3)), ring: house(3) },
  { id: "pool", name: "Pool", detail: metres(areaOf(POOLS[0].ring)), kind: "water", at: 1.18, label: [1.3, -20], ring: POOLS[0].ring },
  { id: "small pool", name: "Small pool", detail: metres(areaOf(POOLS[1].ring)), kind: "water", at: 1.34, label: [14.3, -42.3], ring: POOLS[1].ring },
  { id: "trees", name: "Trees", detail: String(OURS.length), kind: "tree", at: 1.5, label: [-3.2, 36.4] },
  { id: "hedge", name: "Hedge", detail: `${Math.round(HEDGE_LONG)} m`, kind: "tree", at: 1.9, label: [-16.6, -3.6], ring: hedgeRing() },
];

function hedgeRing(): P2[] {
  const [a, b] = [HEDGE.from, HEDGE.to];
  const [dx, dz] = [((b[0] - a[0]) / HEDGE_LONG) * HEDGE.wide * 0.62, ((b[1] - a[1]) / HEDGE_LONG) * HEDGE.wide * 0.62];
  return [[a[0] - dz, a[1] + dx], [b[0] - dz, b[1] + dx], [b[0] + dz, b[1] - dx], [a[0] + dz, a[1] - dx]];
}

/** The trees light up one after another, the nearest to the main house first. */
const treeTime = (x: number, z: number) => ITEMS[6].at + Math.hypot(x, z - 6) * 0.0085;

/** How far a place is inside the leaves of any tree, clear of the roofs and of the border. */
function canopy(x: number, z: number): number {
  let best = -9;
  for (const t of OURS) {
    const d = Math.hypot(x - t.x, z - t.z);
    if (d > t.r * 1.2) continue;
    const turn = Math.atan2(z - t.z, x - t.x);
    best = Math.max(best, t.r * (0.95 + 0.055 * Math.sin(turn * 5 + t.x) + 0.04 * Math.sin(turn * 9 + t.z)) - d);
  }
  if (best < -1) return best;
  best = Math.min(best, -edgeAt(x, z));
  for (const h of HOUSES) best = Math.min(best, distanceTo(h.outline, x, z) - 0.1);
  for (const p of POOLS) best = Math.min(best, distanceTo(p.ring, x, z) - 0.3);
  return best;
}

export type Marks = { /** x, z, when and its kind, corner by corner. */ patch: Float32Array; /** x, z, x, z, from when, to when and its kind, piece by piece. */ line: Float32Array };

/** The lit patch and the outline of every item, flat on the map. */
export function buildMarks(): Marks {
  const patch: number[] = [];
  const line: number[] = [];
  const kinds = { house: 0, water: 1, tree: 2 } as const;
  for (const item of ITEMS) {
    if (!item.ring) continue;
    const kind = kinds[item.kind];
    const { ring } = item;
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
  // The leaves as one shape: each small square of the block is cut where the leaves end.
  const g = 0.75;
  const [x0, z0, nx, nz] = [-46, -52, 142, 146];
  const f = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) f[j * (nx + 1) + i] = canopy(x0 + i * g, z0 + j * g);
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
      const when = treeTime(x0 + i * g, z0 + j * g);
      for (let k = 1; k + 1 < inside.length; k++) for (const p of [inside[0], inside[k], inside[k + 1]]) patch.push(...p, when, 2);
      if (cut.length === 2) line.push(...cut[0], ...cut[1], when, when, 2);
    }
  }
  return { patch: new Float32Array(patch), line: new Float32Array(line) };
}
