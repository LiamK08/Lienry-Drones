import { insideLeaves, type Item, type Leaves } from "../survey/marks";
import { areaOf, distanceTo, middleOf, type P2 } from "../survey/shapes";
import { HEDGE, HOUSES, TREES, edgeAt, insideBlock } from "./site";

export const POOLS: { id: string; y: number; ring: P2[] }[] = [
  { id: "pool", y: 23.4, ring: [[0, -18.95], [3.4, -22.5], [4.7, -20.9], [5.7, -18.9], [6.5, -16.8], [7.1, -14.9], [6.6, -14.3], [5, -15], [2.2, -17.4]] },
  { id: "small pool", y: 16.8, ring: [[13.5, -42.7], [15.8, -43.6], [16.9, -43.9], [17.1, -40.6], [15.3, -40.2], [14.7, -41.4]] },
];

const metres = (n: number) => `${Math.round(n)} m²`;
const house = (i: number) => HOUSES[i].outline;
/** The trees that stand on the block. */
const OURS = TREES.filter((t) => insideBlock(t.x, t.z, 0));
const HEDGE_LONG = Math.hypot(HEDGE.to[0] - HEDGE.from[0], HEDGE.to[1] - HEDGE.from[1]);

/** What the software finds on the block, in the order it lights up. */
export const ITEMS: Item[] = [
  { id: "main", name: "Main house", detail: metres(areaOf(house(0))), kind: "house", at: 0.15, more: "slate roof, two storeys", label: [-1.5, 1.5], ring: house(0) },
  { id: "second", name: "Second house", detail: metres(areaOf(house(2))), kind: "house", at: 0.5, more: "slate roof, two storeys", label: [19.4, -29.6], ring: house(2) },
  { id: "pool house", name: "Pool house", detail: metres(areaOf(house(1))), kind: "house", at: 0.76, more: "slate roof, one storey", label: middleOf(house(1)), ring: house(1) },
  { id: "garage", name: "Garage", detail: metres(areaOf(house(3))), kind: "house", at: 0.98, more: "one storey", label: middleOf(house(3)), ring: house(3) },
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

/** The leaves, clear of the roofs, the pools and the border. The trees light up one after another, the nearest to the main house first. */
export const LEAVES: Leaves = {
  inside(x, z) {
    let best = insideLeaves(OURS, x, z);
    if (best < -1) return best;
    best = Math.min(best, -edgeAt(x, z));
    for (const h of HOUSES) best = Math.min(best, distanceTo(h.outline, x, z) - 0.1);
    for (const p of POOLS) best = Math.min(best, distanceTo(p.ring, x, z) - 0.3);
    return best;
  },
  when: (x, z) => ITEMS[6].at + Math.hypot(x, z - 6) * 0.0085,
  box: [-46, -52, 106.5, 109.5],
};
