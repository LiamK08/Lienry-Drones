import type { Border } from "./border";
import { canopyOf, type Tree } from "./garden";
import { ringsOf, type Item } from "./marks";
import { distanceTo, type P2, type P3 } from "./shapes";
import { FROM } from "./steps";

/** What the pointer is over: its name, what is known of it, where its name goes and its outline. */
export type Hit = { id: string; name: string; detail: string; at: P3; ring: P3[] };
/** Something flat-sided to point at: its triangles, and its outline. */
export type Solid = { id: string; name: string; detail: string; ring: P3[]; tris: [P3, P3, P3][] };

export const middleIn = (ring: readonly P3[]): P3 => [0, 1, 2].map((i) => ring.reduce((s, p) => s + p[i], 0) / ring.length) as unknown as P3;
export const circle = (x: number, y: number, z: number, r: number): P3[] => Array.from({ length: 40 }, (_, i) => [x + Math.cos((i / 20) * Math.PI) * r, y, z + Math.sin((i / 20) * Math.PI) * r]);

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

/** How far along a line of sight it meets a canopy: a ball, pressed to its height. */
function meetsTree([ox, oy, oz]: P3, d: P3, tree: Tree, foot: number): number {
  const { high, mid } = canopyOf(tree);
  const k = tree.r / high;
  const o = [ox - tree.x, (oy - foot - mid) * k, oz - tree.z];
  const v = [d[0], d[1] * k, d[2]];
  const [a, b, c] = [v[0] * v[0] + v[1] * v[1] + v[2] * v[2], o[0] * v[0] + o[1] * v[1] + o[2] * v[2], o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - tree.r * tree.r];
  const root = b * b - a * c;
  if (root < 0) return Infinity;
  const far = (-b - Math.sqrt(root)) / a;
  return far > 0 ? far : Infinity;
}
const treeHit = (tree: Tree, foot: number): Hit => {
  const { high, mid } = canopyOf(tree);
  return { id: `tree-${tree.x}`, name: "Tree", detail: `${tree.h.toFixed(1)} m high`, at: [tree.x, foot + mid + high, tree.z], ring: circle(tree.x, foot + mid, tree.z, tree.r) };
};

/** The nearest of a scene's flat-sided things and of its trees on the line of sight, and how far off it is. */
export function nearest<S extends Solid>(o: P3, d: P3, solids: readonly S[], detail: (s: S) => string, trees: readonly Tree[], ground: (x: number, z: number) => number): { far: number; hit: Hit | null } {
  let best: { far: number; hit: Hit | null } = { far: Infinity, hit: null };
  for (const s of solids) {
    for (const tri of s.tris) {
      const far = meets(o, d, tri);
      if (far < best.far) best = { far, hit: { id: s.id, name: s.name, detail: detail(s), at: middleIn(s.ring), ring: s.ring } };
    }
  }
  for (const tree of trees) {
    const foot = ground(tree.x, tree.z);
    const far = meetsTree(o, d, tree, foot);
    if (far < best.far) best = { far, hit: treeHit(tree, foot) };
  }
  return best;
}

/** On the flat map: what is lit under a place, or the border itself. */
export function hitFlat([x, z]: P2, t: number, { items, trees, border, flat: y }: { items: readonly Item[]; trees: readonly Tree[]; border: Border; flat: number }): Hit | null {
  const flat = (ring: readonly P2[]) => ring.map((p): P3 => [p[0], y, p[1]]);
  const edge = Math.abs(distanceTo(border.ring, x, z));
  if (t >= FROM.detect + 0.4) {
    for (const item of [...items].reverse()) {
      const ring = t < FROM.detect + item.at ? undefined : ringsOf(item).find((r) => distanceTo(r, x, z) <= 0);
      if (ring) return { id: item.id, name: item.name, detail: item.more ? `${item.detail}, ${item.more}` : item.detail, at: [item.label[0], y, item.label[1]], ring: flat(ring) };
    }
    const tree = trees.find((o) => Math.hypot(o.x - x, o.z - z) < o.r);
    if (tree && t > FROM.detect + 2) return { id: "trees", name: "Tree", detail: `${tree.h.toFixed(1)} m high`, at: [tree.x, y, tree.z], ring: circle(tree.x, y, tree.z, tree.r) };
  }
  if (t > FROM.outline + 2 && edge < 1.8) return { id: "border", name: "Border", detail: `${border.area.toLocaleString("en-AU")} m², ${Math.round(border.around)} m round`, at: [x, y, z], ring: flat(border.ring) };
  return null;
}
