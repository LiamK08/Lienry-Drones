import { CELLS, DIRTY, FROM as TILES, SCORES, TILE, WASH, roofAt } from "./dirt";
import { ITEMS, POOLS } from "./items";
import { BLOCK, HOUSES, TREES, distanceTo, insideBlock, triangles, wallsOf, windowsOf, type P2, type P3 } from "./site";
import { FLAT } from "./camera";
import { BLOCK_AREA, AROUND, FROM } from "./story";

/** What the pointer is over: its name, what is known of it, where its name goes and its outline. */
export type Hit = { id: string; name: string; detail: string; at: P3; ring: P3[] };

const NAMES = ["main house", "pool house", "second house", "garage"];
const middle = (ring: readonly P3[]): P3 => [0, 1, 2].map((i) => ring.reduce((s, p) => s + p[i], 0) / ring.length) as unknown as P3;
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

type Solid = { id: string; name: string; detail: string; ring: P3[]; tris: [P3, P3, P3][]; face?: number };
const SOLIDS: Solid[] = HOUSES.flatMap((h, n) => {
  const roofs = h.faces.map((face, i): Solid => {
    const ring = face.map((p): P3 => [p[0], h.eaves + p[1], p[2]]);
    return { id: `roof-${n}-${i}`, name: `Roof, ${NAMES[n]}`, detail: `${Math.round(areaOf(face))} m²`, ring, tris: triangles(face).map(([a, b, c]) => [ring[a], ring[b], ring[c]]), face: n ? undefined : i };
  });
  const foot = h.eaves - (h.storeys > 1 ? 5.9 : 3);
  const walls = wallsOf(h).filter((w) => w.length > 0.8).map((w, i): Solid => {
    const ring: P3[] = [[w.a[0], h.eaves - 0.24, w.a[1]], [w.b[0], h.eaves - 0.24, w.b[1]], [w.b[0], foot, w.b[1]], [w.a[0], foot, w.a[1]]];
    const glass = windowsOf(w, h.storeys).length;
    return { id: `wall-${n}-${i}`, name: `Wall, ${NAMES[n]}`, detail: `${Math.round(w.length * (h.eaves - foot))} m²${glass ? `, ${glass} ${glass > 1 ? "windows" : "window"}` : ""}`, ring, tris: [[ring[0], ring[1], ring[2]], [ring[0], ring[2], ring[3]]] };
  });
  return [...roofs, ...walls];
});

/** How far along a line of sight it meets a triangle. */
function meets(o: P3, d: P3, [a, b, c]: [P3, P3, P3]): number {
  const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const p = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]];
  const det = e[0] * p[0] + e[1] * p[1] + e[2] * p[2];
  if (Math.abs(det) < 1e-7) return Infinity;
  const s = [o[0] - a[0], o[1] - a[1], o[2] - a[2]];
  const u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det;
  const q = [s[1] * e[2] - s[2] * e[1], s[2] * e[0] - s[0] * e[2], s[0] * e[1] - s[1] * e[0]];
  const v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det;
  const t = (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) / det;
  return u < 0 || v < 0 || u + v > 1 || t <= 0 ? Infinity : t;
}

const circle = (x: number, y: number, z: number, r: number): P3[] => Array.from({ length: 40 }, (_, i) => [x + Math.cos((i / 20) * Math.PI) * r, y, z + Math.sin((i / 20) * Math.PI) * r]);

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
      hit = { id: s.id, name: s.name, detail: s.detail + washed, at: middle(s.ring), ring: s.ring };
    }
  }
  for (const tree of TREES) {
    if (!insideBlock(tree.x, tree.z, 0)) continue;
    const high = Math.min(tree.h * 0.5, tree.r * (tree.squash ?? 0.92));
    const y = ground(tree.x, tree.z) + tree.h - high;
    // The canopy as a ball, pressed to its height.
    const k = tree.r / high;
    const [ox, oy, oz] = [o[0] - tree.x, (o[1] - y) * k, o[2] - tree.z];
    const [dx, dy, dz] = [d[0], d[1] * k, d[2]];
    const [a, b, c] = [dx * dx + dy * dy + dz * dz, ox * dx + oy * dy + oz * dz, ox * ox + oy * oy + oz * oz - tree.r * tree.r];
    const root = b * b - a * c;
    if (root < 0) continue;
    const far = (-b - Math.sqrt(root)) / a;
    if (far <= 0 || far >= best) continue;
    best = far;
    hit = { id: `tree-${tree.x}`, name: "Tree", detail: `${tree.h.toFixed(1)} m high`, at: [tree.x, y + high, tree.z], ring: circle(tree.x, y, tree.z, tree.r) };
  }
  for (const pool of POOLS) {
    const far = (pool.y - o[1]) / d[1];
    if (far <= 0 || far >= best || distanceTo(pool.ring, o[0] + d[0] * far, o[2] + d[2] * far) > 0) continue;
    best = far;
    const item = ITEMS.find((i) => i.id === pool.id)!;
    const ring = pool.ring.map(([x, z]): P3 => [x, pool.y, z]);
    hit = { id: pool.id, name: item.name, detail: item.detail, at: middle(ring), ring };
  }
  return hit;
}

/** On the flat map: what is lit under a place, or the border itself. */
export function hitFlat([x, z]: P2, t: number): Hit | null {
  const flat = (ring: readonly P2[]) => ring.map((p): P3 => [p[0], FLAT, p[1]]);
  const edge = Math.abs(distanceTo(BLOCK, x, z));
  if (t >= FROM.detect + 0.4) {
    for (const item of [...ITEMS].reverse()) {
      if (t < FROM.detect + item.at || !item.ring || distanceTo(item.ring, x, z) > 0) continue;
      return { id: item.id, name: item.name, detail: item.more ? `${item.detail}, ${item.more}` : item.detail, at: [item.label[0], FLAT, item.label[1]], ring: flat(item.ring) };
    }
    const tree = TREES.find((o) => insideBlock(o.x, o.z, 0) && Math.hypot(o.x - x, o.z - z) < o.r);
    if (tree && t > FROM.detect + 2) return { id: "trees", name: "Tree", detail: `${tree.h.toFixed(1)} m high`, at: [tree.x, FLAT, tree.z], ring: circle(tree.x, FLAT, tree.z, tree.r) };
  }
  if (t > FROM.outline + 2 && edge < 1.8) return { id: "border", name: "Border", detail: `${BLOCK_AREA.toLocaleString("en-AU")} m², ${Math.round(AROUND)} m round`, at: [x, FLAT, z], ring: flat(BLOCK) };
  return null;
}
