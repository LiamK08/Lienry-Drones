import { meets, meetsTree, middleIn, treeHit, type Hit, type Solid } from "../survey/pick";
import type { P3 } from "../survey/shapes";
import { FLOORS, FOOT, G0, OUTLINE, PLANTERS, ROOF, STOREY, TREES, insideBlock } from "./site";

const SIDES = ["North", "East", "South", "West"];
/** Every floor of every side, as a visitor points at it. */
const SOLIDS: Solid[] = FOOT.flatMap((a, i) => {
  const b = FOOT[(i + 1) % FOOT.length];
  const [p, q] = [OUTLINE[i], OUTLINE[(i + 1) % OUTLINE.length]];
  const side = q[0] > p[0] ? 0 : q[1] > p[1] ? 1 : q[0] < p[0] ? 2 : 3;
  return Array.from({ length: FLOORS }, (_, k): Solid => {
    const [y0, y1] = [G0 + k * STOREY, G0 + (k + 1) * STOREY];
    const ring: P3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]];
    return { id: `side-${i}-${k}`, name: `${SIDES[side]} side`, detail: k ? `Floor ${k}` : "Ground floor", ring, tris: [[ring[0], ring[1], ring[2]], [ring[0], ring[2], ring[3]]] };
  });
});

/** In 3D: the nearest floor, tree or the roof on the line of sight. */
export function hitSolid(o: P3, d: P3, ground: (x: number, z: number) => number): Hit | null {
  let best = Infinity;
  let hit: Hit | null = null;
  for (const s of SOLIDS) {
    for (const tri of s.tris) {
      const far = meets(o, d, tri);
      if (far >= best) continue;
      best = far;
      hit = { id: s.id, name: s.name, detail: s.detail, at: middleIn(s.ring), ring: s.ring };
    }
  }
  const s = (ROOF - o[1]) / d[1];
  const [x, z] = [o[0] + d[0] * s, o[2] + d[2] * s];
  let inside = false;
  for (let i = 0, j = FOOT.length - 1; i < FOOT.length; j = i++) if (FOOT[i][1] > z !== FOOT[j][1] > z && x < ((FOOT[j][0] - FOOT[i][0]) * (z - FOOT[i][1])) / (FOOT[j][1] - FOOT[i][1]) + FOOT[i][0]) inside = !inside;
  if (s > 0 && s < best && inside) {
    best = s;
    const ring = FOOT.map((p): P3 => [p[0], ROOF, p[1]]);
    hit = { id: "roof", name: "Roof", detail: `${Math.round(ROOF - G0)} m up`, at: middleIn(ring), ring };
  }
  for (const tree of TREES.slice(0, -PLANTERS.length)) {
    if (!insideBlock(tree.x, tree.z, 0)) continue;
    const foot = ground(tree.x, tree.z);
    const far = meetsTree(o, d, tree, foot);
    if (far >= best) continue;
    best = far;
    hit = treeHit(tree, foot);
  }
  return hit;
}
