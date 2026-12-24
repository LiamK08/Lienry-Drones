import type { P2 } from "./site";

const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** A flat ring as triangles, by its corners' places in the list: one corner cut off at a time. */
export function triangulate(ring: readonly P2[]): [number, number, number][] {
  const left = ring.map((_, i) => i);
  const way = Math.sign(ring.reduce((s, p, i) => s + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0)) || 1;
  const list: [number, number, number][] = [];
  let tries = 0;
  for (let i = 0; left.length > 3 && tries < left.length; ) {
    const n = left.length;
    const [p, q, r] = [left[(i + n - 1) % n], left[i % n], left[(i + 1) % n]];
    const [a, b, c] = [ring[p], ring[q], ring[r]];
    const sharp = cross(a, b, c) * way > 0;
    const clear = sharp && !left.some((k) => k !== p && k !== q && k !== r && cross(a, b, ring[k]) * way >= 0 && cross(b, c, ring[k]) * way >= 0 && cross(c, a, ring[k]) * way >= 0);
    if (!clear) {
      i = (i + 1) % n;
      tries++;
      continue;
    }
    list.push([p, q, r]);
    left.splice(i % n, 1);
    i %= left.length;
    tries = 0;
  }
  if (left.length === 3) list.push([left[0], left[1], left[2]]);
  return list;
}
