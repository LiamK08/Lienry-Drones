import { middleIn, meets, meetsTree, treeHit, type Hit, type Solid } from "../survey/pick";
import { distanceTo, triangles, type P3 } from "../survey/shapes";
import { FROM } from "../survey/steps";
import { CELLS, DIRTY, FROM as TILES, SCORES, TILE, WASH, roofAt } from "./dirt";
import { ITEMS, POOLS } from "./items";
import { HOUSES, TREES, insideBlock, wallsOf, windowsOf } from "./site";

const NAMES = ["main house", "pool house", "second house", "garage"];
const areaOf = (face: readonly P3[]) => triangles(face).reduce((s, [i, j, k]) => {
  const [a, b, c] = [face[i], face[j], face[k]];
  const [u, v] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]];
  return s + Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2;
}, 0);

/** The average dirt on each face of the roof the drone washes. */
const DIRT = (() => {
  const sums = HOUSES[0].faces.map(() => [0, 0]);
  for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) {
    const [u, v] = [TILES.u + (i + 0.5) * TILE, TILES.v + (j + 0.5) * TILE];
    const at = roofAt((u - v) * Math.SQRT1_2, (u + v) * Math.SQRT1_2);
    if (at) { sums[at.face][0] += SCORES[j * CELLS + i] / 2.55; sums[at.face][1]++; }
  }
  return sums.map(([s, n]) => Math.round(s / Math.max(1, n)));
})();

type Side = Solid & { face?: number };
const SOLIDS: Side[] = HOUSES.flatMap((h, n) => {
  const roofs = h.faces.map((face, i): Side => {
    const ring = face.map((p): P3 => [p[0], h.eaves + p[1], p[2]]);
    return { id: `roof-${n}-${i}`, name: `Roof, ${NAMES[n]}`, detail: `${Math.round(areaOf(face))} m²`, ring, tris: triangles(face).map(([a, b, c]) => [ring[a], ring[b], ring[c]]), face: n ? undefined : i };
  });
  const foot = h.eaves - (h.storeys > 1 ? 5.9 : 3);
  const walls = wallsOf(h).filter((w) => w.length > 0.8).map((w, i): Side => {
    const ring: P3[] = [[w.a[0], h.eaves - 0.24, w.a[1]], [w.b[0], h.eaves - 0.24, w.b[1]], [w.b[0], foot, w.b[1]], [w.a[0], foot, w.a[1]]];
    const glass = windowsOf(w, h.storeys).length;
    return { id: `wall-${n}-${i}`, name: `Wall, ${NAMES[n]}`, detail: `${Math.round(w.length * (h.eaves - foot))} m²${glass ? `, ${glass} ${glass > 1 ? "windows" : "window"}` : ""}`, ring, tris: [[ring[0], ring[1], ring[2]], [ring[0], ring[2], ring[3]]] };
  });
  return [...roofs, ...walls];
});

/** In 3D: the nearest roof, wall, tree or pool on the line of sight. */
export function hitSolid(o: P3, d: P3, ground: (x: number, z: number) => number, t: number): Hit | null {
  let best = Infinity;
  let hit: Hit | null = null;
  for (const s of SOLIDS) {
    for (const tri of s.tris) {
      const far = meets(o, d, tri);
      if (far >= best) continue;
      best = far;
      const washed = t < FROM.clean + DIRTY[0] ? "" : s.face === undefined ? ", not washed" : t > FROM.clean + WASH[1] ? ", washed" : `, dirt ${DIRT[s.face]} of 100`;
      hit = { id: s.id, name: s.name, detail: s.detail + washed, at: middleIn(s.ring), ring: s.ring };
    }
  }
  for (const tree of TREES) {
    if (!insideBlock(tree.x, tree.z, 0)) continue;
    const foot = ground(tree.x, tree.z);
    const far = meetsTree(o, d, tree, foot);
    if (far >= best) continue;
    best = far;
    hit = treeHit(tree, foot);
  }
  for (const pool of POOLS) {
    const far = (pool.y - o[1]) / d[1];
    if (far <= 0 || far >= best || distanceTo(pool.ring, o[0] + d[0] * far, o[2] + d[2] * far) > 0) continue;
    best = far;
    const item = ITEMS.find((i) => i.id === pool.id)!;
    const ring = pool.ring.map(([x, z]): P3 => [x, pool.y, z]);
    hit = { id: pool.id, name: item.name, detail: item.detail, at: middleIn(ring), ring };
  }
  return hit;
}
