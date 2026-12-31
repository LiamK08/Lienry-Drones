import { middleIn, nearest, type Hit, type Solid } from "../survey/pick";
import { distanceTo, type P3 } from "../survey/shapes";
import { FROM } from "../survey/steps";
import { DIRTY, KEEP_OUT, ROUTE, SIDES, scoreAt } from "./dirt";
import { FLOORS, FOOT, G0, OUTLINE, PLANTERS, ROOF, STOREY, TRAILER, TREES, floorAt, insideBlock, toWorld } from "./site";

type Piece = Solid & { floor: string; balcony: boolean; /** Its dirt before the clean, and when its last strip is washed. */ dirt: number; washed: number };
/** Every floor of every wall and of every balcony, as a visitor points at it. */
const PIECES: Piece[] = OUTLINE.flatMap((p, i) => {
  const q = OUTLINE[(i + 1) % OUTLINE.length];
  const side = q[0] > p[0] ? 0 : q[1] > p[1] ? 1 : q[0] < p[0] ? 2 : 3;
  const [way, wall] = side % 2 ? [1, p[0]] : [0, p[1]];
  const [low, high] = [Math.min(p[way], q[way]), Math.max(p[way], q[way])];
  const open = KEEP_OUT.filter((k) => k.side === side && Math.abs(k.wall - wall) < 0.01 && k.from > low - 0.01 && k.to < high + 0.01);
  const cuts = [...new Set([low, high, ...open.flatMap((k) => [k.from, k.to])])].sort((a, b) => a - b);
  return cuts.slice(1).flatMap((to, n) => {
    const from = cuts[n];
    if (to - from < 0.05) return [];
    const balcony = open.some((k) => Math.abs(k.from - from) < 0.01);
    const strips = balcony ? [] : ROUTE.filter((r) => r.side === side && Math.abs(r.wall - wall) < 0.01 && Math.max(r.from, r.to) > from + 0.1 && Math.min(r.from, r.to) < to - 0.1);
    const [a, b] = [from, to].map((along) => (side % 2 ? toWorld(wall, along) : toWorld(along, wall)));
    return Array.from({ length: FLOORS }, (_, k): Piece => {
      const [y0, y1] = [G0 + k * STOREY, G0 + (k + 1) * STOREY];
      const ring: P3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]];
      const cells = Array.from({ length: 24 }, (__, c) => scoreAt(side, from + ((to - from) * ((c % 6) + 0.5)) / 6, y0 + (STOREY * (Math.floor(c / 6) + 0.5)) / 4));
      const name = SIDES[side].toLowerCase();
      return {
        id: `side-${i}-${n}-${k}`, name: balcony ? `Balcony, ${name} side` : `${SIDES[side]} side`, detail: "", floor: k ? `Floor ${k}` : "Ground floor", balcony, ring,
        dirt: Math.round(cells.reduce((sum, c) => sum + c, 0) / cells.length), washed: strips.length ? Math.max(...strips.map((r) => r.t[1])) : -1,
        tris: [[ring[0], ring[1], ring[2]], [ring[0], ring[2], ring[3]]],
      };
    });
  });
});
/** Our trailer on the drive, as a box to point at. */
PIECES.push((() => {
  const { at, way } = TRAILER;
  const foot = floorAt(...at);
  const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): P3 => {
    const [x, z] = toWorld(at[0] + way[0] * a * 1.75 - way[1] * b * 1.1, at[1] + way[1] * a * 1.75 + way[0] * b * 1.1);
    return [x, foot + 1.2, z];
  });
  const down = (p: P3): P3 => [p[0], foot, p[2]];
  const tris = ring.flatMap((p, i): [P3, P3, P3][] => {
    const q = ring[(i + 1) % 4];
    return [[p, q, down(q)], [p, down(q), down(p)]];
  });
  return { id: "trailer", name: "Our trailer", detail: "", floor: "Hose, pump and spare batteries", balcony: false, ring, dirt: 0, washed: -1, tris: [[ring[0], ring[1], ring[2]], [ring[0], ring[2], ring[3]], ...tris] };
})());
/** What the clean makes of it at a moment of the story. */
const state = (p: Piece, c: number) => (c < DIRTY[0] ? "" : p.balcony ? ", no-go area" : p.washed < 0 ? "" : c > p.washed ? ", washed" : `, dirt ${p.dirt} of 100`);

const OURS = TREES.slice(0, -PLANTERS.length).filter((t) => insideBlock(t.x, t.z, 0));
const TOP_RING = FOOT.map((p): P3 => [p[0], ROOF, p[1]]);

/** In 3D: the nearest floor, tree or the roof on the line of sight. */
export function hitSolid(o: P3, d: P3, ground: (x: number, z: number) => number, t: number): Hit | null {
  const { far, hit } = nearest(o, d, PIECES, (p) => p.floor + state(p, t - FROM.clean), OURS, ground);
  const s = (ROOF - o[1]) / d[1];
  if (s <= 0 || s >= far || distanceTo(FOOT, o[0] + d[0] * s, o[2] + d[2] * s) > 0) return hit;
  return { id: "roof", name: "Roof", detail: `${Math.round(ROOF - G0)} m up`, at: middleIn(TOP_RING), ring: TOP_RING };
}
